-- Friend rooms: same-code pairing (share link / type code). No client FEN writes.

alter table public.battle_match_queue
  add column if not exists room_code text;

create index if not exists battle_queue_room_idx
  on public.battle_match_queue (room_code)
  where room_code is not null;

-- Ranked queue should ignore private rooms
create or replace function public.battle_find_match(
  p_player_id text,
  p_secret text,
  p_name text,
  p_rating integer
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  existing public.battle_matches%rowtype;
  opp public.battle_match_queue%rowtype;
  mid uuid;
  w_id text;
  b_id text;
  w_name text;
  b_name text;
  w_rating integer;
  b_rating integer;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('state', 'error', 'error', 'unauthorized');
  end if;

  delete from public.battle_match_queue
  where joined_at < now() - interval '90 seconds';

  select * into existing
  from public.battle_matches
  where status = 'active'
    and (white_id = p_player_id or black_id = p_player_id)
  order by created_at desc
  limit 1;

  if found then
    return json_build_object('state', 'matched', 'match', row_to_json(existing));
  end if;

  select * into opp
  from public.battle_match_queue
  where player_id <> p_player_id
    and room_code is null
  order by joined_at asc
  for update skip locked
  limit 1;

  if found then
    delete from public.battle_match_queue where player_id = opp.player_id;
    delete from public.battle_match_queue where player_id = p_player_id;

    w_id := opp.player_id;
    w_name := opp.display_name;
    w_rating := opp.rating;
    b_id := p_player_id;
    b_name := left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24);
    b_rating := least(greatest(coalesce(p_rating, 1000), 100), 3000);

    insert into public.battle_matches (
      white_id, black_id, white_name, black_name, white_rating, black_rating
    ) values (
      w_id, b_id, w_name, b_name, w_rating, b_rating
    )
    returning id into mid;

    select * into existing from public.battle_matches where id = mid;
    return json_build_object('state', 'matched', 'match', row_to_json(existing));
  end if;

  insert into public.battle_match_queue (player_id, display_name, rating, joined_at, room_code)
  values (
    p_player_id,
    left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24),
    least(greatest(coalesce(p_rating, 1000), 100), 3000),
    now(),
    null
  )
  on conflict (player_id) do update
    set display_name = excluded.display_name,
        rating = excluded.rating,
        joined_at = public.battle_match_queue.joined_at,
        room_code = null;

  return json_build_object('state', 'queued');
end;
$$;

create or replace function public.battle_join_room(
  p_player_id text,
  p_secret text,
  p_name text,
  p_rating integer,
  p_room_code text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  existing public.battle_matches%rowtype;
  opp public.battle_match_queue%rowtype;
  mid uuid;
  code text;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('state', 'error', 'error', 'unauthorized');
  end if;

  code := upper(regexp_replace(coalesce(p_room_code, ''), '[^A-Za-z0-9]', '', 'g'));
  code := left(code, 6);
  if length(code) < 4 then
    return json_build_object('state', 'error', 'error', 'bad_room');
  end if;

  delete from public.battle_match_queue
  where joined_at < now() - interval '10 minutes';

  select * into existing
  from public.battle_matches
  where status = 'active'
    and (white_id = p_player_id or black_id = p_player_id)
  order by created_at desc
  limit 1;

  if found then
    return json_build_object('state', 'matched', 'match', row_to_json(existing));
  end if;

  select * into opp
  from public.battle_match_queue
  where player_id <> p_player_id
    and room_code = code
  order by joined_at asc
  for update skip locked
  limit 1;

  if found then
    delete from public.battle_match_queue where player_id = opp.player_id;
    delete from public.battle_match_queue where player_id = p_player_id;

    insert into public.battle_matches (
      white_id, black_id, white_name, black_name, white_rating, black_rating
    ) values (
      opp.player_id,
      p_player_id,
      opp.display_name,
      left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24),
      opp.rating,
      least(greatest(coalesce(p_rating, 1000), 100), 3000)
    )
    returning id into mid;

    select * into existing from public.battle_matches where id = mid;
    return json_build_object('state', 'matched', 'match', row_to_json(existing));
  end if;

  insert into public.battle_match_queue (player_id, display_name, rating, joined_at, room_code)
  values (
    p_player_id,
    left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24),
    least(greatest(coalesce(p_rating, 1000), 100), 3000),
    now(),
    code
  )
  on conflict (player_id) do update
    set display_name = excluded.display_name,
        rating = excluded.rating,
        joined_at = public.battle_match_queue.joined_at,
        room_code = excluded.room_code;

  return json_build_object('state', 'queued', 'roomCode', code);
end;
$$;

revoke all on function public.battle_join_room(text, text, text, integer, text) from public;
grant execute on function public.battle_join_room(text, text, text, integer, text) to anon, authenticated;
