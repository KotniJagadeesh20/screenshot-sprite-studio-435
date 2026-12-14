alter table public.grounds add column whatsapp_phone text not null default '';

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Owners can read their own profile" on public.profiles for select to authenticated using (user_id = (select auth.uid()));
create policy "Owners can create their own profile" on public.profiles for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Owners can update their own profile" on public.profiles for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create or replace function public.create_owner_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, display_name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'phone'
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;
revoke execute on function public.create_owner_profile() from public, anon, authenticated;
create trigger on_auth_user_created_create_owner_profile
after insert on auth.users
for each row execute function public.create_owner_profile();

create or replace function public.book_ground_slot(
  p_ground_id uuid,
  p_date date,
  p_start_time time,
  p_end_time time,
  p_team_name text,
  p_phone text,
  p_players_count integer,
  p_open_to_opponents boolean
)
returns table (slot_id uuid, booking_token uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  new_slot_id uuid;
  new_booking_token uuid;
begin
  if p_team_name is null or length(trim(p_team_name)) < 2 or length(trim(p_team_name)) > 80 then
    raise exception 'Enter a team name between 2 and 80 characters';
  end if;
  if p_phone is null or length(regexp_replace(p_phone, '\\D', '', 'g')) < 10 or length(p_phone) > 24 then
    raise exception 'Enter a valid phone number';
  end if;
  if p_players_count is null or p_players_count < 1 or p_players_count > 30 then
    raise exception 'Player count must be between 1 and 30';
  end if;
  if p_date < current_date or p_date > current_date + 13 then
    raise exception 'Choose a date in the next 14 days';
  end if;
  if not exists (select 1 from public.grounds g where g.id = p_ground_id and g.is_active) then
    raise exception 'This ground is not taking bookings';
  end if;
  if exists (select 1 from public.blocked_dates b where b.ground_id = p_ground_id and b.date = p_date) then
    raise exception 'This ground is closed on that date';
  end if;
  if not exists (
    select 1 from public.availability_rules r
    where r.ground_id = p_ground_id
      and r.weekday = extract(dow from p_date)::smallint
      and r.start_time = p_start_time
      and r.end_time = p_end_time
  ) then
    raise exception 'That time is no longer available';
  end if;

  insert into public.slots (ground_id, date, start_time, end_time, status)
  values (p_ground_id, p_date, p_start_time, p_end_time, case when p_open_to_opponents then 'opponent_present' else 'full' end)
  returning id into new_slot_id;

  insert into public.slot_teams (slot_id, team_name, phone, players_count, role, status, open_to_opponents)
  values (new_slot_id, trim(p_team_name), trim(p_phone), p_players_count, 'host', 'confirmed', p_open_to_opponents)
  returning public.slot_teams.booking_token into new_booking_token;

  return query select new_slot_id, new_booking_token;
exception
  when unique_violation then
    raise exception 'This slot was just booked, please pick another' using errcode = 'P0001';
end;
$$;
revoke execute on function public.book_ground_slot(uuid, date, time, time, text, text, integer, boolean) from public;
grant execute on function public.book_ground_slot(uuid, date, time, time, text, text, integer, boolean) to anon, authenticated, service_role;

create unique index slot_teams_one_active_opponent_idx
on public.slot_teams(slot_id)
where role = 'opponent' and status in ('pending', 'confirmed');

create or replace function public.request_ground_opponent(
  p_slot_id uuid,
  p_team_name text,
  p_phone text,
  p_players_count integer
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_booking_token uuid;
begin
  if p_team_name is null or length(trim(p_team_name)) < 2 or length(trim(p_team_name)) > 80 then
    raise exception 'Enter a team name between 2 and 80 characters';
  end if;
  if p_phone is null or length(regexp_replace(p_phone, '\\D', '', 'g')) < 10 or length(p_phone) > 24 then
    raise exception 'Enter a valid phone number';
  end if;
  if p_players_count is null or p_players_count < 1 or p_players_count > 30 then
    raise exception 'Player count must be between 1 and 30';
  end if;
  if not exists (
    select 1 from public.slots s
    join public.grounds g on g.id = s.ground_id and g.is_active
    join public.slot_teams host on host.slot_id = s.id and host.role = 'host' and host.status = 'confirmed' and host.open_to_opponents
    where s.id = p_slot_id and s.status = 'opponent_present'
  ) then
    raise exception 'This match is no longer looking for an opponent';
  end if;

  insert into public.slot_teams (slot_id, team_name, phone, players_count, role, status, open_to_opponents)
  values (p_slot_id, trim(p_team_name), trim(p_phone), p_players_count, 'opponent', 'pending', false)
  returning public.slot_teams.booking_token into new_booking_token;

  return new_booking_token;
exception
  when unique_violation then
    raise exception 'Another team has already asked to join this match';
end;
$$;
revoke execute on function public.request_ground_opponent(uuid, text, text, integer) from public;
grant execute on function public.request_ground_opponent(uuid, text, text, integer) to anon, authenticated, service_role;

create or replace function public.list_open_matches(p_area text default null, p_date date default null)
returns table (
  slot_id uuid,
  ground_name text,
  area text,
  price_per_slot integer,
  date date,
  start_time time,
  end_time time,
  host_team_name text
)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, g.name, g.area, g.price_per_slot, s.date, s.start_time, s.end_time, host.team_name
  from public.slots s
  join public.grounds g on g.id = s.ground_id and g.is_active
  join public.slot_teams host on host.slot_id = s.id and host.role = 'host' and host.status = 'confirmed' and host.open_to_opponents
  where s.status = 'opponent_present'
    and s.date >= current_date
    and (p_area is null or g.area = p_area)
    and (p_date is null or s.date = p_date)
  order by s.date, s.start_time;
$$;
revoke execute on function public.list_open_matches(text, date) from public;
grant execute on function public.list_open_matches(text, date) to anon, authenticated, service_role;

create or replace function public.get_host_booking(p_booking_token uuid)
returns table (
  slot_id uuid,
  ground_name text,
  area text,
  address text,
  whatsapp_phone text,
  price_per_slot integer,
  booking_date date,
  start_time time,
  end_time time,
  slot_status text,
  host_team_name text,
  host_phone text,
  host_players_count integer,
  open_to_opponents boolean,
  opponent_team_name text,
  opponent_phone text,
  opponent_players_count integer,
  opponent_status text
)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, g.name, g.area, g.address, g.whatsapp_phone, g.price_per_slot, s.date, s.start_time, s.end_time, s.status,
    host.team_name, host.phone, host.players_count, host.open_to_opponents,
    opponent.team_name, opponent.phone, opponent.players_count, opponent.status
  from public.slot_teams host
  join public.slots s on s.id = host.slot_id
  join public.grounds g on g.id = s.ground_id and g.is_active
  left join public.slot_teams opponent on opponent.slot_id = s.id and opponent.role = 'opponent' and opponent.status in ('pending', 'confirmed')
  where host.booking_token = p_booking_token and host.role = 'host';
$$;
revoke execute on function public.get_host_booking(uuid) from public;
grant execute on function public.get_host_booking(uuid) to anon, authenticated, service_role;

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
    raise exception 'Choose accept or decline';
  end if;

  select st.slot_id into target_slot_id
  from public.slot_teams st
  where st.booking_token = p_booking_token
    and st.role = 'host'
    and st.open_to_opponents = true
  for update;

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
    where st.slot_id = target_slot_id and st.role = 'opponent' and st.status = 'pending'
  ) then
    return false;
  end if;

  update public.slot_teams
  set status = p_decision
  where slot_id = target_slot_id and role = 'opponent' and status = 'pending';

  if p_decision = 'confirmed' then
    update public.slots set status = 'full' where id = target_slot_id;
  end if;

  return true;
end;
$$;
revoke execute on function public.respond_to_opponent(uuid, text) from public;
grant execute on function public.respond_to_opponent(uuid, text) to anon, authenticated, service_role;

revoke select, insert on public.slot_teams from anon;
drop policy "Anyone can read booking teams on active grounds" on public.slot_teams;
drop policy "Anyone can create a booking on an active ground" on public.slot_teams;
create policy "Owners can read booking teams on their grounds" on public.slot_teams for select to authenticated using (exists (select 1 from public.slots s join public.grounds g on g.id = s.ground_id where s.id = slot_id and g.owner_id = (select auth.uid())));

create policy "Anyone can read linked active ground photos" on storage.objects for select to anon using (
  bucket_id = 'ground-photos'
  and exists (
    select 1 from public.grounds g
    where g.is_active and name = any(g.photo_urls)
  )
);
create policy "Owners can read their own ground photos" on storage.objects for select to authenticated using (
  bucket_id = 'ground-photos'
  and (
    name like ((select auth.uid())::text || '/%')
    or exists (
      select 1 from public.grounds g
      where (g.is_active or g.owner_id = (select auth.uid())) and name = any(g.photo_urls)
    )
  )
);
create policy "Owners can upload ground photos to their own folder" on storage.objects for insert to authenticated with check (
  bucket_id = 'ground-photos' and name like ((select auth.uid())::text || '/%')
);
create policy "Owners can update ground photos in their own folder" on storage.objects for update to authenticated using (
  bucket_id = 'ground-photos' and name like ((select auth.uid())::text || '/%')
) with check (
  bucket_id = 'ground-photos' and name like ((select auth.uid())::text || '/%')
);
create policy "Owners can delete ground photos in their own folder" on storage.objects for delete to authenticated using (
  bucket_id = 'ground-photos' and name like ((select auth.uid())::text || '/%')
);