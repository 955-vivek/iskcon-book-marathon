-- =====================================================================
-- ISKCON Book Distribution Marathon: Optional Sponsor Photo & Consent
-- Run AFTER 01_schema.sql and 02_storage.sql. Safe to run more than once.
-- =====================================================================

-- 1. Add optional photo path and public display consent to sponsorships
alter table public.sponsorships
  add column if not exists sponsor_photo_path text,
  add column if not exists public_display_consent boolean not null default false;

-- Allow visitors to insert these optional fields
grant insert (sponsor_photo_path, public_display_consent)
  on public.sponsorships to anon, authenticated;

-- Allow admins to update public_display_consent (for easy removal requests)
grant update (public_display_consent)
  on public.sponsorships to authenticated;

-- Update insert policy to validate optional sponsor_photo_path format
drop policy if exists "Anyone can submit a sponsorship" on public.sponsorships;
create policy "Anyone can submit a sponsorship"
  on public.sponsorships
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and admin_note is null
    and payment_screenshot_path ~ ('^' || id::text || '\.(jpg|png|webp)$')
    and (
      sponsor_photo_path is null
      or sponsor_photo_path ~ ('^' || id::text || '\.(jpg|png|webp)$')
    )
  );

-- 2. Storage buckets:
--    sponsor-photos:  PRIVATE (5 MB, images only) for non-public photos
--    public-sponsors: PUBLIC read (5 MB, images only) ONLY when consent is true
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('sponsor-photos', 'sponsor-photos', false, 5242880,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('public-sponsors', 'public-sponsors', true, 5242880,
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Private sponsor-photos policies
drop policy if exists "Anyone can upload a private sponsor photo" on storage.objects;
create policy "Anyone can upload a private sponsor photo"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'sponsor-photos'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
  );

drop policy if exists "Admins can view private sponsor photos" on storage.objects;
create policy "Admins can view private sponsor photos"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'sponsor-photos' and public.is_admin());

drop policy if exists "Admins can delete private sponsor photos" on storage.objects;
create policy "Admins can delete private sponsor photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'sponsor-photos' and public.is_admin());

-- Public-sponsors policies (only used when public_display_consent = true)
drop policy if exists "Anyone can upload a consenting sponsor photo" on storage.objects;
create policy "Anyone can upload a consenting sponsor photo"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'public-sponsors'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
  );

drop policy if exists "Admins can delete public sponsor photos" on storage.objects;
create policy "Admins can delete public sponsor photos"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'public-sponsors' and public.is_admin());

-- 3. Public RPC returning ONLY consenting sponsors' non-sensitive fields
create or replace function public.get_public_sponsors()
returns table (
  id uuid,
  full_name text,
  books_quantity integer,
  sponsor_photo_path text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    s.id,
    s.full_name,
    s.books_quantity,
    s.sponsor_photo_path,
    s.created_at
  from public.sponsorships as s
  where s.public_display_consent = true
    and s.status <> 'rejected'
  order by s.created_at desc
  limit 48;
$$;

revoke all on function public.get_public_sponsors() from public;
grant execute on function public.get_public_sponsors() to anon, authenticated;

-- Refresh PostgREST schema cache so new columns & RPCs are immediately visible
notify pgrst, 'reload schema';
