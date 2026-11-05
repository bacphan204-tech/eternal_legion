-- Eternal Legion V13.8: run once in Supabase SQL Editor.
-- All room writes are transactional RPC calls. No service/secret key in browser.
-- IMPORTANT: The server validates the public hero/item catalog and aggregate
-- budgets; detailed purchase receipts and authoritative combat frames remain
-- future anti-cheat work. Treat the leaderboard as PvP beta.

create table if not exists public.el_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 20),
  created_at timestamptz not null default now()
);
create unique index if not exists el_profiles_display_name_unique on public.el_profiles (lower(display_name));
alter table public.el_profiles enable row level security;
drop policy if exists "el_public_names" on public.el_profiles;
create policy "el_public_names" on public.el_profiles for select to authenticated using (true);

create table if not exists public.el_pvp_rankings (
  user_id uuid primary key references public.el_profiles(user_id) on delete cascade,
  wins integer not null default 0 check (wins >= 0),
  losses integer not null default 0 check (losses >= 0),
  points integer not null default 1000,
  updated_at timestamptz not null default now()
);
alter table public.el_pvp_rankings enable row level security;
drop policy if exists "el_public_leaderboard" on public.el_pvp_rankings;
create policy "el_public_leaderboard" on public.el_pvp_rankings for select to authenticated using (true);

create table if not exists public.el_pvp_heroes (
  id text primary key,
  price integer not null,
  power integer not null
);
insert into public.el_pvp_heroes(id,price,power) values
 ('swordsman',5,100),('shieldwarden',7,115),('pikeman',7,105),('berserker',9,123),
 ('longbow-ranger',5,80),('crossbow-sentinel',7,100),('falcon-sniper',9,125),('bombardier',9,119),
 ('ember-adept',5,77),('frost-weaver',7,75),('storm-caller',9,99),('void-arcanist',11,125),
 ('dawn-cleric',7,58),('standard-bearer',7,88),('grove-warden',9,79),('chrono-sage',11,60),
 ('shadowblade',9,133),('pathfinder',7,90),('alchemist',9,86),('mechanist',11,79),
 ('bonecaller',9,70),('beastkeeper',7,81),('stone-golem',11,151),('swarm-binder',9,60),
 ('sun-lancer',7,135),('moon-duelist',9,127),('spirit-falconer',7,91),('tide-sorceress',9,93),
 ('flame-templar',11,123),('night-reaper',9,127)
on conflict (id) do update set price=excluded.price,power=excluded.power;
alter table public.el_pvp_heroes enable row level security;
drop policy if exists "el_heroes_public" on public.el_pvp_heroes;
create policy "el_heroes_public" on public.el_pvp_heroes for select to authenticated using (true);

create table if not exists public.el_pvp_items (id text primary key, tier integer not null,slot text not null);
insert into public.el_pvp_items(id,tier,slot)
select trim(part),1,'weapon' from unnest(string_to_array(
 'bronze-sword,iron-spear,hunting-bow,piercing-crossbow,ember-wand,glacier-staff,storm-scepter,void-dagger,warhammer,twin-blades,medic-cane,siege-cannon',',')) as part
union all select trim(part),1,'armor' from unnest(string_to_array(
 'leather-vest,iron-mail,plate-armor,guardian-shield,thorn-mail,frost-cloak,ember-robes,storm-mantle,assassin-cloak',',')) as part
union all select trim(part),1,'charm' from unnest(string_to_array(
 'ruby-ring,sapphire-ring,emerald-amulet,amber-talisman,feather-charm,hourglass,wolf-fang,raven-eye,sun-sigil',',')) as part
on conflict (id) do update set tier=excluded.tier,slot=excluded.slot;
insert into public.el_pvp_items(id,tier,slot)
select 'w'||t||'-'||lpad(n::text,2,'0'),t,'weapon' from (values(2,12),(3,8),(4,4),(5,2)) as x(t,c),generate_series(1,x.c) as n
union all select 'a'||t||'-'||lpad(n::text,2,'0'),t,'armor' from (values(2,9),(3,6),(4,3),(5,2)) as x(t,c),generate_series(1,x.c) as n
union all select 'c'||t||'-'||lpad(n::text,2,'0'),t,'charm' from (values(2,9),(3,6),(4,3),(5,1)) as x(t,c),generate_series(1,x.c) as n
on conflict (id) do update set tier=excluded.tier,slot=excluded.slot;
alter table public.el_pvp_items enable row level security;
drop policy if exists "el_items_public" on public.el_pvp_items;
create policy "el_items_public" on public.el_pvp_items for select to authenticated using (true);

