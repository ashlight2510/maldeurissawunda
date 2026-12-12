# 말들이싸운다 × Supabase

Same pattern as FunKorean/AhaPop secrets, with RPC-only match access.

- Client: `@supabase/supabase-js` + `tryCreateClient()`
- Secrets: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Cursor App Secrets / `.env`)
- Match tables are **not** readable/writable by the anon key. The app calls `SECURITY DEFINER` RPCs and sends a device-bound player secret from local storage.

## 1. Secrets

Chat secure form or [Apps → App Secrets](https://cursor.com/dashboard/apps/security/secrets):

| Name | Source |
|------|--------|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Same screen → `anon` `public` |

Locally, put the same keys in root `.env` for Vite.

## 2. SQL

Run all of `supabase/migrations/001_battleboard_match.sql` in the Supabase **SQL Editor**.

That migration:

- enables RLS and **revokes** table grants from `anon` / `authenticated`
- registers each device via hashed `player_id` + secret
- exposes only `battle_find_match`, `battle_leave_queue`, `battle_get_active`, `battle_get_match`, `battle_push_move`, `battle_abort_match`

Realtime publication on `battle_matches` is optional; the client polls via RPC when Realtime cannot see locked tables.

## 3. Behavior

1. With secrets + SQL, ranked matchmaking uses Supabase.
2. Moves go through `battle_push_move` (turn check + FEN shape + win-claim rules).
3. Without secrets, the app falls back to local `/api/match` (dev) or a ghost opponent.
