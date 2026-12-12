-- Server-side Arena Score settle for finished ranked matches.
-- Prefer this over client-claimed rating writes when an online match ends.

create or replace function public.battle_settle_ranked(
  p_match_id uuid,
  p_player_id text,
  p_secret text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.battle_matches%rowtype;
  me public.battle_profiles%rowtype;
  opp public.battle_profiles%rowtype;
  my_color text;
  result text;
  score numeric;
  exp numeric;
  k numeric;
  next_rating integer;
  next_games integer;
  opp_id text;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('ok', false, 'error', 'unauthorized');
  end if;

  select * into m from public.battle_matches where id = p_match_id;
  if not found then
    return json_build_object('ok', false, 'error', 'no_match');
  end if;

  if m.status not in ('white_win', 'black_win', 'draw') then
    return json_build_object('ok', false, 'error', 'not_finished');
  end if;

  if m.white_id = p_player_id then
    my_color := 'w';
    opp_id := m.black_id;
  elsif m.black_id = p_player_id then
    my_color := 'b';
    opp_id := m.white_id;
  else
    return json_build_object('ok', false, 'error', 'not_player');
  end if;

  if m.status = 'draw' then
    result := 'draw';
    score := 0.5;
  elsif (m.status = 'white_win' and my_color = 'w')
     or (m.status = 'black_win' and my_color = 'b') then
    result := 'win';
    score := 1;
  else
    result := 'loss';
    score := 0;
  end if;

  select * into me from public.battle_profiles where player_id = p_player_id;
  if not found then
    insert into public.battle_profiles (player_id, display_name, rating, games, updated_at)
    values (
      p_player_id,
      case when my_color = 'w' then m.white_name else m.black_name end,
      case when my_color = 'w' then m.white_rating else m.black_rating end,
      0,
      now()
    )
    returning * into me;
  end if;

  select * into opp from public.battle_profiles where player_id = opp_id;

  exp := 1.0 / (
    1.0 + power(
      10.0,
      (
        (
          coalesce(
            opp.rating,
            case when my_color = 'w' then m.black_rating else m.white_rating end
          ) - me.rating
        ) / 400.0
      )
    )
  );

  if me.games < 20 then
    k := 40;
  elsif me.rating < 1400 then
    k := 32;
  elsif me.rating < 1800 then
    k := 24;
  else
    k := 16;
  end if;

  next_rating := greatest(100, round(me.rating + k * (score - exp))::integer);
  next_games := me.games + 1;

  update public.battle_profiles
  set rating = next_rating,
      games = next_games,
      updated_at = now()
  where player_id = p_player_id;

  return json_build_object(
    'ok', true,
    'result', result,
    'rating', next_rating,
    'games', next_games,
    'delta', next_rating - me.rating
  );
exception when others then
  return json_build_object('ok', false, 'error', sqlerrm);
end;
$$;

revoke all on function public.battle_settle_ranked(uuid, text, text) from public;
grant execute on function public.battle_settle_ranked(uuid, text, text) to anon, authenticated;
