-- =====================================================================
-- ISKCON Book Distribution Marathon: Pin up to 3 sponsors on top
-- Run AFTER 01_schema.sql, 03_sponsor_photos.sql, and 04_verified_sponsors.sql.
-- Safe to run more than once.
-- =====================================================================

alter table public.sponsorships
  add column if not exists is_pinned boolean not null default false,
  add column if not exists pinned_at timestamptz;

grant update (is_pinned, pinned_at) on public.sponsorships to authenticated;

drop function if exists public.get_verified_sponsors();

create or replace function public.get_verified_sponsors()
returns table (
  id uuid,
  full_name text,
  books_quantity integer,
  total_contribution numeric,
  sponsor_photo_path text,
  message text,
  is_pinned boolean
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
      s.is_pinned,
      s.pinned_at,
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
      bool_or(v.is_pinned) as is_pinned,
      max(v.pinned_at) as pinned_at,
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
    a.message,
    a.is_pinned
  from aggregated as a
  order by
    a.is_pinned desc,
    a.pinned_at asc nulls last,
    a.books_quantity desc,
    a.total_contribution desc,
    a.latest_at desc;
$$;

revoke all on function public.get_verified_sponsors() from public;
grant execute on function public.get_verified_sponsors() to anon, authenticated;

notify pgrst, 'reload schema';
