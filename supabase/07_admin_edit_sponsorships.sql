-- =====================================================================
-- ISKCON Book Distribution Marathon: Admin edit sponsorship details
-- Run AFTER 01_schema.sql. Safe to run more than once.
-- Allows verified admins (enforced by existing RLS policy "Admins can
-- update sponsorships") to edit donor details alongside status/note.
-- =====================================================================

grant update (
  full_name,
  email,
  phone,
  city,
  books_quantity,
  contribution_amount,
  message,
  status,
  admin_note
) on public.sponsorships to authenticated;

notify pgrst, 'reload schema';
