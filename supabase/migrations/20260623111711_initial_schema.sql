create extension if not exists "pgcrypto";

create type public.app_role as enum ('customer', 'kitchen', 'staff', 'manager', 'admin');
create type public.order_status as enum ('placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled');
create type public.order_type as enum ('delivery', 'pickup', 'dine_in');
create type public.payment_status as enum ('pending', 'paid', 'refunded');
create type public.payment_provider as enum ('stripe', 'demo');
create type public.reservation_status as enum ('pending', 'confirmed', 'seated', 'completed', 'cancelled');
create type public.coupon_type as enum ('percent', 'flat');
create type public.review_status as enum ('published', 'pending', 'removed');
create type public.chat_status as enum ('open', 'waiting', 'closed');
create type public.chat_sender as enum ('customer', 'agent', 'bot');
create type public.tier_name as enum ('Bronze', 'Silver', 'Gold', 'Platinum');

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  full_name text,
  phone text,
  avatar_url text,
  role public.app_role not null default 'customer',
  loyalty_points integer not null default 0 check (loyalty_points >= 0),
  tier public.tier_name not null default 'Bronze',
  notification_prefs jsonb not null default '{"orderUpdates": true, "promos": true, "reservationReminders": true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'phone',
    coalesce((new.raw_user_meta_data ->> 'role')::public.app_role, 'customer'::public.app_role)
  )
  on conflict (id) do update
  set
    email = excluded.email,
    full_name = coalesce(public.profiles.full_name, excluded.full_name),
    phone = coalesce(public.profiles.phone, excluded.phone),
    updated_at = now();

  return new;
exception
  when invalid_text_representation then
    insert into public.profiles (id, email, full_name, phone, role)
    values (
      new.id,
      new.email,
      coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
      new.raw_user_meta_data ->> 'phone',
      'customer'
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()),
    'customer'::public.app_role
  );
$$;

create or replace function public.is_admin_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_role() in ('admin', 'manager');
$$;

create or replace function public.is_ops_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_role() in ('admin', 'manager', 'staff');
$$;

create or replace function public.is_kitchen_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_role() in ('admin', 'manager', 'kitchen');
$$;

create or replace function public.is_internal_role()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_app_role() in ('admin', 'manager', 'staff', 'kitchen');
$$;

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.role is distinct from new.role and not public.is_admin_role() then
    raise exception 'Only admins and managers can change profile roles';
  end if;

  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  label text not null,
  line1 text not null,
  line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  latitude double precision,
  longitude double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger addresses_touch_updated_at
before update on public.addresses
for each row execute function public.touch_updated_at();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_touch_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  description text not null,
  long_description text not null,
  price numeric(10, 2) not null check (price >= 0),
  rating numeric(3, 2) not null default 0 check (rating >= 0 and rating <= 5),
  review_count integer not null default 0 check (review_count >= 0),
  image_url text not null,
  ingredients text[] not null default '{}',
  dietary text[] not null default '{}',
  calories integer check (calories is null or calories >= 0),
  spice_level integer not null default 0 check (spice_level between 0 and 3),
  prep_minutes integer not null default 15 check (prep_minutes > 0),
  popular boolean not null default false,
  featured boolean not null default false,
  is_new boolean not null default false,
  available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index menu_items_category_idx on public.menu_items(category_id);
create index menu_items_search_idx on public.menu_items using gin (
  to_tsvector('english', name || ' ' || description || ' ' || array_to_string(ingredients, ' '))
);

create trigger menu_items_touch_updated_at
before update on public.menu_items
for each row execute function public.touch_updated_at();

create table public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint carts_owner_required check (user_id is not null or session_id is not null)
);

