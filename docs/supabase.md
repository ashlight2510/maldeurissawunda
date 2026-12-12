# 말들이싸운다 × Supabase

Same secret pattern as FunKorean/AhaPop. Match tables are not exposed to the anon key; the client only calls RPCs with a device-bound player secret.

## 1. Secrets

| Name | Source |
|------|--------|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Same screen → `anon` `public` |

Set them in the chat secure form, [Apps → App Secrets](https://cursor.com/dashboard/apps/security/secrets), or local `.env`.

## 2. SQL

Run `supabase/migrations/001_battleboard_match.sql` in the Supabase SQL Editor.

That script turns on RLS, revokes table grants from API roles, and exposes only:

- `battle_find_match`
- `battle_leave_queue`
- `battle_get_active`
- `battle_get_match`
- `battle_push_move`
- `battle_abort_match`

## 3. Behavior

With secrets + SQL, ranked matchmaking uses Supabase. Without them, the app falls back to local `/api/match` (dev) or a ghost opponent.
