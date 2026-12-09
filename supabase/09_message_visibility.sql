-- =====================================================================
-- ISKCON Book Distribution Marathon: Admin control for public sponsor messages
-- Run AFTER 01_schema.sql, 03_sponsor_photos.sql, 04_verified_sponsors.sql,
-- and 08_pinned_sponsors.sql. Safe to run more than once.
-- =====================================================================

-- 1. Add message_public column (defaults to false so all existing and new
--    messages remain private unless an admin explicitly turns it ON).
alter table public.sponsorships
  add column if not exists message_public boolean not null default false;

-- Only authenticated admins (enforced by RLS) may update message_public.
grant update (message_public) on public.sponsorships to authenticated;

-- 2. Update public verified sponsors RPC so private messages are never
--    exposed unless message_public = true.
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
      case
        when s.message_public = true then nullif(trim(s.message), '')
        else null
      end as public_message,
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
        array_agg(v.public_message order by v.created_at desc)
        filter (where v.public_message is not null)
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
