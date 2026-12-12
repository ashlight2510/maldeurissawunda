-- Public Arena Score leaderboard (RPC-only; no direct table access)

create or replace function public.battle_leaderboard(p_limit integer default 20)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  lim integer := least(greatest(coalesce(p_limit, 20), 1), 50);
  payload json;
begin
  select coalesce(json_agg(row_to_json(t)), '[]'::json)
  into payload
  from (
    select
      p.display_name as display_name,
      p.rating as rating,
      p.games as games,
      p.player_id as player_id
    from public.battle_profiles p
    where p.games > 0
    order by p.rating desc, p.games desc, p.updated_at desc
    limit lim
  ) t;

  return json_build_object('ok', true, 'rows', payload);
end;
$$;

revoke all on function public.battle_leaderboard(integer) from public;
grant execute on function public.battle_leaderboard(integer) to anon, authenticated;
