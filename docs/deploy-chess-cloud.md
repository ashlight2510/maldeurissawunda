# 웹 배포 — `chess.funnyfunny.cloud` (GitHub Pages)

`news.funnyfunny.cloud` / `funnyfunny.cloud`와 같은 방식: **GitHub Pages + 커스텀 도메인**.

| | |
|--|--|
| Repo | https://github.com/ashlight2510/maldeurissawunda |
| Domain | `chess.funnyfunny.cloud` |
| Online DB | Supabase **maldeurissawunda** (`aepbywgzftihtnnyybeh`) — AhaPop과 분리 |

Cursor Publish는 쓰지 않아도 됩니다.

## DNS (한 번만)

도메인 DNS에:

```
chess.funnyfunny.cloud.   CNAME   ashlight2510.github.io.
```

(루트 `funnyfunny.cloud` DNS 제공자에서 서브도메인 레코드 추가)

GitHub → repo **Settings → Pages**에서 Custom domain `chess.funnyfunny.cloud` + Enforce HTTPS.

## 배포 흐름

`main`에 push하면 Actions가 `npm run build` → Pages에 올립니다.

```bash
git push github main
```

수동: Actions → **Deploy GitHub Pages** → Run workflow.

## 로컬 빌드 확인

```bash
npm install
npm run build
# dist/ + public/CNAME → chess.funnyfunny.cloud
```

SPA 라우팅은 빌드 후 `404.html` = `index.html` 복사로 처리합니다.

## Supabase

온라인 매칭/채팅은 이미 원격에 적용됨. 앱에 public anon 폴백이 있어 Pages 빌드에 별도 시크릿이 필수는 아닙니다.

## Android

웹이 안정되면 [android-prep.md](./android-prep.md).
