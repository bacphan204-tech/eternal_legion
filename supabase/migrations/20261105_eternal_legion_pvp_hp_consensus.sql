-- Eternal Legion V13.9: PvP settles only after both devices report surviving main heroes.
-- Run ONCE after 20261104_eternal_legion_pvp.sql and the device-identity migration.
-- No client may declare a winner unilaterally. A disagreement causes an unranked replay.
-- IMPORTANT: Deploy matching V13.9 client files immediately after this migration.

alter table public.el_pvp_rooms drop constraint if exists el_pvp_rooms_status_check;
alter table public.el_pvp_rooms add constraint el_pvp_rooms_status_check
  check (status in ('waiting','playing','battle','result','conflict','finished','cancelled'));
alter table public.el_pvp_rooms
  add column if not exists owner_report jsonb,
  add column if not exists opponent_report jsonb,
  add column if not exists battle_started_at timestamptz;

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
  'owner_reported',v_room.owner_report is not null,
  'opponent_reported',v_room.opponent_report is not null,
  'battle_started_at',v_room.battle_started_at,
  -- The complete squads are visible ONLY after both teams are locked.
  'owner_team',case when v_room.status='battle' then v_room.owner_team else null end,
  'opponent_team',case when v_room.status='battle' then v_room.opponent_team else null end,
  'budget',public.el_pvp_budget(v_room.wave),
  'last_result',v_room.last_result,
  'updated_at',v_room.updated_at
 );
end; $$;

