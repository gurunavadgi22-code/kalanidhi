-- Migration 007: Close remaining anonymous SELECT policy on public.activity_log
-- Non-destructive: drops ONLY RLS policies granting anon/public SELECT on activity_log.
-- Server-side /api/admin/dashboard continues reading activity_log via SUPABASE_SERVICE_ROLE_KEY.

begin;

do $$
declare
  pol record;
begin
  for pol in
    select policyname
    from pg_policies
    where schemaname = 'public'
      and tablename = 'activity_log'
      and cmd = 'SELECT'
  loop
    execute format('drop policy if exists %I on public.activity_log', pol.policyname);
  end loop;
end $$;

commit;

-- Verify: should return 0 rows for SELECT policies on public.activity_log
select policyname, cmd, roles
from pg_policies
where schemaname = 'public'
  and tablename = 'activity_log';
