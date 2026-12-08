-- =====================================================================
-- ISKCON Book Distribution Marathon: Verification Email Tracking
-- Run AFTER 01_schema.sql. Safe to run more than once.
-- =====================================================================

alter table public.sponsorships
  add column if not exists email_status text not null default 'not_sent',
  add column if not exists email_sent_at timestamptz,
  add column if not exists email_error text;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'sponsorships_email_status_values'
  ) then
    alter table public.sponsorships
      add constraint sponsorships_email_status_values
      check (email_status in ('not_sent', 'sent', 'failed'));
  end if;
end $$;

-- Note: anon and authenticated users cannot update email_status directly.
-- Only the trusted Supabase Edge Function (using service_role) writes these
-- columns after admin verification and Gmail SMTP delivery.

notify pgrst, 'reload schema';
