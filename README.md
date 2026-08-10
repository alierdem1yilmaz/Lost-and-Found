# Campus Lost & Found

A shared campus Lost & Found web app, built as a two-student group project, now merged into one app.

- **Student 1** — Report Item, My Listings (edit/close/delete), Received Claims, Accept/Reject, Mark as Returned
- **Student 2** — Browse, Search/Filter, Item Detail, Claim submission, Sent Claims, accepted-claim owner-contact reveal

Both sides share one Next.js app, one GitHub repo, and one Supabase project/database.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Supabase Auth (Magic Link), Postgres, Storage — accessed only via the `anon`/`authenticated` keys; all authorization is enforced by Postgres Row Level Security, not just in the UI.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in your Supabase project's URL and anon key (Supabase Dashboard → Project Settings → API). `.env.local` is gitignored — never commit real credentials.

   ```bash
   cp .env.local.example .env.local
   ```

3. Set up the database: open the Supabase Dashboard → SQL Editor, paste in the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `profiles`/`items`/`claims` tables, indexes, triggers, RLS policies, the `item-images` storage bucket, and the contact-reveal RPCs. Safe to re-run.

4. In Supabase Dashboard → Authentication → URL Configuration, make sure `http://localhost:3000/auth/callback` (and your deployed domain's equivalent) is in the Redirect URLs allow list — Magic Link sign-in won't complete without it.

5. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Auth flow

Login is Magic Link only (no passwords): enter an email at `/login` → Supabase emails a link → `/auth/callback` exchanges the code for a session → if the user has no `profiles.name` yet, they're sent to `/profile-setup` to set it, then on to wherever they were headed (`redirectTo`).

## App routes

| Route | Access | Purpose |
|---|---|---|
| `/` | public | Landing page |
| `/browse` | public | Search/filter items |
| `/items/[id]` | public | Item detail, Send Claim |
| `/sent-claims` | signed in | Claims you've sent, owner contact once accepted |
| `/report` | signed in | Create a Lost/Found listing |
| `/my-listings` | signed in | Manage your listings, Received Claims, Accept/Reject |
| `/my-listings/[id]/edit` | signed in, owner only | Edit a listing |
| `/login`, `/profile-setup`, `/auth/callback` | — | Auth |

## Database schema notes

- `items.category` / `items.type` / `items.status` / `claims.status` are plain `text` columns with `CHECK` constraints — see `supabase/schema.sql` for the exact allowed values (category uses slugs like `wallet_money`, `id_cards`, not the display labels). `lib/constants.ts` mirrors these and maps them to display labels via `CATEGORY_LABELS`.
- Contact info is never exposed through a plain join — `profiles` RLS only lets a user read their own row. Both reveal directions go through narrow `SECURITY DEFINER` RPCs instead: `get_owner_contact(item_id)` (claimant → owner, only after their claim is accepted) and `get_claimant_info(claim_id)` (owner → claimant, name always / email only once accepted).
- Accepting a claim is one `UPDATE claims SET status = 'accepted' ...` — the `on_claim_accepted()` trigger atomically flips the item to `claimed` and rejects the item's other pending claims in the same transaction, regardless of which page performs the accept.
- `schema.sql` is shared infrastructure — coordinate before editing it to avoid conflicts.

## Test data

[`supabase/seed.sql`](supabase/seed.sql) has commented-out sample `items` inserts for quickly seeding a few listings without going through `/report` (useful for testing Browse/Claim without uploading real photos).
