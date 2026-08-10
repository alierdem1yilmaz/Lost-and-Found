# Campus Lost & Found

A shared campus Lost & Found web app, built as a two-student group project.

- **Student 1** — listing creation & listing owner side (`student1` branch)
- **Student 2** — Browse, Search/Filter, Item Detail, Claim submission, Sent Claims, and accepted-claim owner contact reveal (`student2` branch)

Both branches share one Next.js app, one GitHub repo, and one Supabase project/database, merged into `main`.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth), accessed only via the `anon`/`authenticated` keys — all authorization is enforced by Postgres Row Level Security, not just in the UI.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in your Supabase project's URL and anon key (Supabase Dashboard → Project Settings → API). `.env.local` is gitignored — never commit real credentials.

   ```bash
   cp .env.local.example .env.local
   ```

3. Set up the database: open the Supabase Dashboard → SQL Editor, paste in the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `profiles`/`items`/`claims` tables, indexes, triggers, and Row Level Security policies. Safe to re-run.

4. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Testing the Discover & Claim flow locally

Since listing creation (Student 1's side) may not exist yet, use [`supabase/seed.sql`](supabase/seed.sql) to manually insert a few sample items for testing:

1. Sign up 1-2 test accounts through `/login`.
2. Find their profile ids with `select id, email from public.profiles;` in the SQL Editor.
3. Uncomment and run the sample `insert` statements in `seed.sql`, swapping in a real profile id.
4. Walk the flow: Browse → search/filter/sort → Item Detail → Send Claim (prompts login if signed out) → Sent Claims shows it as Pending.
5. To see the "accepted" owner-contact reveal, manually update a claim's status to `accepted` in the Supabase Table Editor (this is normally done by the item owner via Student 1's accept/reject UI).

## Database schema notes for both students

- `items.category` and `items.type` / `items.status` / `claims.status` are plain `text` columns with `CHECK` constraints — see `supabase/schema.sql` for the exact allowed values (e.g. category uses slugs like `wallet_money`, `id_cards`, not the display labels). `lib/constants.ts` mirrors these and maps them to display labels.
- `schema.sql` is shared infrastructure for both branches — coordinate before editing it to avoid merge conflicts.
