-- =====================================================================
-- ISKCON Book Distribution Marathon: database schema (Part 4)
-- Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Admin list. A user is an admin only if their id is in this table.
-- ---------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

revoke all on public.admin_users from anon, authenticated;
grant select on public.admin_users to authenticated;

drop policy if exists "Users can read their own admin row" on public.admin_users;
create policy "Users can read their own admin row"
  on public.admin_users
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- No insert/update/delete policies exist on purpose.
-- Admins can only be added from the Supabase SQL Editor.

-- ---------------------------------------------------------------------
-- 2. is_admin(): used by every admin policy below.
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_users
    where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Sponsorships
-- ---------------------------------------------------------------------
create table if not exists public.sponsorships (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  city text not null,
  books_quantity integer not null,
  contribution_amount numeric(12, 2) not null,
  message text,
  payment_screenshot_path text not null,
  status text not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),

  constraint sponsorships_full_name_len
    check (char_length(full_name) between 2 and 100),
  constraint sponsorships_email_format
    check (char_length(email) <= 254 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  constraint sponsorships_phone_format
    check (phone ~ '^\+?[0-9]{10,15}$'),
  constraint sponsorships_city_len
    check (char_length(city) between 2 and 60),
  constraint sponsorships_books_range
    check (books_quantity between 1 and 10000),
  constraint sponsorships_amount_range
    check (contribution_amount > 0 and contribution_amount <= 10000000),
  constraint sponsorships_message_len
    check (message is null or char_length(message) <= 500),
  constraint sponsorships_status_values
    check (status in ('pending', 'verified', 'rejected')),
  constraint sponsorships_admin_note_len
    check (admin_note is null or char_length(admin_note) <= 1000)
);

create index if not exists sponsorships_status_idx
  on public.sponsorships (status);
create index if not exists sponsorships_created_at_idx
  on public.sponsorships (created_at desc);

alter table public.sponsorships enable row level security;

-- Column-level permissions (a second layer on top of RLS):
revoke all on public.sponsorships from anon, authenticated;

-- Visitors may insert ONLY these columns. status/admin_note/created_at
-- always use their defaults.
grant insert (
  id, full_name, email, phone, city, books_quantity,
  contribution_amount, message, payment_screenshot_path
) on public.sponsorships to anon, authenticated;

-- Logged-in users (further limited to admins by the policies below):
grant select, delete on public.sponsorships to authenticated;
grant update (status, admin_note) on public.sponsorships to authenticated;

drop policy if exists "Anyone can submit a sponsorship" on public.sponsorships;
create policy "Anyone can submit a sponsorship"
  on public.sponsorships
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and admin_note is null
    and payment_screenshot_path ~ ('^' || id::text || '\.(jpg|png|webp)$')
  );

drop policy if exists "Admins can read sponsorships" on public.sponsorships;
create policy "Admins can read sponsorships"
  on public.sponsorships
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update sponsorships" on public.sponsorships;
create policy "Admins can update sponsorships"
  on public.sponsorships
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete sponsorships" on public.sponsorships;
create policy "Admins can delete sponsorships"
  on public.sponsorships
  for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- 4. Gallery
-- ---------------------------------------------------------------------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_path text not null,
  caption text,
  location text,
  distribution_date date,
  published boolean not null default false,
  created_at timestamptz not null default now(),

  constraint gallery_caption_len
    check (caption is null or char_length(caption) <= 300),
  constraint gallery_location_len
    check (location is null or char_length(location) <= 120)
);

create index if not exists gallery_published_idx
  on public.gallery (published, created_at desc);

alter table public.gallery enable row level security;

revoke all on public.gallery from anon, authenticated;
grant select on public.gallery to anon, authenticated;
grant insert, update, delete on public.gallery to authenticated;

drop policy if exists "Public can read published gallery" on public.gallery;
create policy "Public can read published gallery"
  on public.gallery
  for select
  to anon, authenticated
  using (published = true);

drop policy if exists "Admins can read all gallery" on public.gallery;
create policy "Admins can read all gallery"
  on public.gallery
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert gallery" on public.gallery;
create policy "Admins can insert gallery"
  on public.gallery
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update gallery" on public.gallery;
create policy "Admins can update gallery"
  on public.gallery
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete gallery" on public.gallery;
create policy "Admins can delete gallery"
  on public.gallery
  for delete
  to authenticated
  using (public.is_admin());