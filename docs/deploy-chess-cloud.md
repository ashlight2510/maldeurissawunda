# Deploy `chess.funnyfunny.cloud`

Standalone project — separate from AhaPop.

## DNS

`chess.funnyfunny.cloud` → CNAME to your static host (Vercel / Cloudflare Pages / …).

## Build

```bash
npm install
npm run build
```

Output: `dist/`.

## Host

- Framework: Vite
- Output: `dist`
- SPA fallback to `index.html` (`vercel.json`)

## Env

| Name | Notes |
|------|--------|
| `SUPABASE_URL` | Dedicated or shared project — your choice |
| `SUPABASE_ANON_KEY` | Anon key |

Apply `supabase/migrations/` and deploy Edge Function `battle-push-move`.
