-- Eternal Legion V13.8.1 hotfix - run AFTER the five V13.8 SQL parts.
-- Device-first identity: no email or password. Auth uses an invisible
-- Supabase anonymous user (a stable UUID while browser storage is retained).
-- Name is immutable for each UUID; two devices MAY have the same display name.
-- This prevents a local, already-locked offline name from being rejected when
-- another player elsewhere happens to choose the same text.

-- Supabase's 2026 table-exposure defaults require explicit grants.
grant select on table
 public.el_profiles,
 public.el_pvp_rankings,
 public.el_pvp_heroes,
 public.el_pvp_items
to authenticated;

-- The room state is private and is available only through checked RPC calls.
revoke all on table public.el_pvp_rooms from anon, authenticated;

-- UUID, not display_name, is the actual unique identity.
drop index if exists public.el_profiles_display_name_unique;

create or replace function public.el_pvp_set_name(p_name text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 v_name text := trim(coalesce(p_name,''));
 v_id uuid := auth.uid();
 v_saved_name text;
begin
 if v_id is null then raise exception 'Không có danh tính PvP hợp lệ trên thiết bị.'; end if;
 if char_length(v_name) not between 2 and 20 then raise exception 'Tên phải dài 2–20 ký tự.'; end if;

 insert into public.el_profiles(user_id,display_name) values (v_id,v_name)
 on conflict (user_id) do nothing;

 select display_name into v_saved_name from public.el_profiles where user_id=v_id;
 if v_saved_name is distinct from v_name then
  raise exception 'Tên chiến binh đã khóa, không thể thay đổi. Liên hệ nhà sản xuất để được hỗ trợ.';
 end if;

 insert into public.el_pvp_rankings(user_id) values(v_id) on conflict do nothing;
 return jsonb_build_object('user_id',v_id,'display_name',v_saved_name);
end; $$;

revoke execute on function public.el_pvp_set_name(text) from public, anon;
grant execute on function public.el_pvp_set_name(text) to authenticated;