create trigger carts_touch_updated_at
before update on public.carts
for each row execute function public.touch_updated_at();

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  customizations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger cart_items_touch_updated_at
before update on public.cart_items
for each row execute function public.touch_updated_at();

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type public.coupon_type not null,
  value numeric(10, 2) not null check (value >= 0),
  expires_at timestamptz not null,
  usage_limit integer not null check (usage_limit > 0),
  used integer not null default 0 check (used >= 0),
  min_order_value numeric(10, 2) not null default 0 check (min_order_value >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger coupons_touch_updated_at
before update on public.coupons
for each row execute function public.touch_updated_at();

create table public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  capacity integer not null check (capacity > 0),
  zone text not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger restaurant_tables_touch_updated_at
before update on public.restaurant_tables
for each row execute function public.touch_updated_at();

create table public.orders (
  id text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  address_id uuid references public.addresses(id) on delete set null,
  type public.order_type not null,
  status public.order_status not null default 'placed',
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  tax numeric(10, 2) not null default 0 check (tax >= 0),
  delivery_fee numeric(10, 2) not null default 0 check (delivery_fee >= 0),
  tip numeric(10, 2) not null default 0 check (tip >= 0),
  discount numeric(10, 2) not null default 0 check (discount >= 0),
  total numeric(10, 2) not null check (total >= 0),
  coupon_id uuid references public.coupons(id) on delete set null,
  scheduled_for timestamptz not null default now(),
  eta_minutes integer not null default 20 check (eta_minutes >= 0),
  payment_status public.payment_status not null default 'pending',
  payment_provider public.payment_provider not null default 'stripe',
  stripe_session_id text,
  delivery_latitude double precision,
  delivery_longitude double precision,
  driver_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_user_idx on public.orders(user_id);
create index orders_status_idx on public.orders(status);
create index orders_created_at_idx on public.orders(created_at desc);

create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  name text not null,
  quantity integer not null check (quantity > 0),
  price numeric(10, 2) not null check (price >= 0),
  image_url text,
  customizations jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index order_items_order_idx on public.order_items(order_id);

create table public.reservations (
  id text primary key,
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  email text not null,
  phone text not null,
  table_id uuid not null references public.restaurant_tables(id) on delete restrict,
  date date not null,
  time text not null,
  party_size integer not null check (party_size > 0),
  status public.reservation_status not null default 'confirmed',
  requests text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reservations_date_idx on public.reservations(date);
create index reservations_user_idx on public.reservations(user_id);

create trigger reservations_touch_updated_at
before update on public.reservations
for each row execute function public.touch_updated_at();

create table public.loyalty_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  points integer not null,
  description text not null,
  order_id text references public.orders(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  menu_item_id uuid references public.menu_items(id) on delete set null,
  customer_name text not null,
  rating integer not null check (rating between 1 and 5),
  title text not null,
  body text not null,
  status public.review_status not null default 'pending',
  response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reviews_status_idx on public.reviews(status);

create trigger reviews_touch_updated_at
before update on public.reviews
for each row execute function public.touch_updated_at();

create table public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  email text not null,
  status public.chat_status not null default 'waiting',
  assigned_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index chat_sessions_user_idx on public.chat_sessions(user_id);
create index chat_sessions_status_idx on public.chat_sessions(status);

create trigger chat_sessions_touch_updated_at
before update on public.chat_sessions
for each row execute function public.touch_updated_at();

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions(id) on delete cascade,
  sender public.chat_sender not null,
  sender_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create index chat_messages_session_idx on public.chat_messages(session_id, created_at);

create table public.staff_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  title text not null,
  phone text,
  activity text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger staff_profiles_touch_updated_at
before update on public.staff_profiles
for each row execute function public.touch_updated_at();

create table public.staff_shifts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  station text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_shift_time_check check (ends_at > starts_at)
);

create index staff_shifts_user_idx on public.staff_shifts(user_id);
create index staff_shifts_starts_idx on public.staff_shifts(starts_at);

create trigger staff_shifts_touch_updated_at
before update on public.staff_shifts
for each row execute function public.touch_updated_at();

create table public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  fee numeric(10, 2) not null check (fee >= 0),
  eta_minutes integer not null check (eta_minutes > 0),
  minimum_order numeric(10, 2) not null default 0 check (minimum_order >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger delivery_zones_touch_updated_at
before update on public.delivery_zones
for each row execute function public.touch_updated_at();

create table public.restaurant_settings (
  id text primary key default 'settings',
  name text not null,
  phone text not null,
  email text not null,
  address text not null,
  hours jsonb not null default '{}'::jsonb,
  tax_rate numeric(5, 4) not null default 0.1 check (tax_rate >= 0),
  delivery_radius_miles integer not null default 8 check (delivery_radius_miles >= 0),
  map_embed text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger restaurant_settings_touch_updated_at
before update on public.restaurant_settings
for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.coupons enable row level security;
alter table public.restaurant_tables enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reservations enable row level security;
alter table public.loyalty_transactions enable row level security;
alter table public.reviews enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.staff_profiles enable row level security;
alter table public.staff_shifts enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.restaurant_settings enable row level security;

create policy "profiles can read their own profile"
on public.profiles for select
to authenticated
using (id = auth.uid() or public.is_admin_role());

create policy "profiles can update their own profile"
on public.profiles for update
to authenticated
using (id = auth.uid() or public.is_admin_role())
with check (id = auth.uid() or public.is_admin_role());

create policy "profiles can insert their own profile"
on public.profiles for insert
to authenticated
with check ((id = auth.uid() and role = 'customer') or public.is_admin_role());

create policy "addresses are owned by users"
on public.addresses for select
to authenticated
using (user_id = auth.uid() or public.is_admin_role());

create policy "users manage their addresses"
on public.addresses for all
to authenticated
using (user_id = auth.uid() or public.is_admin_role())
with check (user_id = auth.uid() or public.is_admin_role());

create policy "categories are public"
on public.categories for select
to anon, authenticated
using (true);

create policy "admins manage categories"
on public.categories for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "available menu is public"
on public.menu_items for select
to anon, authenticated
using (available or public.is_internal_role());

create policy "admins manage menu"
on public.menu_items for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "users manage their carts"
on public.carts for all
to authenticated
using (user_id = auth.uid() or public.is_admin_role())
with check (user_id = auth.uid() or public.is_admin_role());

create policy "users manage their cart items"
on public.cart_items for all
to authenticated
using (
  exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id
      and (carts.user_id = auth.uid() or public.is_admin_role())
  )
)
with check (
  exists (
    select 1 from public.carts
    where carts.id = cart_items.cart_id
      and (carts.user_id = auth.uid() or public.is_admin_role())
  )
);

create policy "active coupons are readable"
on public.coupons for select
to anon, authenticated
using (active and expires_at > now() or public.is_admin_role());

create policy "admins manage coupons"
on public.coupons for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "tables are readable"
on public.restaurant_tables for select
to anon, authenticated
using (active or public.is_ops_role());

create policy "admins manage tables"
on public.restaurant_tables for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "customers and internal teams read orders"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.is_internal_role());

create policy "customers create their own orders"
on public.orders for insert
to authenticated
with check (user_id = auth.uid() or public.is_ops_role());

create policy "internal teams update orders"
on public.orders for update
to authenticated
using (public.is_internal_role())
with check (public.is_internal_role());

create policy "admins delete orders"
on public.orders for delete
to authenticated
using (public.is_admin_role());

create policy "customers and internal teams read order items"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and (orders.user_id = auth.uid() or public.is_internal_role())
  )
);

create policy "order creators add items"
on public.order_items for insert
to authenticated
with check (
  exists (
    select 1 from public.orders
    where orders.id = order_items.order_id
      and (orders.user_id = auth.uid() or public.is_ops_role())
  )
);

create policy "admins manage order items"
on public.order_items for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "customers and staff read reservations"
on public.reservations for select
to authenticated
using (user_id = auth.uid() or public.is_ops_role());

create policy "customers create reservations"
on public.reservations for insert
to authenticated
with check (user_id = auth.uid() or public.is_ops_role());

create policy "customers update their pending reservations"
on public.reservations for update
to authenticated
using (user_id = auth.uid() or public.is_ops_role())
with check (user_id = auth.uid() or public.is_ops_role());

create policy "admins delete reservations"
on public.reservations for delete
to authenticated
using (public.is_admin_role());

create policy "users read their loyalty ledger"
on public.loyalty_transactions for select
to authenticated
using (user_id = auth.uid() or public.is_admin_role());

create policy "admins manage loyalty ledger"
on public.loyalty_transactions for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "published reviews are public"
on public.reviews for select
to anon, authenticated
using (status = 'published' or user_id = auth.uid() or public.is_ops_role());

create policy "customers create reviews"
on public.reviews for insert
to authenticated
with check (user_id = auth.uid());

create policy "customers update their pending reviews"
on public.reviews for update
to authenticated
using ((user_id = auth.uid() and status = 'pending') or public.is_ops_role())
with check ((user_id = auth.uid() and status = 'pending') or public.is_ops_role());

create policy "admins delete reviews"
on public.reviews for delete
to authenticated
using (public.is_admin_role());

create policy "customers and staff read chat sessions"
on public.chat_sessions for select
to authenticated
using (user_id = auth.uid() or public.is_ops_role());

create policy "customers create chat sessions"
on public.chat_sessions for insert
to authenticated
with check (user_id = auth.uid() or public.is_ops_role());

create policy "customers and staff update chat sessions"
on public.chat_sessions for update
to authenticated
using (user_id = auth.uid() or public.is_ops_role())
with check (user_id = auth.uid() or public.is_ops_role());

create policy "customers and staff read chat messages"
on public.chat_messages for select
to authenticated
using (
  exists (
    select 1 from public.chat_sessions
    where chat_sessions.id = chat_messages.session_id
      and (chat_sessions.user_id = auth.uid() or public.is_ops_role())
  )
);

create policy "customers and staff create chat messages"
on public.chat_messages for insert
to authenticated
with check (
  exists (
    select 1 from public.chat_sessions
    where chat_sessions.id = chat_messages.session_id
      and (chat_sessions.user_id = auth.uid() or public.is_ops_role())
  )
);

create policy "staff profiles are visible to internal teams"
on public.staff_profiles for select
to authenticated
using (user_id = auth.uid() or public.is_internal_role());

create policy "admins manage staff profiles"
on public.staff_profiles for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "staff shifts are visible to assigned staff"
on public.staff_shifts for select
to authenticated
using (user_id = auth.uid() or public.is_admin_role());

create policy "admins manage staff shifts"
on public.staff_shifts for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "active delivery zones are public"
on public.delivery_zones for select
to anon, authenticated
using (active or public.is_admin_role());

create policy "admins manage delivery zones"
on public.delivery_zones for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "settings are public"
on public.restaurant_settings for select
to anon, authenticated
using (true);

create policy "admins manage settings"
on public.restaurant_settings for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());
