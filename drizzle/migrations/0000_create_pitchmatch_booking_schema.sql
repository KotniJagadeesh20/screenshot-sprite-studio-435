create extension if not exists pgcrypto;

create table public.grounds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null,
  slug text not null unique,
  area text not null,
  address text not null,
  price_per_slot integer not null check (price_per_slot > 0),
  description text not null default '',
  photo_urls text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.grounds to anon;
grant select, insert, update, delete on public.grounds to authenticated;
grant all on public.grounds to service_role;
alter table public.grounds enable row level security;
create policy "Anyone can read active grounds" on public.grounds for select to anon using (is_active);
create policy "Anyone can read active grounds and owners can read their own" on public.grounds for select to authenticated using (is_active or owner_id = (select auth.uid()));
create policy "Owners can create their own grounds" on public.grounds for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "Owners can update their own grounds" on public.grounds for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can delete their own grounds" on public.grounds for delete to authenticated using (owner_id = (select auth.uid()));
create index grounds_owner_id_idx on public.grounds(owner_id);
create index grounds_area_idx on public.grounds(area);

create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  ground_id uuid not null references public.grounds(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now(),
  check (start_time < end_time),
  unique (ground_id, weekday, start_time)
);
grant select on public.availability_rules to anon;
grant select, insert, update, delete on public.availability_rules to authenticated;
grant all on public.availability_rules to service_role;
alter table public.availability_rules enable row level security;
create policy "Anyone can read availability for active grounds" on public.availability_rules for select to anon using (exists (select 1 from public.grounds g where g.id = ground_id and g.is_active));
create policy "Anyone can read public availability and owners can read their own" on public.availability_rules for select to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and (g.is_active or g.owner_id = (select auth.uid()))));
create policy "Owners can create availability for their grounds" on public.availability_rules for insert to authenticated with check (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create policy "Owners can update availability for their grounds" on public.availability_rules for update to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid()))) with check (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create policy "Owners can delete availability for their grounds" on public.availability_rules for delete to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create index availability_rules_ground_id_idx on public.availability_rules(ground_id);

create table public.blocked_dates (
  id uuid primary key default gen_random_uuid(),
  ground_id uuid not null references public.grounds(id) on delete cascade,
  date date not null,
  created_at timestamptz not null default now(),
  unique (ground_id, date)
);
grant select on public.blocked_dates to anon;
grant select, insert, update, delete on public.blocked_dates to authenticated;
grant all on public.blocked_dates to service_role;
alter table public.blocked_dates enable row level security;
create policy "Anyone can read blocked dates for active grounds" on public.blocked_dates for select to anon using (exists (select 1 from public.grounds g where g.id = ground_id and g.is_active));
create policy "Anyone can read public blocked dates and owners can read their own" on public.blocked_dates for select to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and (g.is_active or g.owner_id = (select auth.uid()))));
create policy "Owners can create blocked dates for their grounds" on public.blocked_dates for insert to authenticated with check (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create policy "Owners can update blocked dates for their grounds" on public.blocked_dates for update to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid()))) with check (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create policy "Owners can delete blocked dates for their grounds" on public.blocked_dates for delete to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create index blocked_dates_ground_date_idx on public.blocked_dates(ground_id, date);

create table public.slots (
  id uuid primary key default gen_random_uuid(),
  ground_id uuid not null references public.grounds(id) on delete cascade,
  date date not null,
  start_time time not null,
  end_time time not null,
  status text not null check (status in ('opponent_present', 'full')),
  created_at timestamptz not null default now(),
  unique (ground_id, date, start_time)
);
grant select on public.slots to anon;
grant select, insert, update, delete on public.slots to authenticated;
grant all on public.slots to service_role;
alter table public.slots enable row level security;
create policy "Anyone can read slots for active grounds" on public.slots for select to anon using (exists (select 1 from public.grounds g where g.id = ground_id and g.is_active));
create policy "Anyone can read public slots and owners can read their own" on public.slots for select to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and (g.is_active or g.owner_id = (select auth.uid()))));
create policy "Signed in users can start a slot on an active ground" on public.slots for insert to authenticated with check (exists (select 1 from public.grounds g where g.id = ground_id and g.is_active));
create policy "Owners can update slots for their grounds" on public.slots for update to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid()))) with check (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create policy "Owners can delete slots for their grounds" on public.slots for delete to authenticated using (exists (select 1 from public.grounds g where g.id = ground_id and g.owner_id = (select auth.uid())));
create index slots_ground_date_idx on public.slots(ground_id, date);

create table public.slot_teams (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references public.slots(id) on delete cascade,
  team_name text not null,
  phone text not null,
  players_count integer not null check (players_count between 1 and 30),
  role text not null check (role in ('host', 'opponent')),
  status text not null default 'confirmed' check (status in ('pending', 'confirmed', 'declined')),
  open_to_opponents boolean not null default false,
  booking_token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
grant select on public.slot_teams to anon;
grant insert on public.slot_teams to anon;
grant select, insert, update on public.slot_teams to authenticated;
grant all on public.slot_teams to service_role;
alter table public.slot_teams enable row level security;
create policy "Anyone can read booking teams on active grounds" on public.slot_teams for select to anon using (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and g.is_active));
create policy "Anyone can read public bookings and owners can read their own" on public.slot_teams for select to authenticated using (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and (g.is_active or g.owner_id = (select auth.uid()))));
create policy "Anyone can create a booking on an active ground" on public.slot_teams for insert to anon, authenticated with check (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and g.is_active));
create policy "Owners can update booking status on their grounds" on public.slot_teams for update to authenticated using (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and g.owner_id = (select auth.uid()))) with check (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and g.owner_id = (select auth.uid())));
create index slot_teams_slot_id_idx on public.slot_teams(slot_id);

create or replace function public.respond_to_opponent(p_booking_token uuid, p_decision text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  target_slot_id uuid;
  target_slot_status text;
begin
  if p_decision not in ('confirmed', 'declined') then
    raise exception 'Decision must be confirmed or declined';
  end if;

  select st.slot_id into target_slot_id
  from public.slot_teams st
  where st.booking_token = p_booking_token
    and st.role = 'host'
    and st.open_to_opponents = true;

  if target_slot_id is null then
    return false;
  end if;

  select s.status into target_slot_status
  from public.slots s
  where s.id = target_slot_id
  for update;

  if target_slot_status is distinct from 'opponent_present' then
    return false;
  end if;

  if not exists (
    select 1 from public.slot_teams st
    where st.slot_id = target_slot_id
      and st.role = 'opponent'
      and st.status = 'pending'
  ) then
    return false;
  end if;

  update public.slot_teams
  set status = p_decision
  where slot_id = target_slot_id
    and role = 'opponent'
    and status = 'pending';

  if p_decision = 'confirmed' then
    update public.slots set status = 'full' where id = target_slot_id;
  end if;

  return true;
end;
$$;
revoke execute on function public.respond_to_opponent(uuid, text) from public;
grant execute on function public.respond_to_opponent(uuid, text) to anon, authenticated, service_role;
