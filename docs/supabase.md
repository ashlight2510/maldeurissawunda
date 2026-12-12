# 말들이싸운다 × Supabase

Currently linked to the shared **ahapop** project (`wvxkamahwyfsyigrpkiv`, Tokyo).  
`battle_*` tables/RPCs are isolated from AhaPop/FunKorean schema.

Match tables are not exposed to the anon key; the client only calls RPCs / the move Edge Function with a device-bound player secret.

**Applied on remote (2026-12-12):** migrations `001`–`003` + Edge Function `battle-push-move`.

## 1. Secrets

| Name | Source |
|------|--------|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Same screen → `anon` `public` |

Set them in the chat secure form, [Apps → App Secrets](https://cursor.com/dashboard/apps/security/secrets), or local `.env`.

## 2. SQL

Run `supabase/migrations/001_battleboard_match.sql` in the Supabase SQL Editor.

That script turns on RLS, revokes table grants from API roles, and exposes only queue/match read RPCs (no client FEN writes).

## 3. Move Edge Function

Ranked moves go through `supabase/functions/battle-push-move`, which applies `from`/`to` with **chess.js** and updates the row via the service role.

```bash
supabase functions deploy battle-push-move
```

`supabase/config.toml` sets `verify_jwt = false` for that function; auth is the device secret hash in `battle_player_secrets`.

## 4. Friend rooms

Also run `supabase/migrations/002_friend_rooms.sql` for private room codes (`battle_join_room`). Share links use `?room=ABCD`.

## 5. Chat + profiles

Run `supabase/migrations/003_chat_and_profiles.sql`.

- Online matches poll `battle_list_chat` / send via `battle_send_chat` (real opponent trash talk).
- Local AI / ghost matches still use on-device banter replies.
- `battle_sync_profile` stores display name, rating, and games for matchmaking continuity.

## 6. Google login

Google provider is already enabled on the shared ahapop Auth project. Migration `004_auth_jwt_player.sql` lets signed-in users authorize RPCs / move pushes as `auth.uid()` (device secret still works for guests).

In Supabase → Authentication → URL configuration, allow:

- `https://chess.funnyfunny.cloud/`
- `http://chess.funnyfunny.cloud/` (until HTTPS cert is ready)
- local Vite origin if you test on localhost

Site URL can stay the FunKorean / AhaPop apex; add chess as an additional Redirect URL.

## 7. Behavior

With secrets + SQL + the Edge Function, ranked matchmaking, move sync, and in-match chat use Supabase. Friend rooms need migration `002`; chat/profiles need `003`; Google login needs `004`. Without them, the app falls back to local `/api/match` (dev) or a ghost opponent.

See also [release-checklist.md](./release-checklist.md).
