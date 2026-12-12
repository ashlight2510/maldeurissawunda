-- 말들이싸운다 ranked matchmaking
-- Apply in Supabase SQL Editor (or supabase db push).
-- Tables are RLS-locked; clients only call SECURITY DEFINER RPCs with a device secret.

create extension if not exists "pgcrypto";

create table if not exists public.battle_player_secrets (
  player_id text primary key,
  secret_hash text not null,
  created_at timestamptz not null default now()
);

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

alter table public.battle_player_secrets enable row level security;
alter table public.battle_match_queue enable row level security;
alter table public.battle_matches enable row level security;

-- Remove any open policies from earlier drafts
drop policy if exists battle_queue_anon_all on public.battle_match_queue;
drop policy if exists battle_matches_anon_all on public.battle_matches;
drop policy if exists battle_secrets_anon_all on public.battle_player_secrets;

revoke all on table public.battle_player_secrets from public, anon, authenticated;
revoke all on table public.battle_match_queue from public, anon, authenticated;
revoke all on table public.battle_matches from public, anon, authenticated;

create or replace function public.battle_hash_secret(p_player_id text, p_secret text)
returns text
language sql
immutable
as $$
  select encode(
    digest(convert_to(p_secret || ':' || p_player_id, 'utf8'), 'sha256'),
    'hex'
  );
$$;

revoke all on function public.battle_hash_secret(text, text) from public;
-- keep internal only (called by other definer functions)

