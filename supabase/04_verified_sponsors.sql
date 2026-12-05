-- =====================================================================
-- ISKCON Book Distribution Marathon: Verified Sponsors Directory
-- Run AFTER 01_schema.sql, 02_storage.sql, and 03_sponsor_photos.sql.
-- Safe to run more than once.
-- =====================================================================

-- Aggregates ONLY verified sponsorships per sponsor (by normalized email),
-- sums books_quantity and contribution_amount, exposes a photo ONLY when
-- public_display_consent = true, and sorts by books_quantity DESC,
-- then total_contribution DESC.
create or replace function public.get_verified_sponsors()
returns table (
  id uuid,
  full_name text,
  books_quantity integer,
  total_contribution numeric,
  sponsor_photo_path text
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
      case
        when s.public_display_consent = true then s.sponsor_photo_path
        else null
      end as public_photo_path,
      s.created_at
    from public.sponsorships as s
    where s.status = 'verified'
  ),
  aggregated as (
    select
      (array_agg(v.id order by v.created_at desc))[1] as id,
      (array_agg(v.full_name order by v.created_at desc))[1] as full_name,
      sum(v.books_quantity)::integer as books_quantity,
      sum(v.contribution_amount)::numeric as total_contribution,
      (
        array_agg(v.public_photo_path order by v.created_at desc)
        filter (where v.public_photo_path is not null)
      )[1] as sponsor_photo_path,
      max(v.created_at) as latest_at
    from verified as v
    group by v.sponsor_key
  )
  select
    a.id,
    a.full_name,
    a.books_quantity,
    a.total_contribution,
    a.sponsor_photo_path
  from aggregated as a
  order by
    a.books_quantity desc,
    a.total_contribution desc,
    a.latest_at desc;
$$;

revoke all on function public.get_verified_sponsors() from public;
grant execute on function public.get_verified_sponsors() to anon, authenticated;
