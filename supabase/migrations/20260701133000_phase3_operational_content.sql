create type public.gallery_image_category as enum ('dish', 'dining_room', 'bar', 'team', 'event');

create table public.newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'website',
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger newsletter_subscriptions_touch_updated_at
before update on public.newsletter_subscriptions
for each row execute function public.touch_updated_at();

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null default 'gallery-images',
  storage_path text,
  image_url text not null,
  alt text not null,
  category public.gallery_image_category not null default 'dish',
  caption text,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index gallery_images_active_sort_idx on public.gallery_images(active, sort_order);
create index gallery_images_category_idx on public.gallery_images(category);

create trigger gallery_images_touch_updated_at
before update on public.gallery_images
for each row execute function public.touch_updated_at();

create table public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  status public.order_status not null,
  note text,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role public.app_role,
  created_at timestamptz not null default now()
);

create index order_status_events_order_created_idx
on public.order_status_events(order_id, created_at);

alter table public.newsletter_subscriptions enable row level security;
alter table public.gallery_images enable row level security;
alter table public.order_status_events enable row level security;

create policy "newsletter visitors can subscribe"
on public.newsletter_subscriptions for insert
to anon, authenticated
with check (
  status = 'subscribed'
  and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
);

create policy "admins manage newsletter subscriptions"
on public.newsletter_subscriptions for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "active gallery images are public"
on public.gallery_images for select
to anon, authenticated
using (active or public.is_internal_role());

create policy "admins manage gallery images"
on public.gallery_images for all
to authenticated
using (public.is_admin_role())
with check (public.is_admin_role());

create policy "customers and internal teams read order status events"
on public.order_status_events for select
to authenticated
using (
  exists (
    select 1 from public.orders
    where orders.id = order_status_events.order_id
      and (orders.user_id = auth.uid() or public.is_internal_role())
  )
);

create policy "internal teams create order status events"
on public.order_status_events for insert
to authenticated
with check (public.is_internal_role());

create policy "admins delete order status events"
on public.order_status_events for delete
to authenticated
using (public.is_admin_role());
