-- Allow Google / Supabase Auth users to play as auth.uid() without the device secret.
-- Guests keep the existing secret-hash path.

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

  -- Signed-in user: JWT subject is the stable player id (Google etc.).
  if auth.uid() is not null and auth.uid()::text = p_player_id then
    return true;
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
