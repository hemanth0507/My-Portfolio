-- Editable portfolio database schema for Supabase.
-- Run this entire file in Supabase SQL Editor before configuring the app.

create extension if not exists pgcrypto;

create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.site_profile (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  name text not null default '',
  headline text not null default '',
  intro text not null default '',
  about text not null default '',
  email text not null default '',
  location text not null default '',
  degree text not null default '',
  college text not null default '',
  graduation text not null default '',
  avatar_url text not null default '',
  resume_url text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('project', 'skill', 'experience', 'achievement', 'certification')),
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  secondary_link_url text not null default '',
  tags text[] not null default '{}',
  start_date text not null default '',
  end_date text not null default '',
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists portfolio_items_public_order_idx
  on public.portfolio_items (published, sort_order);
create index if not exists portfolio_items_owner_kind_idx
  on public.portfolio_items (owner_id, kind);

-- This function exposes only a boolean admin check. The allowlist itself is not public.
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from public.portfolio_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

alter table public.portfolio_admins enable row level security;
alter table public.site_profile enable row level security;
alter table public.portfolio_items enable row level security;

-- Admins can confirm their own allowlist membership. Nobody can self-enrol through the API.
drop policy if exists "Admins can read own allowlist row" on public.portfolio_admins;
create policy "Admins can read own allowlist row"
  on public.portfolio_admins for select to authenticated
  using (user_id = auth.uid());

-- The profile is intentionally public; do not place private contact information in it.
drop policy if exists "Public can read site profile" on public.site_profile;
create policy "Public can read site profile"
  on public.site_profile for select to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site profile" on public.site_profile;
create policy "Admins can insert site profile"
  on public.site_profile for insert to authenticated
  with check (public.is_portfolio_admin() and owner_id = auth.uid());

drop policy if exists "Admins can update site profile" on public.site_profile;
create policy "Admins can update site profile"
  on public.site_profile for update to authenticated
  using (public.is_portfolio_admin() and owner_id = auth.uid())
  with check (public.is_portfolio_admin() and owner_id = auth.uid());

drop policy if exists "Admins can delete site profile" on public.site_profile;
create policy "Admins can delete site profile"
  on public.site_profile for delete to authenticated
  using (public.is_portfolio_admin() and owner_id = auth.uid());

-- Published entries are public. Admins can also read drafts and edit their own rows.
drop policy if exists "Public can read published items and admins can read all" on public.portfolio_items;
create policy "Public can read published items and admins can read all"
  on public.portfolio_items for select to anon, authenticated
  using (published = true or (public.is_portfolio_admin() and owner_id = auth.uid()));

drop policy if exists "Admins can insert portfolio items" on public.portfolio_items;
create policy "Admins can insert portfolio items"
  on public.portfolio_items for insert to authenticated
  with check (public.is_portfolio_admin() and owner_id = auth.uid());

drop policy if exists "Admins can update portfolio items" on public.portfolio_items;
create policy "Admins can update portfolio items"
  on public.portfolio_items for update to authenticated
  using (public.is_portfolio_admin() and owner_id = auth.uid())
  with check (public.is_portfolio_admin() and owner_id = auth.uid());

drop policy if exists "Admins can delete portfolio items" on public.portfolio_items;
create policy "Admins can delete portfolio items"
  on public.portfolio_items for delete to authenticated
  using (public.is_portfolio_admin() and owner_id = auth.uid());

-- Supabase commonly grants these table privileges by default. Explicit grants make setup clearer.
grant select on public.site_profile, public.portfolio_items to anon, authenticated;
grant select on public.portfolio_admins to authenticated;
grant insert, update, delete on public.site_profile, public.portfolio_items to authenticated;
