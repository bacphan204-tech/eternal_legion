-- Eternal Legion: run once AFTER all earlier PvP migrations.
-- Each authenticated anonymous player can permanently delete their own
-- game profile and ranked records. No other player's data can be selected.
-- An active PvP room must first be closed through el_pvp_leave.

create or replace function public.el_pvp_delete_profile()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare v_id uuid := auth.uid();
begin
 if v_id is null then
  raise exception 'Không có hồ sơ PvP hợp lệ.';
 end if;
 if exists (
  select 1 from public.el_pvp_rooms
   where owner_id = v_id or opponent_id = v_id
 ) then
  raise exception 'Hãy rời phòng PvP trước khi xóa hồ sơ.';
 end if;

 -- Rankings reference profiles ON DELETE CASCADE. Only the caller's
 -- profile and its rankings disappear; opponent results remain intact.
 delete from public.el_profiles where user_id = v_id;
 return true;
end;
$$;

revoke execute on function public.el_pvp_delete_profile() from public, anon;
grant execute on function public.el_pvp_delete_profile() to authenticated;
