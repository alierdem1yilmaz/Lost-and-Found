# Campus Lost & Found

Shared campus Lost & Found app. This branch (`student1`) implements the
**Report & Manage** side: magic link auth, profile setup, reporting lost/found
items, managing your own listings, and handling incoming claims.

The **Browse & Claim** side (searching items, submitting claims) is built by
student 2 in the `student2` branch, on the same Supabase project/database.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth with Magic Link, Postgres, Storage)

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a Supabase project, then copy `.env.local.example` to `.env.local`
   and fill in your project URL and anon key:

   ```bash
   cp .env.local.example .env.local
   ```

3. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).
   This creates the `profiles`, `items`, and `claims` tables, the
   `item-images` public storage bucket, RLS policies, and a trigger that
   auto-creates a profile row when a user signs up.

4. In Supabase Auth settings, enable **Email / Magic Link** sign-in and add
   `http://localhost:3000/auth/callback` to the allowed redirect URLs.

5. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Implemented flows (student1)

- Magic Link login (`/login`) → `/auth/callback` → first-time users are sent
  to `/profile-setup` to save their name.
- `/report` — create a Lost or Found listing with an image (JPG/PNG, ≤5MB)
  uploaded to the `item-images` bucket.
- `/my-listings` — view your own listings, edit them, close them, delete
  them (if no active claims), mark them as returned, and review/accept/reject
  claims received on your found items.
- Row Level Security enforces that users can only modify their own listings
  and only manage claims on items they own.

## Notes

- `.env.local` is git-ignored — never commit real Supabase keys.
- All development for this student happens on the `student1` branch.
