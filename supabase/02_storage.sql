-- =====================================================================
-- ISKCON Book Distribution Marathon: storage setup (Part 4)
-- Run AFTER 01_schema.sql. Safe to run more than once.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Buckets
--    payment-screenshots: PRIVATE, 5 MB, images only
--    gallery:             PUBLIC read, 10 MB, images only
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('payment-screenshots', 'payment-screenshots', false, 5242880,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('gallery', 'gallery', true, 10485760,
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------
-- 2. Payment screenshots (private)
-- ---------------------------------------------------------------------

-- Visitors can upload, but only with a file name that looks like
-- "<uuid>.jpg|png|webp". They cannot list, read, replace or delete files.
drop policy if exists "Anyone can upload a payment screenshot" on storage.objects;
create policy "Anyone can upload a payment screenshot"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'payment-screenshots'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
  );

drop policy if exists "Admins can view payment screenshots" on storage.objects;
create policy "Admins can view payment screenshots"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'payment-screenshots' and public.is_admin());

drop policy if exists "Admins can delete payment screenshots" on storage.objects;
create policy "Admins can delete payment screenshots"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'payment-screenshots' and public.is_admin());

-- ---------------------------------------------------------------------
-- 3. Gallery images
--    Anyone can VIEW a gallery file if they know its URL (public bucket).
--    Only admins can add, change or remove files.
-- ---------------------------------------------------------------------
drop policy if exists "Admins can list gallery files" on storage.objects;
create policy "Admins can list gallery files"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Admins can upload gallery files" on storage.objects;
create policy "Admins can upload gallery files"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Admins can update gallery files" on storage.objects;
create policy "Admins can update gallery files"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'gallery' and public.is_admin())
  with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "Admins can delete gallery files" on storage.objects;
create policy "Admins can delete gallery files"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'gallery' and public.is_admin());