create or replace function public.el_pvp_submit(p_room uuid,p_team jsonb,p_spent integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype; v_power numeric;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'playing' then raise exception 'Phòng không ở lượt chuẩn bị.'; end if;
 if p_spent is null or p_spent<0 or p_spent>public.el_pvp_budget(v_room.wave) then raise exception 'Vàng đã tiêu không hợp lệ.'; end if;
 if (v_id=v_room.owner_id and v_room.owner_team is not null) or (v_id=v_room.opponent_id and v_room.opponent_team is not null) then raise exception 'Đội hình đã khóa cho lượt này.'; end if;
 -- Reuse existing catalog validation and gold budget; this power is NEVER a winner vote.
 v_power:=public.el_pvp_team_score(p_team,public.el_pvp_budget(v_room.wave));
 if v_id=v_room.owner_id then
  update public.el_pvp_rooms set owner_team=p_team,owner_power=v_power,owner_spent=p_spent,updated_at=now() where id=p_room;
 else
  update public.el_pvp_rooms set opponent_team=p_team,opponent_power=v_power,opponent_spent=p_spent,updated_at=now() where id=p_room;
 end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_team is not null and v_room.opponent_team is not null then
  update public.el_pvp_rooms set status='battle',battle_started_at=now(),
   owner_report=null,opponent_report=null,last_result=null,
   owner_next=false,opponent_next=false,updated_at=now() where id=p_room;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

create or replace function public.el_pvp_report(p_room uuid,p_self_alive integer,p_enemy_alive integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
 v_my_report jsonb; v_owner_report jsonb; v_opponent_report jsonb;
 v_owner_outcome text; v_opponent_outcome text; v_winner uuid; v_loser uuid;
 v_draw boolean; v_conflict boolean; v_finish boolean;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'battle' then raise exception 'Chưa đến lúc nộp kết quả giao tranh.'; end if;
 if p_self_alive is null or p_enemy_alive is null or p_self_alive not between 0 and 8 or p_enemy_alive not between 0 and 8 then
  raise exception 'Số tướng còn sống phải nằm trong khoảng 0–8.';
 end if;
 if p_self_alive>0 and p_enemy_alive>0 then raise exception 'Hai bên vẫn còn tướng: trận chưa kết thúc.'; end if;
 -- Only main heroes count; summons never keep a side alive.
 v_my_report:=case when v_id=v_room.owner_id then
   jsonb_build_object('owner_alive',p_self_alive,'opponent_alive',p_enemy_alive)
  else jsonb_build_object('owner_alive',p_enemy_alive,'opponent_alive',p_self_alive) end;
 if v_id=v_room.owner_id then
  if v_room.owner_report is not null and v_room.owner_report<>v_my_report then raise exception 'Chủ phòng đã nộp kết quả khác.'; end if;
  update public.el_pvp_rooms set owner_report=v_my_report,updated_at=now() where id=p_room;
 else
  if v_room.opponent_report is not null and v_room.opponent_report<>v_my_report then raise exception 'Người khách đã nộp kết quả khác.'; end if;
  update public.el_pvp_rooms set opponent_report=v_my_report,updated_at=now() where id=p_room;
 end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_report is not null and v_room.opponent_report is not null then
  v_owner_report:=v_room.owner_report;v_opponent_report:=v_room.opponent_report;
  v_owner_outcome:=case when (v_owner_report->>'owner_alive')::integer>0 then 'owner'
    when (v_owner_report->>'opponent_alive')::integer>0 then 'opponent' else 'draw' end;
  v_opponent_outcome:=case when (v_opponent_report->>'owner_alive')::integer>0 then 'owner'
    when (v_opponent_report->>'opponent_alive')::integer>0 then 'opponent' else 'draw' end;
  v_conflict:=v_owner_outcome<>v_opponent_outcome;
  v_draw:=not v_conflict and v_owner_outcome='draw';
  if not v_conflict and not v_draw then
   v_winner:=case when v_owner_outcome='owner' then v_room.owner_id else v_room.opponent_id end;
   v_loser:=case when v_owner_outcome='owner' then v_room.opponent_id else v_room.owner_id end;
  end if;
  update public.el_pvp_rooms set
   owner_hearts=case when v_loser=v_room.owner_id then greatest(0,v_room.owner_hearts-1) else v_room.owner_hearts end,
   opponent_hearts=case when v_loser=v_room.opponent_id then greatest(0,v_room.opponent_hearts-1) else v_room.opponent_hearts end,
   last_result=jsonb_build_object('wave',v_room.wave,'winner_id',v_winner,
      'draw',v_draw,'conflict',v_conflict,'owner_report',v_owner_report,
      'opponent_report',v_opponent_report),
   status=case when v_conflict then 'conflict'
    when v_loser=v_room.owner_id and v_room.owner_hearts<=1 then 'finished'
    when v_loser=v_room.opponent_id and v_room.opponent_hearts<=1 then 'finished'
    else 'result' end,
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
 if v_room.status not in ('result','conflict') then raise exception 'Chưa thể chuyển ải hoặc đấu lại.'; end if;
 if v_id=v_room.owner_id then update public.el_pvp_rooms set owner_next=true,updated_at=now() where id=p_room;
 else update public.el_pvp_rooms set opponent_next=true,updated_at=now() where id=p_room;end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_next and v_room.opponent_next then
  update public.el_pvp_rooms set status='playing',
   wave=case when v_room.status='conflict' then wave else wave+1 end,
   owner_team=null,opponent_team=null,owner_power=0,opponent_power=0,
   owner_report=null,opponent_report=null,battle_started_at=null,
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
 elsif v_room.status in ('playing','battle','result','conflict') then
  v_winner:=case when v_id=v_room.owner_id then v_room.opponent_id else v_room.owner_id end;
  update public.el_pvp_rooms set status='finished',
   owner_hearts=case when v_id=owner_id then 0 else owner_hearts end,
   opponent_hearts=case when v_id=opponent_id then 0 else opponent_hearts end,
   last_result=jsonb_build_object('wave',v_room.wave,'winner_id',v_winner,'forfeit',true),updated_at=now() where id=p_room;
  if v_winner is not null then perform public.el_pvp_record_result(v_winner,v_id); end if;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

revoke execute on function public.el_pvp_report(uuid,integer,integer) from public, anon;
grant execute on function public.el_pvp_report(uuid,integer,integer) to authenticated;
