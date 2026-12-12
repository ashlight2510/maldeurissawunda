# 말들이싸운다 × Supabase

Dedicated project: **maldeurissawunda** (`aepbywgzftihtnnyybeh`, Tokyo).  
Separate Auth + DB from AhaPop / FunKorean (`ahapop`). Site URL is `https://chess.funnyfunny.cloud` so Google login returns to chess, not AhaPop.

Match tables are not exposed to the anon key; the client only calls RPCs / the move Edge Function with a device-bound player secret (or a signed-in JWT).

**Applied on remote:** migrations `001`–`004` + Edge Function `battle-push-move`.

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

Google login currently fails with **Error 400: `redirect_uri_mismatch`** until this Cloud step is done
(not because someone is already signed in):

- **Google Cloud Console → Credentials → OAuth client `AhaPop Web`** (`suneung-breaker`)  
  Add authorized redirect URI:  
  `https://aepbywgzftihtnnyybeh.supabase.co/auth/v1/callback`  
  (keep the existing ahapop callback URI so FunKorean still works)

Direct console link:  
https://console.cloud.google.com/apis/credentials/oauthclient/330759479350-1746378kgigr1g75mos2eoqlbd0s0c8s.apps.googleusercontent.com?project=suneung-breaker

After saving, flip `GOOGLE_REDIRECT_URI_PENDING` to `false` in `src/lib/supabase/publicDefaults.ts`.

## 5. Behavior

With this project + migrations + Edge Function, ranked matchmaking, move sync, friend rooms, chat, and Google login stay on chess Auth. Without them, the app falls back to local `/api/match` (dev) or a ghost opponent.

See also [release-checklist.md](./release-checklist.md).
