-- Battleboard ranked matchmaking (apply on FunKorean/AhaPop Supabase or a new project)
-- SQL Editor에 붙여넣거나: supabase db push

create extension if not exists "pgcrypto";

create table if not exists public.battle_match_queue (
  player_id text primary key,
  display_name text not null,
  rating integer not null default 1000,
  joined_at timestamptz not null default now()
);

create table if not exists public.battle_matches (
  id uuid primary key default gen_random_uuid(),
  white_id text not null,
  black_id text not null,
  white_name text not null,
  black_name text not null,
  white_rating integer not null default 1000,
  black_rating integer not null default 1000,
  fen text not null default 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  status text not null default 'active'
    check (status in ('active', 'white_win', 'black_win', 'draw', 'aborted')),
  last_from text,
  last_to text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists battle_matches_white_idx on public.battle_matches (white_id);
create index if not exists battle_matches_black_idx on public.battle_matches (black_id);
create index if not exists battle_matches_updated_idx on public.battle_matches (updated_at desc);

alter table public.battle_match_queue enable row level security;
alter table public.battle_matches enable row level security;

drop policy if exists battle_queue_anon_all on public.battle_match_queue;
create policy battle_queue_anon_all on public.battle_match_queue
  for all to anon, authenticated
  using (true) with check (true);

drop policy if exists battle_matches_anon_all on public.battle_matches;
create policy battle_matches_anon_all on public.battle_matches
  for all to anon, authenticated
  using (true) with check (true);

-- Atomic queue + pair (optimistic lock via FOR UPDATE SKIP LOCKED)
create or replace function public.battle_find_match(
  p_player_id text,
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
  if p_player_id is null or length(trim(p_player_id)) < 3 then
    return json_build_object('state', 'error', 'error', 'bad_player');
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
  order by joined_at asc
  for update skip locked
  limit 1;

  if found then
    delete from public.battle_match_queue where player_id = opp.player_id;
    delete from public.battle_match_queue where player_id = p_player_id;

    -- First queued player is white
    w_id := opp.player_id;
    w_name := opp.display_name;
    w_rating := opp.rating;
    b_id := p_player_id;
    b_name := left(coalesce(nullif(trim(p_name), ''), '도전자'), 24);
    b_rating := coalesce(p_rating, 1000);

    insert into public.battle_matches (
      white_id, black_id, white_name, black_name, white_rating, black_rating
    ) values (
      w_id, b_id, w_name, b_name, w_rating, b_rating
    )
    returning id into mid;

    select * into existing from public.battle_matches where id = mid;
    return json_build_object('state', 'matched', 'match', row_to_json(existing));
  end if;

  insert into public.battle_match_queue (player_id, display_name, rating, joined_at)
  values (
    p_player_id,
    left(coalesce(nullif(trim(p_name), ''), '도전자'), 24),
    coalesce(p_rating, 1000),
    now()
  )
  on conflict (player_id) do update
    set display_name = excluded.display_name,
        rating = excluded.rating,
        joined_at = public.battle_match_queue.joined_at;

  return json_build_object('state', 'queued');
end;
$$;

revoke all on function public.battle_find_match(text, text, integer) from public;
grant execute on function public.battle_find_match(text, text, integer) to anon, authenticated;

create or replace function public.battle_leave_queue(p_player_id text)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.battle_match_queue where player_id = p_player_id;
  return json_build_object('ok', true);
end;
$$;

grant execute on function public.battle_leave_queue(text) to anon, authenticated;

create or replace function public.battle_push_move(
  p_match_id uuid,
  p_player_id text,
  p_from text,
  p_to text,
  p_fen text,
  p_status text default null
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.battle_matches%rowtype;
begin
  select * into m from public.battle_matches where id = p_match_id for update;
  if not found then
    return json_build_object('error', 'not_found');
  end if;
  if m.status <> 'active' then
    return json_build_object('error', 'not_active', 'match', row_to_json(m));
  end if;
  if m.white_id <> p_player_id and m.black_id <> p_player_id then
    return json_build_object('error', 'forbidden');
  end if;

  update public.battle_matches
  set fen = p_fen,
      last_from = p_from,
      last_to = p_to,
      status = coalesce(nullif(p_status, ''), status),
      updated_at = now()
  where id = p_match_id
  returning * into m;

  return json_build_object('match', row_to_json(m));
end;
$$;

grant execute on function public.battle_push_move(uuid, text, text, text, text, text) to anon, authenticated;

-- Realtime (Dashboard → Database → Publications → supabase_realtime 에 테이블 추가 가능)
-- 또는:
-- alter publication supabase_realtime add table public.battle_matches;
