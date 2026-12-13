# 말들이싸운다 / Pieces Fight

Standalone Battle Chess–style arena. **Not** part of AhaPop / FunKorean.

**Brand:** 말들이싸운다 / Pieces Fight — mark + favicon in `public/brand/` (SVG lockup with Black Han Sans + Cinzel).

**Ship order:** web first (`chess.funnyfunny.cloud`) → polish loop → Android (`com.battleboard.arena`).

| | |
|--|--|
| Web | `https://chess.funnyfunny.cloud` |
| Android | `com.battleboard.arena` |
| Roadmap | [docs/release-checklist.md](docs/release-checklist.md) |

## Run

```bash
npm install
npm run dev
```

## Deploy web (GitHub Pages)

`chess.funnyfunny.cloud` → [docs/deploy-chess-cloud.md](docs/deploy-chess-cloud.md)

```bash
git push github main   # Actions → Pages
```

## Online DB (Supabase)

Dedicated project (not AhaPop): [docs/supabase.md](docs/supabase.md)

```bash
# .env (optional — anon defaults ship in publicDefaults)
SUPABASE_URL=https://aepbywgzftihtnnyybeh.supabase.co
SUPABASE_ANON_KEY=your_anon_key
```

Without Supabase the app still runs (AI / local / ghost).

## Premium checkout (optional)

Set `VITE_PREMIUM_CHECKOUT_URL` to a Lemon Squeezy / Stripe / Toss payment link.  
Success redirect: `https://chess.funnyfunny.cloud/?premium=1`.  
Without it, Premium unlocks locally as a sample purchase.

## Combat clips

After a capture fight animation, share or save a short vertical clip (WebM / PNG fallback).

## Daily duel

Home → **오늘의 한판** loads a date-seeded midgame vs AI (once per local day).

## Nearby duel

Home → **옆자리 대전** — WebRTC peer play with a short code (Supabase signaling). No BLE chip required.  
Share the QR / `?nearby=CODE` link so the other phone joins automatically.

## Replay

Ranking sheet → tap a past game with move history → board replay (step / autoplay).

## Native (Android)

AdMob / Push / RevenueCat hooks ship with test-ID fallbacks. Set GitHub Actions secrets `ADMOB_*`, `REVENUECAT_API_KEY`, `PREMIUM_CHECKOUT_URL` when ready.

Play Store kit: **`store/`** (icons, screenshots, listing copy, Data safety).  
Build AAB: `npm run android:keystore` then `npm run android:bundle`.

## Android (after web is stable)

[docs/android-prep.md](docs/android-prep.md)

```bash
npm run build && npx cap sync android && npx cap open android
```
