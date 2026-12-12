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

## Android

```bash
npm run build && npm run cap:sync && npx cap open android
```
