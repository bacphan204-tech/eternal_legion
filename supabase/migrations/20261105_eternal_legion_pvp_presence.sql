-- Apply AFTER 20261105_eternal_legion_pvp_final.sql.
-- Disconnect recovery: an active room is closed after 30 seconds without
-- heartbeat from either member, including when a browser is closed. Merely
-- hiding a tab does not cancel its heartbeat. A forfeit needs one online side.
alter table public.el_pvp_rooms
 add column if not exists owner_seen_at timestamptz not null default now(),
 add column if not exists opponent_seen_at timestamptz not null default now();

-- Reject and physically clear a waiting room if its creator has vanished.
-- A joining guest must never be credited an easy win over an absent owner.
create or replace function public.el_pvp_join(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid := auth.uid(); v_room public.el_pvp_rooms%rowtype;
begin
 if v_id is null or not exists(select 1 from public.el_profiles where user_id=v_id) then
  raise exception 'Đặt tên chiến binh trước khi vào phòng.';
 end if;
 select * into v_room from public.el_pvp_rooms
  where code=upper(trim(coalesce(p_code,''))) for update;
 if not found then raise exception 'Không tìm thấy mã phòng.'; end if;
 if v_room.owner_id=v_id then raise exception 'Không thể tự đấu với tài khoản của mình.'; end if;
 if v_room.status<>'waiting' or v_room.opponent_id is not null then
  raise exception 'Phòng đã có đủ người.';
 end if;
 if v_room.owner_seen_at<now()-interval '30 seconds' then
  delete from public.el_pvp_rooms where id=v_room.id;
  return jsonb_build_object('id',v_room.id,'status','closed','close_reason','owner_disconnected');
 end if;
 update public.el_pvp_rooms set opponent_id=v_id,status='playing',
  owner_seen_at=now(),opponent_seen_at=now(),updated_at=now() where id=v_room.id;
 return public.el_pvp_room_state(v_room.id);
end; $$;

create or replace function public.el_pvp_room_state(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v_room public.el_pvp_rooms%rowtype;
 v_id uuid := auth.uid();
 v_owner_offline boolean;
 v_opponent_offline boolean;
 v_winner uuid;
 v_loser uuid;
begin
 select * into v_room from public.el_pvp_rooms where id=p_room for update;
 if not found then raise exception 'PVP_ROOM_CLOSED' using errcode='P0002'; end if;
 if v_id is null or (v_id is distinct from v_room.owner_id and v_id is distinct from v_room.opponent_id) then
  raise exception 'Không có quyền xem phòng này.';
 end if;

 if v_room.status in ('playing','battle','result','conflict') and v_room.opponent_id is not null then
  v_owner_offline:=v_room.owner_seen_at<now()-interval '30 seconds';
  v_opponent_offline:=v_room.opponent_seen_at<now()-interval '30 seconds';
  if v_owner_offline or v_opponent_offline then
   if v_owner_offline<>v_opponent_offline then
    v_winner:=case when v_owner_offline then v_room.opponent_id else v_room.owner_id end;
    v_loser:=case when v_owner_offline then v_room.owner_id else v_room.opponent_id end;
    perform public.el_pvp_record_result(v_winner,v_loser);
   end if;
   delete from public.el_pvp_rooms where id=p_room;
   -- Do not RAISE here: an exception would roll back the ranking and deletion.
   return jsonb_build_object('id',p_room,'status','closed','forfeit',v_winner is not null,
    'winner_id',v_winner,'close_reason','timeout');
  end if;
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

create or replace function public.el_pvp_heartbeat(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_state jsonb; v_id uuid := auth.uid();
begin
 -- Authorize and settle stale rooms before refreshing the current timestamp.
 v_state:=public.el_pvp_room_state(p_room);
 if v_state->>'status'='closed' then return v_state; end if;
 update public.el_pvp_rooms set
  owner_seen_at=case when owner_id=v_id then now() else owner_seen_at end,
  opponent_seen_at=case when opponent_id=v_id then now() else opponent_seen_at end
 where id=p_room;
 return jsonb_build_object('id',p_room,'status','ok');
end; $$;

revoke execute on function public.el_pvp_room_state(uuid) from public,anon;
revoke execute on function public.el_pvp_heartbeat(uuid) from public,anon;
revoke execute on function public.el_pvp_join(text) from public,anon;
grant execute on function public.el_pvp_room_state(uuid) to authenticated;
grant execute on function public.el_pvp_heartbeat(uuid) to authenticated;
grant execute on function public.el_pvp_join(text) to authenticated;
