-- ============================================================
-- VOCHA MASTER — full Supabase setup
-- Run in: Supabase Dashboard -> SQL Editor
-- Safe to re-run (idempotent).
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- 1. Tables ----------
create table if not exists public.participants (
  id         uuid primary key default gen_random_uuid(),
  username   text,
  name       text not null check (char_length(name) between 2 and 80),
  email      text,
  phone      text,
  network    text not null check (network in ('Vodacom','Yas','Airtel','Halotel')),
  created_at timestamptz not null default now()
);

-- If the table already existed without a username column:
alter table public.participants add column if not exists username text;

-- Link each profile to a real Supabase Auth user (login account)
alter table public.participants
  add column if not exists user_id uuid unique references auth.users(id) on delete cascade;

create index if not exists participants_user_id_idx
  on public.participants (user_id);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- Dashboard sorts by newest first:
create index if not exists participants_created_at_idx
  on public.participants (created_at desc);

-- ---------- 2. Row Level Security ----------
alter table public.participants enable row level security;
alter table public.admins enable row level security;

-- Profile rows are created by the signup trigger below; users may read
-- only their own row, admins may read all (policy below).
drop policy if exists "anyone can register" on public.participants;
drop policy if exists "users read own profile" on public.participants;
create policy "users read own profile" on public.participants
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "admins read participants" on public.participants;
create policy "admins read participants" on public.participants
  for select to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "admin reads own row" on public.admins;
create policy "admin reads own row" on public.admins
  for select to authenticated
  using (user_id = auth.uid());

-- ---------- 3. Public counter (no personal data exposed) ----------
create or replace function public.participant_count() returns bigint
language sql
security definer
set search_path = public
as $$ select count(*) from public.participants $$;

grant execute on function public.participant_count() to anon, authenticated;

-- ---------- 3b. Create a profile row when a user signs up ----------
-- The signup form passes name/username/phone/network as user metadata.
-- Password is handled by Supabase Auth (hashed) and never stored here.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Only create a participant profile for real signups (the admin
  -- account created below has no network metadata, so it is skipped).
  if new.raw_user_meta_data->>'network' is not null then
    insert into public.participants (user_id, name, username, email, phone, network)
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data->>'name', ''), 'Mshiriki'),
      nullif(new.raw_user_meta_data->>'username', ''),
      new.email,
      nullif(new.raw_user_meta_data->>'phone', ''),
      new.raw_user_meta_data->>'network'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 4. Admin account ----------
-- Creating/resetting the admin writes to Supabase's internal auth schema and
-- contains a password, so it lives in admin-setup.sql (git-ignored) instead.
-- Either run that file separately, or create the user in
-- Dashboard -> Authentication -> Users and run:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'YOUR_ADMIN_EMAIL'
--   on conflict do nothing;
