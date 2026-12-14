-- Keep one narrow membership check outside the Data API.
alter table portfolio_private.owners enable row level security;
revoke all on portfolio_private.owners from public, anon, authenticated;
grant usage on schema portfolio_private to authenticated;
alter function public.update_updated_at_column() set search_path = '';
revoke execute on function portfolio_private.on_save() from public,anon,authenticated;
create function portfolio_private.is_editor() returns boolean language sql stable security definer set search_path='' as $$
  select coalesce(auth.jwt()->>'aal'='aal2' and exists (
    select from portfolio_private.owners o where o.id=auth.uid()
  ),false)
$$;
revoke all on function portfolio_private.is_editor() from public,anon;
grant execute on function portfolio_private.is_editor() to authenticated;
create or replace function public.portfolio_editor() returns boolean language sql stable security invoker set search_path='' as $$
  select portfolio_private.is_editor()
$$;
do $$
declare t text;
begin
 foreach t in array array['profiles','educations','experiences','skills'] loop
  execute format('alter policy %I on public.%I to authenticated using ((select public.portfolio_editor()))',t||'_auth_delete',t);
  execute format('alter policy %I on public.%I to authenticated using ((select public.portfolio_editor())) with check ((select public.portfolio_editor()))',t||'_auth_update',t);
  execute format('alter policy %I on public.%I to authenticated with check ((select public.portfolio_editor()))',t||'_auth_insert',t);
  execute format('revoke truncate, references, trigger on public.%I from anon, authenticated, public',t);
 end loop;
end $$;
