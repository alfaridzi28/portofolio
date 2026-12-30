-- Personal records are never part of a published portfolio document.
create table public.portfolio_applications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  company text not null check (length(trim(company)) between 1 and 200),
  position_name text not null check (length(trim(position_name)) between 1 and 200),
  stage text not null default 'Peluang' check (stage in
    ('Peluang','Perlu data','Siap kirim','Terkirim','Gagal kirim','Dihubungi','Tes','Wawancara','Penawaran','Ditolak','Diterima','Arsip')),
  applied_at timestamptz,
  follow_up date,
  profile jsonb not null default '{}' check (jsonb_typeof(profile) = 'object' and octet_length(profile::text) <= 48000),
  history jsonb not null default '[]',
  updated_at timestamptz not null default now(),
  check (stage <> 'Terkirim' or applied_at is not null)
);
create index portfolio_applications_owner_time on public.portfolio_applications(owner_id, updated_at desc);
alter table public.portfolio_applications enable row level security;
revoke all on public.portfolio_applications from public, anon, authenticated;
grant select, insert(company,position_name,stage,applied_at,follow_up,profile),
  update(company,position_name,stage,applied_at,follow_up,profile)
  on public.portfolio_applications to authenticated;
create policy owner_with_otp on public.portfolio_applications for all to authenticated
  using (owner_id = (select auth.uid()) and (select public.portfolio_editor()))
  with check (owner_id = (select auth.uid()) and (select public.portfolio_editor()));

create function portfolio_private.application_history() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  new.updated_at := clock_timestamp();
  if tg_op = 'INSERT' or old.stage is distinct from new.stage then
    new.history := new.history || jsonb_build_array(jsonb_build_object('stage',new.stage,'at',new.updated_at));
  end if;
  return new;
end $$;
revoke all on function portfolio_private.application_history() from public, anon, authenticated;
create trigger application_history before insert or update on public.portfolio_applications
for each row execute function portfolio_private.application_history();
