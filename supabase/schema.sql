-- Campus Lost & Found — shared database schema, RLS, and security functions.
--
-- Run this ONCE in the Supabase Dashboard -> SQL Editor for the shared project.
-- Safe to re-run: every statement is idempotent (drop-if-exists / create-or-replace / if-not-exists).
--
-- Shared by both students:
--   Student 1 (listing creation / owner side)  -> writes to items, updates claims.status (accept/reject)
--   Student 2 (discover & claim side)          -> reads items, writes claims, reads own claims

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
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', new.email))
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

-- 3d. When a claim is accepted, mark the item as claimed automatically so
-- this holds regardless of which student's UI performs the accept action.
create or replace function public.on_claim_accepted()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'accepted' and old.status is distinct from 'accepted' then
    update public.items set status = 'claimed' where id = new.item_id;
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
-- guarantees owner emails cannot leak through any join, for any client.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
on public.profiles for select
using (auth.uid() = id);

-- items: public read (Browse/Item Detail must work for anonymous visitors).
-- Write policies are included for Student 1's listing-owner UI, even though
-- Student 2 does not build that UI — the table is shared.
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
-- being claimed (needed for Student 1's accept/reject UI).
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
-- 5. SECURE OWNER-CONTACT REVEAL
-- ============================================================================

-- Returns the listing owner's name/email ONLY if the calling user
-- (auth.uid()) has an accepted claim on that item. Anonymous callers and
-- callers without an accepted claim get zero rows back. This is the single,
-- deliberate, audited place where profiles RLS is bypassed (security definer),
-- scoped exactly to what the spec requires.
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

-- ============================================================================
-- 6. GRANTS
-- ============================================================================
-- Supabase pre-configures sane default privileges for anon/authenticated on
-- the public schema; these are included explicitly for clarity/portability.

grant select on public.items to anon, authenticated;
grant select on public.profiles to authenticated;
grant select, insert on public.claims to authenticated;
grant update on public.claims to authenticated; -- narrowed by RLS to item-owner rows
