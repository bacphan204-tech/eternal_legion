-- Eternal Legion PvP production candidate. Run AFTER the HP-consensus migration.
-- Adds persistent loss-streak rewards and physically deletes abandoned rooms.
alter table public.el_pvp_rooms
 add column if not exists owner_loss_streak integer not null default 0,
 add column if not exists opponent_loss_streak integer not null default 0,
 add column if not exists owner_bonus_gold integer not null default 0,
 add column if not exists opponent_bonus_gold integer not null default 0;

create or replace function public.el_pvp_room_state(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_room public.el_pvp_rooms%rowtype; v_id uuid := auth.uid();
begin
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if not found then raise exception 'PVP_ROOM_CLOSED' using errcode='P0002'; end if;
 if v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then
  raise exception 'Không có quyền xem phòng này.';
 end if;
 return jsonb_build_object(
  'id',v_room.id,'code',v_room.code,'status',v_room.status,'wave',v_room.wave,
  'owner_id',v_room.owner_id,'opponent_id',v_room.opponent_id,
  'owner_name',(select display_name from public.el_profiles where user_id=v_room.owner_id),
  'opponent_name',(select display_name from public.el_profiles where user_id=v_room.opponent_id),
  'owner_hearts',v_room.owner_hearts,'opponent_hearts',v_room.opponent_hearts,
  'owner_loss_streak',v_room.owner_loss_streak,'opponent_loss_streak',v_room.opponent_loss_streak,
  'owner_bonus_gold',v_room.owner_bonus_gold,'opponent_bonus_gold',v_room.opponent_bonus_gold,
  'owner_ready',v_room.owner_team is not null,'opponent_ready',v_room.opponent_team is not null,
  'owner_next',v_room.owner_next,'opponent_next',v_room.opponent_next,
  'owner_reported',v_room.owner_report is not null,
  'opponent_reported',v_room.opponent_report is not null,
  'battle_started_at',v_room.battle_started_at,
  'owner_team',case when v_room.status='battle' then v_room.owner_team else null end,
  'opponent_team',case when v_room.status='battle' then v_room.opponent_team else null end,
  'budget',public.el_pvp_budget(v_room.wave),
  'owner_budget',public.el_pvp_budget(v_room.wave)+v_room.owner_bonus_gold,
  'opponent_budget',public.el_pvp_budget(v_room.wave)+v_room.opponent_bonus_gold,
  'last_result',v_room.last_result,'updated_at',v_room.updated_at
 );
end; $$;

create or replace function public.el_pvp_submit(p_room uuid,p_team jsonb,p_spent integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
 v_power numeric; v_budget integer;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'playing' then raise exception 'Phòng không ở lượt chuẩn bị.'; end if;
 v_budget:=public.el_pvp_budget(v_room.wave)+case when v_id=v_room.owner_id then v_room.owner_bonus_gold else v_room.opponent_bonus_gold end;
 if p_spent is null or p_spent<0 or p_spent>v_budget then raise exception 'Vàng đã tiêu không hợp lệ.'; end if;
 if (v_id=v_room.owner_id and v_room.owner_team is not null) or (v_id=v_room.opponent_id and v_room.opponent_team is not null) then raise exception 'Đội hình đã khóa cho lượt này.'; end if;
 v_power:=public.el_pvp_team_score(p_team,v_budget);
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
 v_report jsonb; v_a text; v_b text; v_winner uuid; v_loser uuid;
 v_draw boolean; v_conflict boolean;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status<>'battle' then raise exception 'Chưa đến lúc nộp kết quả.'; end if;
 if p_self_alive is null or p_enemy_alive is null or p_self_alive not between 0 and 8 or p_enemy_alive not between 0 and 8 then
  raise exception 'Số tướng còn sống không hợp lệ.';
 end if;
 if p_self_alive>0 and p_enemy_alive>0 then raise exception 'Hai bên vẫn còn tướng.'; end if;
 v_report:=case when v_id=v_room.owner_id then jsonb_build_object('owner_alive',p_self_alive,'opponent_alive',p_enemy_alive)
  else jsonb_build_object('owner_alive',p_enemy_alive,'opponent_alive',p_self_alive) end;
 if v_id=v_room.owner_id then
  if v_room.owner_report is not null and v_room.owner_report<>v_report then raise exception 'Kết quả đã ghi nhận khác trước đó.'; end if;
  update public.el_pvp_rooms set owner_report=v_report,updated_at=now() where id=p_room;
 else
  if v_room.opponent_report is not null and v_room.opponent_report<>v_report then raise exception 'Kết quả đã ghi nhận khác trước đó.'; end if;
  update public.el_pvp_rooms set opponent_report=v_report,updated_at=now() where id=p_room;
 end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_report is not null and v_room.opponent_report is not null then
  v_a:=case when (v_room.owner_report->>'owner_alive')::integer>0 then 'owner' when (v_room.owner_report->>'opponent_alive')::integer>0 then 'opponent' else 'draw' end;
  v_b:=case when (v_room.opponent_report->>'owner_alive')::integer>0 then 'owner' when (v_room.opponent_report->>'opponent_alive')::integer>0 then 'opponent' else 'draw' end;
  v_conflict:=v_a<>v_b;v_draw:=not v_conflict and v_a='draw';
  if not v_conflict and not v_draw then
   v_winner:=case when v_a='owner' then v_room.owner_id else v_room.opponent_id end;
   v_loser:=case when v_a='owner' then v_room.opponent_id else v_room.owner_id end;
  end if;
  update public.el_pvp_rooms set
   owner_hearts=case when v_loser=v_room.owner_id then greatest(0,v_room.owner_hearts-1) else v_room.owner_hearts end,
   opponent_hearts=case when v_loser=v_room.opponent_id then greatest(0,v_room.opponent_hearts-1) else v_room.opponent_hearts end,
   owner_loss_streak=case when v_conflict or v_draw then v_room.owner_loss_streak when v_winner=v_room.owner_id then 0 else least(10000,v_room.owner_loss_streak+1) end,
   opponent_loss_streak=case when v_conflict or v_draw then v_room.opponent_loss_streak when v_winner=v_room.opponent_id then 0 else least(10000,v_room.opponent_loss_streak+1) end,
   last_result=jsonb_build_object('wave',v_room.wave,'winner_id',v_winner,'draw',v_draw,'conflict',v_conflict,
    'owner_report',v_room.owner_report,'opponent_report',v_room.opponent_report),
   status=case when v_conflict then 'conflict'
    when v_loser=v_room.owner_id and v_room.owner_hearts<=1 then 'finished'
    when v_loser=v_room.opponent_id and v_room.opponent_hearts<=1 then 'finished'
    else 'result' end,updated_at=now() where id=p_room;
  if (select status from public.el_pvp_rooms where id=p_room)='finished' then
   perform public.el_pvp_record_result(v_winner,v_loser);
  end if;
 end if;
 return public.el_pvp_room_state(p_room);
end; $$;

create or replace function public.el_pvp_next(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
 v_award integer; v_bonus integer;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found or v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status not in ('result','conflict') then raise exception 'Chưa thể sang ải hoặc đấu lại.'; end if;
 if v_id=v_room.owner_id then update public.el_pvp_rooms set owner_next=true,updated_at=now() where id=p_room;
 else update public.el_pvp_rooms set opponent_next=true,updated_at=now() where id=p_room; end if;
 select * into v_room from public.el_pvp_rooms where id=p_room;
 if v_room.owner_next and v_room.opponent_next then
  if v_room.status='result' and v_room.wave<10000 then
   v_award:=public.el_pvp_budget(v_room.wave+1)-public.el_pvp_budget(v_room.wave);
   v_bonus:=round(v_award*.15)::integer;
   update public.el_pvp_rooms set
    owner_bonus_gold=owner_bonus_gold+case when v_room.owner_loss_streak>=3 then v_bonus else 0 end,
    opponent_bonus_gold=opponent_bonus_gold+case when v_room.opponent_loss_streak>=3 then v_bonus else 0 end
    where id=p_room;
  end if;
  update public.el_pvp_rooms set status='playing',
   wave=case when v_room.status='conflict' then wave else least(10000,wave+1) end,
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
 if not found then raise exception 'PVP_ROOM_CLOSED' using errcode='P0002'; end if;
 if v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then raise exception 'Không thuộc phòng PvP.'; end if;
 if v_room.status in ('playing','battle','result','conflict') and v_room.opponent_id is not null then
  v_winner:=case when v_id=v_room.owner_id then v_room.opponent_id else v_room.owner_id end;
  perform public.el_pvp_record_result(v_winner,v_id);
 end if;
 -- The room itself is deleted; its ranked result is retained separately.
 delete from public.el_pvp_rooms where id=p_room;
 return jsonb_build_object('id',p_room,'status','closed','winner_id',v_winner,'forfeit',v_winner is not null);
end; $$;

-- All functions remain member-checked. Never expose ranking helpers directly.
revoke execute on function public.el_pvp_room_state(uuid) from public,anon;
revoke execute on function public.el_pvp_submit(uuid,jsonb,integer) from public,anon;
revoke execute on function public.el_pvp_report(uuid,integer,integer) from public,anon;
revoke execute on function public.el_pvp_next(uuid) from public,anon;
revoke execute on function public.el_pvp_leave(uuid) from public,anon;
grant execute on function public.el_pvp_room_state(uuid) to authenticated;
grant execute on function public.el_pvp_submit(uuid,jsonb,integer) to authenticated;
grant execute on function public.el_pvp_report(uuid,integer,integer) to authenticated;
grant execute on function public.el_pvp_next(uuid) to authenticated;
grant execute on function public.el_pvp_leave(uuid) to authenticated;
