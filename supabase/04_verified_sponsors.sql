-- =====================================================================
-- ISKCON Book Distribution Marathon: Verified Sponsors Directory
-- Run AFTER 01_schema.sql, 02_storage.sql, and 03_sponsor_photos.sql.
-- Safe to run more than once.
-- =====================================================================

-- Aggregates ONLY verified sponsorships where public_display_consent = true,
-- sums books_quantity and contribution_amount per sponsor (by normalized email),
-- returns their latest public photo & optional message, and sorts by
-- books_quantity DESC, then total_contribution DESC.
drop function if exists public.get_verified_sponsors();

create or replace function public.get_verified_sponsors()
returns table (
  id uuid,
  full_name text,
  books_quantity integer,
  total_contribution numeric,
  sponsor_photo_path text,
  message text
)
language sql
stable
security definer
set search_path = ''
as $$
  with verified as (
    select
      s.id,
      lower(trim(s.email)) as sponsor_key,
      s.full_name,
      s.books_quantity,
      s.contribution_amount,
      s.sponsor_photo_path,
      nullif(trim(s.message), '') as clean_message,
      s.created_at
    from public.sponsorships as s
    where s.status = 'verified'
      and s.public_display_consent = true
  ),
  aggregated as (
    select
      (array_agg(v.id order by v.created_at desc))[1] as id,
      (array_agg(v.full_name order by v.created_at desc))[1] as full_name,
      sum(v.books_quantity)::integer as books_quantity,
      sum(v.contribution_amount)::numeric as total_contribution,
      (
        array_agg(v.sponsor_photo_path order by v.created_at desc)
        filter (where v.sponsor_photo_path is not null)
      )[1] as sponsor_photo_path,
      (
        array_agg(v.clean_message order by v.created_at desc)
        filter (where v.clean_message is not null)
      )[1] as message,
      max(v.created_at) as latest_at
    from verified as v
    group by v.sponsor_key
  )
  select
    a.id,
    a.full_name,
    a.books_quantity,
    a.total_contribution,
    a.sponsor_photo_path,
    a.message
  from aggregated as a
  order by
    a.books_quantity desc,
    a.total_contribution desc,
    a.latest_at desc;
$$;

revoke all on function public.get_verified_sponsors() from public;
grant execute on function public.get_verified_sponsors() to anon, authenticated;

notify pgrst, 'reload schema';
