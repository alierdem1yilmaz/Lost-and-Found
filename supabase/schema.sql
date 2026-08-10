-- Campus Lost & Found — shared database schema
-- Run this once in the Supabase SQL editor for the shared project.

-- ========== Extensions ==========
create extension if not exists "pgcrypto";

-- ========== Tables ==========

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
  description text,
  category text not null check (
    category in (
      'Electronics', 'Wallet / Money', 'Keys', 'Bag', 'Clothing',
      'Books', 'ID / Cards', 'Accessories', 'Other'
    )
  ),
  location text not null,
  item_date date not null,
  image_url text not null,
  status text not null default 'open' check (status in ('open', 'claimed', 'returned', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items (id) on delete cascade,
  claimant_id uuid not null references public.profiles (id) on delete cascade,
  message text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now()
);

create index if not exists items_owner_id_idx on public.items (owner_id);
create index if not exists items_status_idx on public.items (status);
create index if not exists claims_item_id_idx on public.claims (item_id);
create index if not exists claims_claimant_id_idx on public.claims (claimant_id);

-- ========== updated_at trigger ==========

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- ========== Auto-create profile on signup ==========

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== Row Level Security ==========

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.claims enable row level security;

-- profiles: a user can read any profile (needed to show claimant/owner names),
-- but can only insert/update their own row.
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- items: anyone signed-in can read all items (browse feature owned by student 2).
-- Only the owner can insert/update/delete their own items.
drop policy if exists "items_select_all" on public.items;
create policy "items_select_all"
  on public.items for select
  using (true);

drop policy if exists "items_insert_own" on public.items;
create policy "items_insert_own"
  on public.items for insert
  with check (auth.uid() = owner_id);

drop policy if exists "items_update_own" on public.items;
create policy "items_update_own"
  on public.items for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "items_delete_own" on public.items;
create policy "items_delete_own"
  on public.items for delete
  using (auth.uid() = owner_id);

-- claims: claimant can see/insert their own claims, item owner can see/manage
-- claims made against their items.
drop policy if exists "claims_select_own_or_item_owner" on public.claims;
create policy "claims_select_own_or_item_owner"
  on public.claims for select
  using (
    auth.uid() = claimant_id
    or auth.uid() in (
      select owner_id from public.items where items.id = claims.item_id
    )
  );

drop policy if exists "claims_insert_own" on public.claims;
create policy "claims_insert_own"
  on public.claims for insert
  with check (auth.uid() = claimant_id);

drop policy if exists "claims_update_item_owner" on public.claims;
create policy "claims_update_item_owner"
  on public.claims for update
  using (
    auth.uid() in (
      select owner_id from public.items where items.id = claims.item_id
    )
  )
  with check (
    auth.uid() in (
      select owner_id from public.items where items.id = claims.item_id
    )
  );

-- ========== Storage ==========

insert into storage.buckets (id, name, public)
values ('item-images', 'item-images', true)
on conflict (id) do nothing;

drop policy if exists "item_images_public_read" on storage.objects;
create policy "item_images_public_read"
  on storage.objects for select
  using (bucket_id = 'item-images');

drop policy if exists "item_images_owner_insert" on storage.objects;
create policy "item_images_owner_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'item-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "item_images_owner_update" on storage.objects;
create policy "item_images_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'item-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "item_images_owner_delete" on storage.objects;
create policy "item_images_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'item-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
