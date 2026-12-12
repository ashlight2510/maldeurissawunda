-- Match chat + lightweight profiles (RPC-only; no direct table access)

create table if not exists public.battle_profiles (
  player_id text primary key,
  display_name text not null default 'Challenger',
  rating integer not null default 1000
    check (rating >= 100 and rating <= 3000),
  games integer not null default 0
    check (games >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.battle_chat_messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.battle_matches (id) on delete cascade,
  player_id text not null,
  body text not null,
  created_at timestamptz not null default now(),
  constraint battle_chat_body_len check (char_length(body) between 1 and 140)
);

create index if not exists battle_chat_match_created_idx
  on public.battle_chat_messages (match_id, created_at);

alter table public.battle_profiles enable row level security;
alter table public.battle_chat_messages enable row level security;

revoke all on table public.battle_profiles from public, anon, authenticated;
revoke all on table public.battle_chat_messages from public, anon, authenticated;

create or replace function public.battle_sync_profile(
  p_player_id text,
  p_secret text,
  p_name text,
  p_rating integer,
  p_games integer
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  r integer;
  g integer;
  n text;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('ok', false, 'error', 'unauthorized');
  end if;

  n := left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24);
  r := least(greatest(coalesce(p_rating, 1000), 100), 3000);
  g := greatest(coalesce(p_games, 0), 0);

  insert into public.battle_profiles (player_id, display_name, rating, games, updated_at)
  values (p_player_id, n, r, g, now())
  on conflict (player_id) do update
    set display_name = excluded.display_name,
        rating = excluded.rating,
        games = excluded.games,
        updated_at = now();

  return json_build_object(
    'ok', true,
    'profile', (
      select row_to_json(p)
      from public.battle_profiles p
      where p.player_id = p_player_id
    )
  );
end;
$$;

revoke all on function public.battle_sync_profile(text, text, text, integer, integer) from public;
grant execute on function public.battle_sync_profile(text, text, text, integer, integer) to anon, authenticated;

create or replace function public.battle_get_profile(
  p_player_id text,
  p_secret text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  p public.battle_profiles%rowtype;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('error', 'unauthorized');
  end if;

  select * into p from public.battle_profiles where player_id = p_player_id;
  if not found then
    return json_build_object('state', 'empty');
  end if;
  return json_build_object('profile', row_to_json(p));
end;
$$;

revoke all on function public.battle_get_profile(text, text) from public;
grant execute on function public.battle_get_profile(text, text) to anon, authenticated;

create or replace function public.battle_send_chat(
  p_match_id uuid,
  p_player_id text,
  p_secret text,
  p_body text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.battle_matches%rowtype;
  cleaned text;
  msg public.battle_chat_messages%rowtype;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('error', 'unauthorized');
  end if;

  cleaned := left(trim(coalesce(p_body, '')), 140);
  if char_length(cleaned) < 1 then
    return json_build_object('error', 'empty');
  end if;

  select * into m from public.battle_matches where id = p_match_id;
  if not found then
    return json_build_object('error', 'not_found');
  end if;
  if m.white_id <> p_player_id and m.black_id <> p_player_id then
    return json_build_object('error', 'forbidden');
  end if;
  if m.status <> 'active' then
    return json_build_object('error', 'match_over');
  end if;

  insert into public.battle_chat_messages (match_id, player_id, body)
  values (p_match_id, p_player_id, cleaned)
  returning * into msg;

  return json_build_object('message', row_to_json(msg));
end;
$$;

revoke all on function public.battle_send_chat(uuid, text, text, text) from public;
grant execute on function public.battle_send_chat(uuid, text, text, text) to anon, authenticated;

create or replace function public.battle_list_chat(
  p_match_id uuid,
  p_player_id text,
  p_secret text,
  p_after timestamptz default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.battle_matches%rowtype;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('error', 'unauthorized');
  end if;

  select * into m from public.battle_matches where id = p_match_id;
  if not found then
    return json_build_object('error', 'not_found');
  end if;
  if m.white_id <> p_player_id and m.black_id <> p_player_id then
    return json_build_object('error', 'forbidden');
  end if;

  return json_build_object(
    'messages', coalesce((
      select json_agg(row_to_json(c) order by c.created_at asc)
      from (
        select id, match_id, player_id, body, created_at
        from public.battle_chat_messages
        where match_id = p_match_id
          and (p_after is null or created_at > p_after)
        order by created_at asc
        limit 80
      ) c
    ), '[]'::json)
  );
end;
$$;

revoke all on function public.battle_list_chat(uuid, text, text, timestamptz) from public;
grant execute on function public.battle_list_chat(uuid, text, text, timestamptz) to anon, authenticated;
