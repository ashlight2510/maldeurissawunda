# 웹 배포 — `chess.funnyfunny.cloud`

웹 먼저 올리고, 품질 손질한 뒤 Android. 이 문서는 **웹 정적 호스트** 기준입니다.

## 왜 정적 호스트인가

앱은 Vite SPA입니다. 프로덕션 온라인 대국/채팅은 **Supabase**만 씁니다.  
로컬 `npm run dev`의 `/api/match`는 개발용이며 Vercel/Cloudflare에는 올라가지 않습니다.

## 1. Supabase (온라인 쓰려면)

[supabase.md](./supabase.md) + [release-checklist.md](./release-checklist.md) A항.

호스트 env / Cursor App Secrets:

| Name | Notes |
|------|--------|
| `SUPABASE_URL` | Project Settings → API → URL |
| `SUPABASE_ANON_KEY` | 같은 화면 → `anon` `public` |

시크릿 없이도 배포 가능 (AI · 로컬 둘이 · 고스트 연습).

## 2. 빌드

```bash
npm install
npm run build
```

산출물: `dist/`

## 3. 호스트

| | |
|--|--|
| Framework preset | Vite |
| Output | `dist` |
| SPA fallback | `vercel.json` / `public/_redirects` |

### Vercel

- Root = 이 저장소
- Build `npm run build`, Output `dist`
- Env에 `SUPABASE_*` 추가 후 Redeploy

### Cloudflare Pages

- Build `npm run build`, Output `dist`
- `_redirects`가 SPA fallback 처리

## 4. DNS

`chess.funnyfunny.cloud` → CNAME → 호스트가 안내하는 타깃.

## 5. 스모크 테스트

1. 홈 · 테마 · AI 한 판 · 전투 연출
2. (시크릿 있을 때) 두 브라우저 랜덤/친구방 · 수 동기 · 채팅
3. `?room=ABCD` 공유 링크

## 6. 그다음

웹이 안정되면 [android-prep.md](./android-prep.md)로 Play 준비.
