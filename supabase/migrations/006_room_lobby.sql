-- Public lobby of open friend rooms (waiting hosts in battle_match_queue)

create or replace function public.battle_list_rooms(p_limit integer default 24)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  lim integer := least(greatest(coalesce(p_limit, 24), 1), 40);
  payload json;
begin
  -- Drop stale waits so the lobby stays fresh
  delete from public.battle_match_queue
  where joined_at < now() - interval '10 minutes';

  select coalesce(json_agg(row_to_json(t)), '[]'::json)
  into payload
  from (
    select
      q.room_code as room_code,
      q.display_name as host_name,
      q.rating as host_rating,
      q.joined_at as joined_at
    from public.battle_match_queue q
    where q.room_code is not null
      and char_length(q.room_code) >= 4
    order by q.joined_at desc
    limit lim
  ) t;

  return json_build_object('ok', true, 'rooms', payload);
end;
$$;

revoke all on function public.battle_list_rooms(integer) from public;
grant execute on function public.battle_list_rooms(integer) to anon, authenticated;
