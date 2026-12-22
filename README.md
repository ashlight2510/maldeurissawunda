# 말들이싸운다 / Pieces Fight

말을 잡을 때마다 한판 붙는 체스. Chess with a boxing match on every capture.

| | |
|---|---|
| Web | https://chess.funnyfunny.cloud (online play, ads) |
| Android | `com.battleboard.arena` (offline, no ads, no data collection) |

Both come from this code. `vite build` makes the website, `vite build --mode app` the Android bundle. The flag `__ONLINE__` keeps `src/online/` out of the app.

```bash
npm ci
npm run dev        # http://127.0.0.1:4731
npm test           # engine, puzzles, progress
npm run build      # website → dist/
```

`npm run dev` talks to the **live** Supabase project by default. To play online against the local server only:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.invalid npm run dev
```

## Android release

Needs JDK 21 and Android SDK platform 36.

```bash
npm run android:keystore   # once; the key lives outside the repo, back it up
npm run android:bundle     # signed AAB and APK
```

Raise `versionCode` in `android/app/build.gradle` before every upload. Store texts, graphics and the console walkthrough are in [store/](store/console-steps.md).

## Where things are

| Path | What |
|---|---|
| `src/engine/` | chess engine, runs in a worker |
| `src/game/` | opponents, progress, puzzles |
| `src/screens/`, `src/components/` | screens and shared parts |
| `src/online/` | web-only matches, rooms, ranking |
| `scripts/puzzles/` | puzzle generator |
| `scripts/graphics.mjs` | icons and store graphics |
| `supabase/`, [docs/supabase.md](docs/supabase.md) | online database |

Pushing to `main` deploys the website: [docs/deploy-chess-cloud.md](docs/deploy-chess-cloud.md). Artwork and sound credits: [docs/ATTRIBUTION.md](docs/ATTRIBUTION.md).
