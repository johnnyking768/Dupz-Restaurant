# DUPZ RESTAURANT Supabase Cloud Setup

The project uses a hosted Supabase cloud project. Docker and `supabase start` are not required.

Phase 3 adds the real Supabase database foundation: schema migrations, RLS policies, storage buckets, and seed data.

Required environment variables are listed in `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Run the Next.js app directly against the hosted project:

```bash
npm run dev
```

Cloud migration workflow:

```bash
npm run supabase:link
npm run supabase:db:dry-run
npm run supabase:db:push
npm run supabase:types
```

If the CLI is not logged in, set `SUPABASE_ACCESS_TOKEN` or run `npx supabase login`. If you do not want to use CLI linking, add `DATABASE_URL` from the hosted database settings and the helper scripts will use it for `db push` and type generation.

In the Supabase dashboard, configure Auth redirect URLs for the app:

- `http://localhost:3000/auth/callback`
- your deployed app URL plus `/auth/callback`

## Migrations

- `20260623111711_initial_schema.sql` creates the application enums, tables, indexes, triggers,
  profile bootstrap trigger, role helper functions, and RLS policies.
- `20260623111812_storage_buckets.sql` creates public restaurant image buckets and private
  avatar/support buckets with Storage RLS policies.
- `20260701133000_phase3_operational_content.sql` adds persistent newsletter subscriptions,
  gallery image metadata linked to Storage bucket paths, order status timeline events, and
  matching RLS policies for public, customer, internal team, and admin access.

## Seed Data

`supabase/seed.sql` seeds:

- Confirmed Supabase Auth users with password `password123`
- Profiles for customer, admin, kitchen, manager, staff, and sample customers
- 30 menu items across Starters, Mains, Bowls, Desserts, and Drinks
- Gallery/image metadata rows with real food, bar, team, event, and dining-room image URLs
- Orders in active and completed states
- Order status timeline events for live tracking and kitchen/admin history
- Reservations, tables, coupons, loyalty transactions, reviews, staff shifts, chat sessions,
  delivery zones, newsletter subscriptions, and restaurant settings

Demo accounts:

- `customer@dupz.test`
- `admin@dupz.test`
- `kitchen@dupz.test`
- `staff@dupz.test`

All demo passwords are `password123`.
