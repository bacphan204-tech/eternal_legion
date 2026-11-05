-- Eternal Legion economy update (V14.1).
-- Run in Supabase SQL Editor after deploying the matching web files.
-- PvP gold is verified server-side: this must match ENDLESS.rewardGold()
-- and the new 100-gold starting budget used by all fresh mode runs.

create or replace function public.el_pvp_budget(p_wave integer)
returns integer language plpgsql immutable set search_path = '' as $$
declare
  v_gold integer := 100;
  n integer;
  v_previous integer;
begin
  if p_wave is null or p_wave < 1 or p_wave > 10000 then
    raise exception 'Ải không hợp lệ';
  end if;
  for n in 1..p_wave-1 loop
    v_previous := round(round(40+8*n+3*power(n::numeric,1.17))*.70)::integer;
    v_gold := v_gold + round(v_previous * case when n <= 10 then 1.25 else 1.20 end)::integer;
  end loop;
  return v_gold;
end; $$;
