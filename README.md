# 말들이싸운다 / Pieces Fight

Standalone Battle Chess–style arena app. **Not** part of AhaPop / FunKorean.

| | |
|--|--|
| Web | `https://chess.funnyfunny.cloud` |
| Android | `com.battleboard.arena` |
| Management folder | separate clone / `maldeurissawunda` |

## Run

```bash
npm install
npm run dev
```

## Deploy web

See [docs/deploy-chess-cloud.md](docs/deploy-chess-cloud.md).

## Online DB (Supabase)

Matchmaking, friend rooms, move sync, and in-match chat. Setup: [docs/supabase.md](docs/supabase.md). Release order: [docs/release-checklist.md](docs/release-checklist.md).

```bash
# .env
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY=your_anon_key
```

Without secrets the app still runs (AI / local / ghost).

## Android

```bash
npm run build && npm run cap:sync && npx cap open android
```
