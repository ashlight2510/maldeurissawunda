# 말들이싸운다 / Pieces Fight

1988 Macintosh **Battle Chess**-style arena chess. Captures play out as combat, with in-game banter chat. Banner ads are sample placeholders; premium removes them.

## Languages

UI strings ship as `ko` / `en` dictionaries (`src/lib/i18n`). Toggle from the home header. Default follows the saved locale (falls back to Korean).

## Features

- Ranked random matchmaking with Arena Score (Elo-style)
- Supabase match queue when configured; local `/api/match` + ghost AI fallback otherwise ([docs/supabase.md](docs/supabase.md))
- AI (casual / duelist / monarch) or local two-player
- Six skins with distinct boards, combat, and banter (including 19+ Velvet behind an age gate)
- Coming soon: singularity chess / clip farm
- Sample ad banner + local premium (ad-free)
- Capacitor Android packaging (`com.battleboard.arena`)

## Run locally

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:4731`.

## Production build

```bash
npm run build
npm run preview
```

## Android APK (Capacitor)

```bash
npm run build
npx cap add android   # first time only
npx cap sync android
npx cap open android
```

Swap sample ads / premium for AdMob + Play Billing before store release.

## Stack

Vite · React · TypeScript · Tailwind CSS · chess.js · Framer Motion · Capacitor