create or replace function public.battle_verify_player(p_player_id text, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  stored text;
  expected text;
begin
  if p_player_id is null or length(trim(p_player_id)) < 8 then
    return false;
  end if;
  if p_secret is null or length(p_secret) < 16 then
    return false;
  end if;

  expected := public.battle_hash_secret(p_player_id, p_secret);

  select secret_hash into stored
  from public.battle_player_secrets
  where player_id = p_player_id;

  if not found then
    insert into public.battle_player_secrets (player_id, secret_hash)
    values (p_player_id, expected);
    return true;
  end if;

  return stored = expected;
end;
$$;

revoke all on function public.battle_verify_player(text, text) from public;

create or replace function public.battle_square_ok(p text)
returns boolean
language sql
immutable
as $$
  select p ~ '^[a-h][1-8]$';
$$;

create or replace function public.battle_fen_ok(p text)
returns boolean
language sql
immutable
as $$
  select
    p is not null
    and length(p) between 20 and 100
    and p ~ '^[rnbqkpRNBQKP1-8]+(/[rnbqkpRNBQKP1-8]+){7} [wb] [KQkq-]+ [a-h1-8-]+ \d+ \d+$';
$$;

-- Atomic queue + pair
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

  insert into public.battle_match_queue (player_id, display_name, rating, joined_at)
  values (
    p_player_id,
    left(coalesce(nullif(trim(p_name), ''), 'Challenger'), 24),
    least(greatest(coalesce(p_rating, 1000), 100), 3000),
    now()
  )
  on conflict (player_id) do update
    set display_name = excluded.display_name,
        rating = excluded.rating,
        joined_at = public.battle_match_queue.joined_at;

  return json_build_object('state', 'queued');
end;
$$;

revoke all on function public.battle_find_match(text, text, text, integer) from public;
grant execute on function public.battle_find_match(text, text, text, integer) to anon, authenticated;

-- Drop old 3-arg signature if present from earlier draft
drop function if exists public.battle_find_match(text, text, integer);

create or replace function public.battle_leave_queue(
  p_player_id text,
  p_secret text
)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('ok', false, 'error', 'unauthorized');
  end if;
  delete from public.battle_match_queue where player_id = p_player_id;
  return json_build_object('ok', true);
end;
$$;

revoke all on function public.battle_leave_queue(text, text) from public;
grant execute on function public.battle_leave_queue(text, text) to anon, authenticated;
drop function if exists public.battle_leave_queue(text);

create or replace function public.battle_get_active(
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
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('error', 'unauthorized');
  end if;

  select * into m
  from public.battle_matches
  where status = 'active'
    and (white_id = p_player_id or black_id = p_player_id)
  order by created_at desc
  limit 1;

  if not found then
    return json_build_object('state', 'idle');
  end if;

  return json_build_object('state', 'matched', 'match', row_to_json(m));
end;
$$;

revoke all on function public.battle_get_active(text, text) from public;
grant execute on function public.battle_get_active(text, text) to anon, authenticated;

create or replace function public.battle_get_match(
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

  return json_build_object('match', row_to_json(m));
end;
$$;

revoke all on function public.battle_get_match(uuid, text, text) from public;
grant execute on function public.battle_get_match(uuid, text, text) to anon, authenticated;

-- from/to + resulting fen; server checks turn ownership + fen shape (no open table writes)
create or replace function public.battle_push_move(
  p_match_id uuid,
  p_player_id text,
  p_secret text,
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
  side text;
  expected_side text;
  next_side text;
  new_status text;
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('error', 'unauthorized');
  end if;
  if not public.battle_square_ok(p_from) or not public.battle_square_ok(p_to) then
    return json_build_object('error', 'bad_square');
  end if;
  if p_from = p_to then
    return json_build_object('error', 'same_square');
  end if;
  if not public.battle_fen_ok(p_fen) then
    return json_build_object('error', 'bad_fen');
  end if;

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

  side := split_part(m.fen, ' ', 2);
  expected_side := case when m.white_id = p_player_id then 'w' else 'b' end;
  if side is distinct from expected_side then
    return json_build_object('error', 'not_your_turn', 'match', row_to_json(m));
  end if;

  if p_fen = m.fen then
    return json_build_object('error', 'fen_unchanged', 'match', row_to_json(m));
  end if;

  -- After a legal move, side to move must flip
  next_side := split_part(p_fen, ' ', 2);
  if next_side is not distinct from side then
    return json_build_object('error', 'side_not_flipped');
  end if;
  if next_side not in ('w', 'b') then
    return json_build_object('error', 'bad_fen_side');
  end if;

  new_status := 'active';
  if p_status is not null and p_status <> '' then
    if p_status not in ('active', 'white_win', 'black_win', 'draw', 'aborted') then
      return json_build_object('error', 'bad_status');
    end if;
    -- Players may only claim their own win, a draw, or abort — never the opponent's win for them
    if p_status = 'white_win' and expected_side <> 'w' then
      return json_build_object('error', 'status_forbidden');
    end if;
    if p_status = 'black_win' and expected_side <> 'b' then
      return json_build_object('error', 'status_forbidden');
    end if;
    new_status := p_status;
  end if;

  update public.battle_matches
  set fen = p_fen,
      last_from = p_from,
      last_to = p_to,
      status = new_status,
      updated_at = now()
  where id = p_match_id
  returning * into m;

  return json_build_object('match', row_to_json(m));
end;
$$;

revoke all on function public.battle_push_move(uuid, text, text, text, text, text, text) from public;
grant execute on function public.battle_push_move(uuid, text, text, text, text, text, text) to anon, authenticated;

-- Drop old signatures that trusted player_id without secret / accepted client FEN freely
drop function if exists public.battle_push_move(uuid, text, text, text, text, text);
drop function if exists public.battle_push_move(uuid, text, text, text, text);

create or replace function public.battle_abort_match(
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
begin
  if not public.battle_verify_player(p_player_id, p_secret) then
    return json_build_object('ok', false, 'error', 'unauthorized');
  end if;

  delete from public.battle_match_queue where player_id = p_player_id;

  select * into m
  from public.battle_matches
  where status = 'active'
    and (white_id = p_player_id or black_id = p_player_id)
  order by created_at desc
  limit 1
  for update;

  if found then
    update public.battle_matches
    set status = 'aborted', updated_at = now()
    where id = m.id;
  end if;

  return json_build_object('ok', true);
end;
$$;

revoke all on function public.battle_abort_match(text, text) from public;
grant execute on function public.battle_abort_match(text, text) to anon, authenticated;
