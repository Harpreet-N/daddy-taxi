begin;
create table public.taxi_drivers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.taxi_drivers enable row level security;
revoke all on public.taxi_drivers from public, anon, authenticated;
grant select on public.taxi_drivers to authenticated;
create policy own_access on public.taxi_drivers for select to authenticated
  using (user_id = (select auth.uid()));

-- One car, one slot. A new announcement replaces the previous departure.
create table public.taxi_departure (
  slot smallint primary key default 1 check (slot = 1),
  id uuid not null default gen_random_uuid(),
  district smallint not null check (district between 1 and 23),
  departure timestamptz not null,
  seats smallint not null check (seats between 0 and 4)
);
alter table public.taxi_departure enable row level security;
revoke all on public.taxi_departure from public, anon, authenticated;
grant select on public.taxi_departure to anon, authenticated;
grant insert, update, delete on public.taxi_departure to authenticated;
create policy current_departure on public.taxi_departure for select to anon, authenticated
  using (departure >= now() - interval '20 minutes' and departure <= now() + interval '48 hours');
create policy manage_departure on public.taxi_departure for all to authenticated
  using (exists (select 1 from public.taxi_drivers))
  with check (exists (select 1 from public.taxi_drivers)
    and departure between now() - interval '20 minutes' and now() + interval '48 hours');
commit;