create table if not exists public.el_pvp_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  owner_id uuid not null references public.el_profiles(user_id),
  opponent_id uuid references public.el_profiles(user_id),
  status text not null default 'waiting' check (status in ('waiting','playing','result','finished','cancelled')),
  wave integer not null default 1 check (wave between 1 and 10000),
  owner_hearts integer not null default 10 check (owner_hearts between 0 and 10),
  opponent_hearts integer not null default 10 check (opponent_hearts between 0 and 10),
  owner_team jsonb, opponent_team jsonb,
  owner_power numeric not null default 0, opponent_power numeric not null default 0,
  owner_spent integer not null default 0, opponent_spent integer not null default 0,
  owner_next boolean not null default false, opponent_next boolean not null default false,
  last_result jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists el_pvp_rooms_owner_idx on public.el_pvp_rooms(owner_id,updated_at desc);
create index if not exists el_pvp_rooms_opponent_idx on public.el_pvp_rooms(opponent_id,updated_at desc);
alter table public.el_pvp_rooms enable row level security;
-- No direct table policies: all room reads/writes go through member-checked RPCs.
revoke all on table public.el_pvp_rooms from anon, authenticated;

create or replace function public.el_pvp_set_name(p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_name text := trim(coalesce(p_name,'')); v_id uuid := auth.uid();
begin
 if v_id is null then raise exception 'Đăng nhập trước khi đặt tên.'; end if;
 if char_length(v_name) not between 2 and 20 then raise exception 'Tên phải dài 2–20 ký tự.'; end if;
 insert into public.el_profiles(user_id,display_name) values (v_id,v_name)
 on conflict (user_id) do update set display_name=excluded.display_name;
 insert into public.el_pvp_rankings(user_id) values(v_id) on conflict do nothing;
 return jsonb_build_object('user_id',v_id,'display_name',v_name);
exception when unique_violation then
 raise exception 'Tên chiến binh đã được dùng. Hãy chọn tên khác.';
end; $$;

create or replace function public.el_pvp_budget(p_wave integer)
returns integer language plpgsql immutable set search_path = '' as $$
declare v_gold integer := 30; n integer;
begin
 if p_wave is null or p_wave < 1 or p_wave > 10000 then raise exception 'Ải không hợp lệ'; end if;
 for n in 1..p_wave-1 loop
  v_gold := v_gold + round(round(40+8*n+3*power(n::numeric,1.17))*.70)::integer;
 end loop;
 return v_gold;
end; $$;

create or replace function public.el_pvp_room_state(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.el_pvp_rooms%rowtype; v_id uuid := auth.uid();
begin
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then
  raise exception 'Không có quyền xem phòng này.';
 end if;
 return jsonb_build_object(
  'id',v_room.id,'code',v_room.code,'status',v_room.status,'wave',v_room.wave,
  'owner_id',v_room.owner_id,'opponent_id',v_room.opponent_id,
  'owner_name',(select display_name from public.el_profiles where user_id=v_room.owner_id),
  'opponent_name',(select display_name from public.el_profiles where user_id=v_room.opponent_id),
  'owner_hearts',v_room.owner_hearts,'opponent_hearts',v_room.opponent_hearts,
  'owner_ready',v_room.owner_team is not null,'opponent_ready',v_room.opponent_team is not null,
  'owner_next',v_room.owner_next,'opponent_next',v_room.opponent_next,
  'budget',public.el_pvp_budget(v_room.wave),
  'last_result',v_room.last_result,
  'updated_at',v_room.updated_at
 );
end; $$;

create or replace function public.el_pvp_create()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room uuid; v_code text; i integer;
begin
 if v_id is null or not exists(select 1 from public.el_profiles where user_id=v_id) then
  raise exception 'Đặt tên chiến binh trước khi tạo phòng.';
 end if;
 for i in 1..7 loop
  v_code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  begin
   insert into public.el_pvp_rooms(code,owner_id) values(v_code,v_id) returning id into v_room;
   exit;
  exception when unique_violation then null;
  end;
 end loop;
 if v_room is null then raise exception 'Không tạo được mã phòng, thử lại.'; end if;
 return public.el_pvp_room_state(v_room);
end; $$;

create or replace function public.el_pvp_join(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
begin
 if v_id is null or not exists(select 1 from public.el_profiles where user_id=v_id) then
  raise exception 'Đặt tên chiến binh trước khi vào phòng.';
 end if;
 select * into v_room from public.el_pvp_rooms where code=upper(trim(coalesce(p_code,''))) for update;
 if not found then raise exception 'Không tìm thấy mã phòng.'; end if;
 if v_room.owner_id=v_id then raise exception 'Không thể tự đấu với tài khoản của mình.'; end if;
 if v_room.status<>'waiting' or v_room.opponent_id is not null then raise exception 'Phòng đã có đủ người.'; end if;
 update public.el_pvp_rooms set opponent_id=v_id,status='playing',updated_at=now() where id=v_room.id;
 return public.el_pvp_room_state(v_room.id);
end; $$;

-- Validate a combatant snapshot against the locked 30-hero / 95-item catalog.
-- No client-supplied HP/ATK/multiplier participates in ranked calculations.
create or replace function public.el_pvp_team_score(p_team jsonb, p_budget integer)
returns numeric language plpgsql security definer set search_path = '' as $$
declare e jsonb; it text; k text; v_price integer; v_power integer; v_stars integer;
 v_cost numeric := 0; v_score numeric := 0; v_positions text[] := array[]::text[];
 v_c integer; v_r integer; v_items jsonb; v_tier integer; v_slot text;
begin
 if jsonb_typeof(p_team)<>'array' or jsonb_array_length(p_team) not between 1 and 8 then
  raise exception 'Đội PvP phải có từ 1 đến 8 tướng.';
 end if;
 for e in select value from jsonb_array_elements(p_team) loop
  if jsonb_typeof(e)<>'object' then raise exception 'Dữ liệu tướng PvP không hợp lệ.'; end if;
  if (e->>'stars') !~ '^[0-5]$' or (e->>'c') !~ '^([0-7])$' or (e->>'r') !~ '^([0-9]|1[0-5])$' then
   raise exception 'Sao hoặc tọa độ tướng PvP không hợp lệ.';
  end if;
  v_stars := (e->>'stars')::integer;v_c := (e->>'c')::integer;v_r := (e->>'r')::integer;
  if (v_c::text||':'||v_r::text)=any(v_positions) then raise exception 'Hai tướng trùng vị trí.'; end if;
  v_positions := array_append(v_positions,v_c::text||':'||v_r::text);
  select price,power into v_price,v_power from public.el_pvp_heroes where id=e->>'type';
  if not found then raise exception 'Tướng không thuộc danh sách 30 tướng hợp lệ.'; end if;
  v_cost := v_cost + v_price*power(2::numeric,v_stars);
  v_score := v_score + v_power*power(1.48::numeric,v_stars);
  v_items := coalesce(e->'items','{}'::jsonb);
  if jsonb_typeof(v_items)<>'object' then raise exception 'Trang bị PvP không hợp lệ.'; end if;
  for k in select unnest(array['weapon','armor','charm']) loop
   it := v_items->>k;
   if it is null then continue; end if;
   select tier,slot into v_tier,v_slot from public.el_pvp_items where id=it;
   if not found then raise exception 'Trang bị không thuộc danh sách 95 món hợp lệ.'; end if;
   if v_slot<>k then raise exception 'Sai ô trang bị.'; end if;
   v_score := v_score+v_tier*9;
   v_cost := v_cost + v_tier*4;
  end loop;
 end loop;
 -- Two free starting soldiers have a combined catalog value up to 20 gold.
 -- That starter credit does not count against each player's spendable 30 gold.
 if v_cost > p_budget+20 then raise exception 'Đội hình vượt ngân sách hợp lệ của ải.'; end if;
 return round(v_score,2);
end; $$;

create or replace function public.el_pvp_record_result(p_winner uuid,p_loser uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
 insert into public.el_pvp_rankings(user_id,wins,points) values(p_winner,1,1025)
 on conflict(user_id) do update set wins=public.el_pvp_rankings.wins+1,points=public.el_pvp_rankings.points+25,updated_at=now();
 insert into public.el_pvp_rankings(user_id,losses,points) values(p_loser,1,980)
 on conflict(user_id) do update set losses=public.el_pvp_rankings.losses+1,points=greatest(0,public.el_pvp_rankings.points-20),updated_at=now();
end; $$;

create or replace function public.el_pvp_submit(p_room uuid,p_team jsonb,p_spent integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype; v_power numeric;
 v_owner_power numeric; v_opponent_power numeric; v_winner uuid; v_loser uuid;
 v_bias numeric;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'playing' then raise exception 'Phòng không ở lượt chuẩn bị.'; end if;
 if p_spent is null or p_spent < 0 or p_spent > public.el_pvp_budget(v_room.wave) then raise exception 'Vàng đã tiêu không hợp lệ.'; end if;
 if (v_id=v_room.owner_id and v_room.owner_team is not null) or (v_id=v_room.opponent_id and v_room.opponent_team is not null) then raise exception 'Đội hình đã khóa cho lượt này.'; end if;
 v_power := public.el_pvp_team_score(p_team,public.el_pvp_budget(v_room.wave));
 if v_id=v_room.owner_id then
  update public.el_pvp_rooms set owner_team=p_team,owner_power=v_power,owner_spent=p_spent,updated_at=now() where id=p_room;
 else
  update public.el_pvp_rooms set opponent_team=p_team,opponent_power=v_power,opponent_spent=p_spent,updated_at=now() where id=p_room;
 end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_team is not null and v_room.opponent_team is not null then
  -- Deterministic ±3% seed variation, calculated by SQL (not by either client).
  v_bias := (get_byte(decode(md5(v_room.id::text||':'||v_room.wave),'hex'),0)::numeric/255-.5)*.06;
  v_owner_power := v_room.owner_power*(1+v_bias);
  v_opponent_power := v_room.opponent_power*(1-v_bias);
  if v_owner_power>=v_opponent_power then
   v_winner:=v_room.owner_id;v_loser:=v_room.opponent_id;
   update public.el_pvp_rooms set opponent_hearts=greatest(0,opponent_hearts-1) where id=p_room;
  else
   v_winner:=v_room.opponent_id;v_loser:=v_room.owner_id;
   update public.el_pvp_rooms set owner_hearts=greatest(0,owner_hearts-1) where id=p_room;
  end if;
  update public.el_pvp_rooms set
   last_result=jsonb_build_object('wave',v_room.wave,'winner_id',v_winner,'owner_team',v_room.owner_team,'opponent_team',v_room.opponent_team,'owner_score',round(v_owner_power,1),'opponent_score',round(v_opponent_power,1)),
   status=case when (v_room.owner_hearts-(case when v_loser=v_room.owner_id then 1 else 0 end))<=0 or (v_room.opponent_hearts-(case when v_loser=v_room.opponent_id then 1 else 0 end))<=0 then 'finished' else 'result' end,
   updated_at=now() where id=p_room;
  if (select status from public.el_pvp_rooms where id=p_room)='finished' then
   perform public.el_pvp_record_result(v_winner,v_loser);
  end if;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

create or replace function public.el_pvp_next(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'result' then raise exception 'Chưa thể sang ải tiếp theo.'; end if;
 if v_id=v_room.owner_id then update public.el_pvp_rooms set owner_next=true where id=p_room;
 else update public.el_pvp_rooms set opponent_next=true where id=p_room;end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_next and v_room.opponent_next then
  update public.el_pvp_rooms set status='playing',wave=wave+1,
   owner_team=null,opponent_team=null,owner_power=0,opponent_power=0,
   owner_next=false,opponent_next=false,updated_at=now() where id=p_room;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

create or replace function public.el_pvp_leave(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype; v_winner uuid;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status='waiting' and v_room.owner_id=v_id then
  update public.el_pvp_rooms set status='cancelled',updated_at=now() where id=p_room;
 elsif v_room.status in ('playing','result') then
  v_winner:=case when v_id=v_room.owner_id then v_room.opponent_id else v_room.owner_id end;
  update public.el_pvp_rooms set status='finished',owner_hearts=case when v_id=owner_id then 0 else owner_hearts end,
   opponent_hearts=case when v_id=opponent_id then 0 else opponent_hearts end,
   last_result=jsonb_build_object('wave',v_room.wave,'winner_id',v_winner,'forfeit',true),updated_at=now() where id=p_room;
  if v_winner is not null then perform public.el_pvp_record_result(v_winner,v_id); end if;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

-- Restrict only functions introduced here. Never change unrelated project RPC grants.
revoke execute on function public.el_pvp_set_name(text) from public, anon;
revoke execute on function public.el_pvp_room_state(uuid) from public, anon;
revoke execute on function public.el_pvp_create() from public, anon;
revoke execute on function public.el_pvp_join(text) from public, anon;
revoke execute on function public.el_pvp_submit(uuid,jsonb,integer) from public, anon;
revoke execute on function public.el_pvp_next(uuid) from public, anon;
revoke execute on function public.el_pvp_leave(uuid) from public, anon;
revoke execute on function public.el_pvp_record_result(uuid,uuid) from public, anon;
revoke execute on function public.el_pvp_team_score(jsonb,integer) from public, anon;
revoke execute on function public.el_pvp_budget(integer) from public, anon;
grant execute on function public.el_pvp_set_name(text) to authenticated;
grant execute on function public.el_pvp_room_state(uuid) to authenticated;
grant execute on function public.el_pvp_create() to authenticated;
grant execute on function public.el_pvp_join(text) to authenticated;
grant execute on function public.el_pvp_submit(uuid,jsonb,integer) to authenticated;
grant execute on function public.el_pvp_next(uuid) to authenticated;
grant execute on function public.el_pvp_leave(uuid) to authenticated;
-- Internal helpers are intentionally never callable over the public API.
revoke execute on function public.el_pvp_record_result(uuid,uuid) from authenticated, anon, public;
revoke execute on function public.el_pvp_team_score(jsonb,integer) from authenticated, anon, public;
revoke execute on function public.el_pvp_budget(integer) from anon, public;
