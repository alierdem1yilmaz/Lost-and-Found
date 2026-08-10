-- Campus Lost & Found — shared database schema, RLS, and security functions.
--
-- Run this ONCE in the Supabase Dashboard -> SQL Editor for the shared project.
-- Safe to re-run: every statement is idempotent (drop-if-exists / create-or-replace / if-not-exists).
--
-- Shared by both students:
--   Student 1 (Report & Manage / owner side) -> writes items, uploads item-images,
--                                                accepts/rejects claims on their own items
--   Student 2 (Discover & Claim side)        -> reads items, writes claims, reads own claims

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. TABLES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text,
  created_at timestamptz not null default now()
);

create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('lost', 'found')),
  title text not null,
  description text not null,
  category text not null check (
    category in (
      'electronics', 'wallet_money', 'keys', 'bag',
      'clothing', 'books', 'id_cards', 'accessories', 'other'
    )
  ),
  location text not null,
  item_date date not null,
  image_url text,
  status text not null default 'open' check (status in ('open', 'claimed', 'returned', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items (id) on delete cascade,
  claimant_id uuid not null references public.profiles (id) on delete cascade,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  unique (item_id, claimant_id)
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

create index if not exists items_status_idx on public.items (status);
create index if not exists items_type_idx on public.items (type);
create index if not exists items_category_idx on public.items (category);
create index if not exists items_created_at_idx on public.items (created_at desc);
create index if not exists items_owner_id_idx on public.items (owner_id);

create index if not exists claims_claimant_id_idx on public.claims (claimant_id);
create index if not exists claims_item_id_idx on public.claims (item_id);

-- ============================================================================
-- 3. TRIGGERS
-- ============================================================================

-- 3a. Auto-create a profiles row whenever someone signs up via Supabase Auth.
-- Auth is Magic Link only, so there's no signup-time name field — name stays
-- null until the user completes /profile-setup on first login.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 3b. Keep items.updated_at current.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
before update on public.items
for each row execute function public.set_updated_at();

-- 3c. Business rules for claim creation (own-listing / type / status), with
-- friendly, catchable error messages instead of a generic RLS denial.
-- `for share` locks the item row so a concurrent "accept claim" (which sets
-- items.status = 'claimed') can't race a concurrent claim insert.
--
-- security definer is required here: a `for update`/`for share` locking
-- clause on a SELECT is only satisfied for rows that also pass an applicable
-- UPDATE policy's USING clause (not just the SELECT policy), even though the
-- plain items_select_public SELECT policy is `using (true)`. Without
-- security definer, any claimant who isn't the item's owner fails
-- items_update_own and the locked SELECT returns no row, incorrectly
-- raising item_not_found for every real (non-owner) claim attempt.
create or replace function public.validate_claim()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item public.items%rowtype;
begin
  select * into v_item from public.items where id = new.item_id for share;

  if v_item is null then
    raise exception 'item_not_found';
  elsif v_item.owner_id = new.claimant_id then
    raise exception 'cannot_claim_own_item';
  elsif v_item.type <> 'found' then
    raise exception 'only_found_items_claimable';
  elsif v_item.status <> 'open' then
    raise exception 'item_not_open';
  end if;

  return new;
end;
$$;

drop trigger if exists claims_validate_before_insert on public.claims;
create trigger claims_validate_before_insert
before insert on public.claims
for each row execute function public.validate_claim();

-- 3d. When a claim is accepted: mark the item as claimed, and reject the
-- item's other still-pending claims. Doing both here (instead of as separate
-- application-level updates) makes "accept" a single atomic statement — the
-- item flip and the other-claims rejection happen as one trigger cascade
-- inside the same transaction as the UPDATE that accepted the claim, so a
-- partial failure can't leave the item open with a dangling accepted claim,
-- and it holds regardless of which student's UI performs the accept action.
create or replace function public.on_claim_accepted()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then
    update public.items set status = 'claimed' where id = new.item_id;

    update public.claims
    set status = 'rejected'
    where item_id = new.item_id
      and status = 'pending'
      and id <> new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists claims_after_accept on public.claims;
create trigger claims_after_accept
after update on public.claims
for each row execute function public.on_claim_accepted();

-- ============================================================================
-- 4. ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.claims enable row level security;

-- profiles: a user may only ever read their OWN row. There is deliberately no
-- policy allowing anyone to read someone else's profile — this is what
-- guarantees emails cannot leak through any join, for any client. Both
-- "reveal contact" features below go through narrow SECURITY DEFINER
-- functions instead of loosening this policy.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles for select
using (auth.uid() = id);

-- Insert/update on your own row is still needed even though
-- handle_new_user() (SECURITY DEFINER, below) creates the row at signup:
-- /profile-setup's saveProfileName() upserts the name from the user's own
-- session, which is a normal (non-definer) write and is denied by default
-- once RLS is enabled unless a matching policy exists.
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles for insert
with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- items: public read (Browse/Item Detail must work for anonymous visitors).
drop policy if exists items_select_public on public.items;
create policy items_select_public
on public.items for select
using (true);

drop policy if exists items_insert_own on public.items;
create policy items_insert_own
on public.items for insert
with check (auth.uid() = owner_id);

drop policy if exists items_update_own on public.items;
create policy items_update_own
on public.items for update
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

drop policy if exists items_delete_own on public.items;
create policy items_delete_own
on public.items for delete
using (auth.uid() = owner_id);

-- claims: readable by the claimant themselves, or by the owner of the item
-- being claimed (needed for the Received Claims / accept-reject UI).
drop policy if exists claims_select_own_or_item_owner on public.claims;
create policy claims_select_own_or_item_owner
on public.claims for select
using (
  auth.uid() = claimant_id
  or exists (
    select 1 from public.items i
    where i.id = claims.item_id and i.owner_id = auth.uid()
  )
);

-- Insert is an identity check only; business rules live in validate_claim()
-- above so violations produce specific, catchable error messages.
drop policy if exists claims_insert_own on public.claims;
create policy claims_insert_own
on public.claims for insert
with check (auth.uid() = claimant_id);

-- Only the item owner may update a claim (accept/reject) — the claimant
-- cannot change their own claim's status.
drop policy if exists claims_update_by_item_owner on public.claims;
create policy claims_update_by_item_owner
on public.claims for update
using (
  exists (
    select 1 from public.items i
    where i.id = claims.item_id and i.owner_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.items i
    where i.id = claims.item_id and i.owner_id = auth.uid()
  )
);

-- No delete policy on claims -> deletes are denied by default.

-- ============================================================================
-- 5. SECURE CONTACT REVEAL (both directions)
-- ============================================================================

-- Claimant -> owner contact: returns the listing owner's name/email ONLY if
-- the calling user (auth.uid()) has an accepted claim on that item. Anonymous
-- callers and callers without an accepted claim get zero rows back.
create or replace function public.get_owner_contact(p_item_id uuid)
returns table (name text, email text)
language sql
security definer
set search_path = public
as $$
  select p.name, p.email
  from public.items i
  join public.profiles p on p.id = i.owner_id
  where i.id = p_item_id
    and exists (
      select 1 from public.claims c
      where c.item_id = p_item_id
        and c.claimant_id = auth.uid()
        and c.status = 'accepted'
    );
$$;

revoke all on function public.get_owner_contact(uuid) from public;
grant execute on function public.get_owner_contact(uuid) to authenticated;

-- Owner -> claimant info: returns the claimant's name for ANY of the caller's
-- own listings regardless of claim status (needed so Received Claims can show
-- who's claiming), but only returns their email once that specific claim has
-- been accepted — mirrors get_owner_contact()'s privacy rule in the other
-- direction instead of exposing profiles via a permissive join/select policy.
create or replace function public.get_claimant_info(p_claim_id uuid)
returns table (name text, email text)
language sql
security definer
set search_path = public
as $$
  select
    p.name,
    case when c.status = 'accepted' then p.email else null end as email
  from public.claims c
  join public.items i on i.id = c.item_id
  join public.profiles p on p.id = c.claimant_id
  where c.id = p_claim_id
    and i.owner_id = auth.uid();
$$;

revoke all on function public.get_claimant_info(uuid) from public;
grant execute on function public.get_claimant_info(uuid) to authenticated;

-- ============================================================================
-- 6. GRANTS
-- ============================================================================
-- Supabase pre-configures sane default privileges for anon/authenticated on
-- the public schema; these are included explicitly for clarity/portability.

grant select on public.items to anon, authenticated;
grant insert, update, delete on public.items to authenticated; -- narrowed by RLS to owner rows
grant select, insert, update on public.profiles to authenticated; -- narrowed by RLS to own row
grant select, insert on public.claims to authenticated;
grant update on public.claims to authenticated; -- narrowed by RLS to item-owner rows

-- ============================================================================
-- 7. STORAGE (item photos)
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

-- Public read (Browse/Item Detail images must load for anonymous visitors).
drop policy if exists item_images_public_read on storage.objects;
create policy item_images_public_read
on storage.objects for select
using (bucket_id = 'item-images');

-- Uploads/updates/deletes are scoped to the uploader's own folder — files are
-- stored at item-images/{user_id}/{unique_filename}.
drop policy if exists item_images_owner_insert on storage.objects;
create policy item_images_owner_insert
on storage.objects for insert
with check (
  bucket_id = 'item-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists item_images_owner_update on storage.objects;
create policy item_images_owner_update
on storage.objects for update
using (
  bucket_id = 'item-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists item_images_owner_delete on storage.objects;
create policy item_images_owner_delete
on storage.objects for delete
using (
  bucket_id = 'item-images'
  and (storage.foldername(name))[1] = auth.uid()::text
);
