-- =====================================================================
-- ISKCON Book Distribution Marathon: Public Gallery Photo Submissions
-- Run AFTER 01_schema.sql and 02_storage.sql. Safe to run more than once.
-- Visitors can upload photos, but published MUST be false until an admin
-- approves and publishes them from the Admin Gallery dashboard.
-- =====================================================================

-- 1. Allow visitors to insert unpublished gallery rows only
grant insert (id, image_path, caption, location, distribution_date)
  on public.gallery to anon, authenticated;

drop policy if exists "Anyone can submit unpublished gallery photos" on public.gallery;
create policy "Anyone can submit unpublished gallery photos"
  on public.gallery
  for insert
  to anon, authenticated
  with check (
    published = false
    and image_path ~ ('^' || id::text || '\.(jpg|png|webp)$')
  );

-- 2. Allow visitors to upload UUID-named images into the gallery bucket
drop policy if exists "Anyone can upload gallery submission files" on storage.objects;
create policy "Anyone can upload gallery submission files"
  on storage.objects
  for insert
  to anon, authenticated
  with check (
    bucket_id = 'gallery'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
  );

notify pgrst, 'reload schema';
