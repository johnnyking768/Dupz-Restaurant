# DUPZ RESTAURANT

DUPZ RESTAURANT is a full-stack restaurant demo built with Next.js, Supabase-ready auth/data, role-protected dashboards, ordering, reservations, checkout, live order tracking, support chat, and operational admin surfaces.

## Stack

- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS v4 design tokens in `src/app/globals.css`
- Supabase SSR clients, migrations, seed data, RLS, and storage policies
- Prisma schema and seed script for relational modeling
- Stripe checkout support with a no-key demo checkout fallback
- In-memory demo fallback only when Supabase env vars are empty

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The app connects directly to your hosted Supabase project when the Supabase env vars are set. If they are empty, it falls back to the in-memory demo store in `src/lib/server-store.ts`.

## Environment

Copy `.env.example` to `.env` or `.env.local` and fill the hosted Supabase values from your online Supabase dashboard.

Required for Supabase mode:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Optional for Supabase CLI cloud commands:

- `SUPABASE_PROJECT_REF` (derived from `NEXT_PUBLIC_SUPABASE_URL` when omitted)
- `SUPABASE_DB_PASSWORD`
- `SUPABASE_ACCESS_TOKEN`

Optional for Prisma or direct database CLI commands:

- `DATABASE_URL`

Optional for Stripe checkout:

- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`

Without Stripe keys, checkout creates a paid demo order and redirects to the local receipt page.

## Supabase

Docker/local Supabase is intentionally not part of this project workflow. Use your hosted Supabase project:

```bash
npm run supabase:link
npm run supabase:db:dry-run
npm run supabase:db:push
npm run supabase:types
npm run dev
```

The app itself only needs `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. Migration and type-generation commands may also need a Supabase CLI login/access token, database password, or `DATABASE_URL`.

Supabase migrations and seed details live in `supabase/README.md`.

## Demo Accounts

All demo passwords are `password123`.

- `customer@dupz.test`
- `admin@dupz.test`
- `kitchen@dupz.test`
- `staff@dupz.test`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run supabase:link
npm run supabase:db:dry-run
npm run supabase:db:push
npm run supabase:types
```

## Main Surfaces

- Public site: `/`, `/menu`, `/reservations`, `/gallery`, `/contact`, `/faq`, `/reviews`
- Cart and checkout: `/cart`, `/checkout`, `/order/[id]`, `/track/[id]`
- Auth: `/login`, `/signup`, `/forgot-password`, `/reset-password`
- Protected dashboards: `/account`, `/admin`, `/kitchen`

## Notes

- Project design guidance is in `docs/design-system.md`.
- Supabase schema and RLS live in `supabase/migrations`.
- Root `.env.example` is intentionally committed as the safe template; real `.env*` files stay ignored.
