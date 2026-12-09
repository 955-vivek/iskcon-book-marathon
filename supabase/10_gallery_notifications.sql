-- =====================================================================
-- ISKCON Book Distribution Marathon: Persistent Admin Gallery Notifications
-- Run AFTER 01_schema.sql. Safe to run more than once.
-- Tracks per-admin last-seen timestamp on public.admin_users so existing
-- photos are not marked unread and each admin has their own read state.
-- =====================================================================

-- 1. Add per-admin timestamp (defaults to now() so existing photos are
--    treated as already seen when this migration is applied).
alter table public.admin_users
  add column if not exists gallery_last_seen_at timestamptz not null default now();

grant update (gallery_last_seen_at) on public.admin_users to authenticated;

drop policy if exists "Admins can update their own last seen" on public.admin_users;
create policy "Admins can update their own last seen"
  on public.admin_users
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 2. Count gallery rows uploaded after the current admin's last_seen_at.
create or replace function public.get_unread_gallery_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select count(*)::integer
      from public.gallery as g
      join public.admin_users as a
        on a.user_id = (select auth.uid())
      where g.created_at > a.gallery_last_seen_at
    ),
    0
  );
$$;

revoke all on function public.get_unread_gallery_count() from public;
grant execute on function public.get_unread_gallery_count() to authenticated;

-- 3. Advance the current admin's gallery_last_seen_at up to seen_at
--    (never moves backward, and does not mark uploads newer than seen_at).
create or replace function public.mark_gallery_seen(seen_at timestamptz default now())
returns timestamptz
language sql
security definer
set search_path = ''
as $$
  update public.admin_users
  set gallery_last_seen_at = greatest(gallery_last_seen_at, coalesce(seen_at, now()))
  where user_id = (select auth.uid())
  returning gallery_last_seen_at;
$$;

revoke all on function public.mark_gallery_seen(timestamptz) from public;
grant execute on function public.mark_gallery_seen(timestamptz) to authenticated;

notify pgrst, 'reload schema';
