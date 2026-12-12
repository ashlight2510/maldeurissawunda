# 말들이싸운다 × Supabase

Dedicated project: **maldeurissawunda** (`aepbywgzftihtnnyybeh`, Tokyo).  
Separate Auth + DB from AhaPop / FunKorean (`ahapop`). Site URL is `https://chess.funnyfunny.cloud` so Google login returns to chess, not AhaPop.

Match tables are not exposed to the anon key; the client only calls RPCs / the move Edge Function with a device-bound player secret (or a signed-in JWT).

**Applied on remote:** migrations `001`–`007` + Edge Function `battle-push-move`.  
Includes Arena leaderboard (`battle_leaderboard`), room lobby (`battle_list_rooms`), and server Elo settle (`battle_settle_ranked`).

Dashboard: https://supabase.com/dashboard/project/aepbywgzftihtnnyybeh

## 1. Secrets

| Name | Source |
|------|--------|
| `SUPABASE_URL` | `https://aepbywgzftihtnnyybeh.supabase.co` |
| `SUPABASE_ANON_KEY` | Project Settings → API → `anon` `public` |

Browser builds also ship the same anon defaults in `src/lib/supabase/publicDefaults.ts`. Env / App Secrets still win when set.

## 2. SQL

Migrations live in `supabase/migrations/`:

1. `001_battleboard_match.sql` — ranked queue / matches / move RPC surface  
2. `002_friend_rooms.sql` — private room codes (`battle_join_room`)  
3. `003_chat_and_profiles.sql` — in-match chat + profile sync  
4. `004_auth_jwt_player.sql` — signed-in users authorize as `auth.uid()`  
5. `005_leaderboard.sql` — public Arena Score top list (`battle_leaderboard`)  
6. `006_room_lobby.sql` — open friend-room lobby (`battle_list_rooms`)  
7. `007_server_elo_settle.sql` — authoritative ranked settle (`battle_settle_ranked`)

```bash
npx supabase link --project-ref aepbywgzftihtnnyybeh
npx supabase db push --remote --yes
```

## 3. Move Edge Function

```bash
npx supabase functions deploy battle-push-move --remote --yes
```

`supabase/config.toml` sets `verify_jwt = false` for that function; auth is the device secret hash and/or JWT path from migration `004`.

## 4. Google login (one-time Auth setup)

Auth Site URL + redirect allow-list are already set on this project to chess:

- Site URL: `https://chess.funnyfunny.cloud`
- Redirects: `https://chess.funnyfunny.cloud/`, `http://chess.funnyfunny.cloud/`, local Vite `3847`

Google provider is enabled with the same OAuth **Client ID** + **Client Secret** as AhaPop (copied onto this project).

Google OAuth redirect is registered on client `AhaPop Web` (`suneung-breaker`):

- `https://aepbywgzftihtnnyybeh.supabase.co/auth/v1/callback`  
  (keep the existing ahapop callback URI so FunKorean still works)

`GOOGLE_REDIRECT_URI_PENDING` in `src/lib/supabase/publicDefaults.ts` is `false`.

If login returns **Unable to exchange external code**, the Google **Client Secret** on this
Supabase project is wrong/stale (Management API only returns a fingerprint, so it cannot be
copied from AhaPop automatically). Re-paste the Client secret from GCP → AhaPop Web into
Supabase project `maldeurissawunda` → Authentication → Providers → Google → Save.

## 5. Behavior

With this project + migrations + Edge Function, ranked matchmaking, move sync, friend rooms, chat, and Google login stay on chess Auth. Without them, the app falls back to local `/api/match` (dev) or a ghost opponent.

See also [release-checklist.md](./release-checklist.md).
