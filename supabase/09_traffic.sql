-- No direct reads of the owner list. The membership check runs as its owner.
create policy deny_user_access on portfolio_private.owners as restrictive for all to anon,authenticated using(false) with check(false);
create table public.portfolio_events (
 visit uuid not null, step smallint not null check(step between 0 and 24),
 visitor uuid not null, happened_at timestamptz not null default now(),
 area text not null check(area in ('home','about','career','skills','ai','projects','education','contact','other')),
 device text not null check(device in ('small','large')),
 source text not null check(source in ('direct','external','internal')),
 nickname text check(length(nickname) between 1 and 40 and nickname !~ '[[:cntrl:]]'),
 consent boolean not null check(consent), named boolean not null,
 check ((named and nickname is not null and step=0) or (not named and nickname is null)),
 primary key(visit,step)
);
create index portfolio_events_date on public.portfolio_events(happened_at);
alter table public.portfolio_events enable row level security;
revoke all on public.portfolio_events from public,anon,authenticated;
grant insert(visit,step,visitor,area,device,source,nickname,consent,named) on public.portfolio_events to anon;
grant select on public.portfolio_events to authenticated;
create policy write_consent on public.portfolio_events for insert to anon with check(consent and happened_at=now());
create policy report_owner on public.portfolio_events for select to authenticated using (
  (select public.portfolio_editor()) and happened_at>now()-interval '30 days'
);
create function public.portfolio_traffic(days int) returns jsonb language sql stable security invoker set search_path='' as $$
with events as materialized (
 select *, (happened_at at time zone 'Asia/Jakarta')::date as day,
 lag(area) over(partition by visit order by step) as previous
 from public.portfolio_events
 where happened_at >= (((now() at time zone 'Asia/Jakarta')::date - (days-1))::timestamp at time zone 'Asia/Jakarta')
 and days in (1,7,30)
), visits as (select * from events where step=0)
select jsonb_build_object(
 'people',(select count(distinct visitor) from visits),
 'views',(select count(*) from visits),
 'small',(select count(*) from visits where device='small'),
 'external',(select count(*) from visits where source='external'),
 'trend',(select jsonb_agg(x order by day) from (select day,count(*) as total,count(distinct visitor) as people from visits group by day) x),
 'areas',(select jsonb_agg(x order by total desc,area) from (select area,count(distinct visit) as total from events group by area) x),
 'flows',(select jsonb_agg(x order by total desc) from (select previous,area,count(*) as total from events where previous is not null and previous<>area group by previous,area order by total desc limit 12) x),
 'names',(select jsonb_agg(x order by day desc) from (select nickname,day from visits where named order by happened_at desc limit 25) x)
) where (select public.portfolio_editor()) and days in (1,7,30)
$$;
revoke execute on function public.portfolio_traffic(int) from public,anon;
grant execute on function public.portfolio_traffic(int) to authenticated;
create extension if not exists pg_cron;
select cron.schedule('purge-portfolio-events','17 * * * *',$purge$delete from public.portfolio_events where happened_at <= now() - interval '30 days'$purge$);
