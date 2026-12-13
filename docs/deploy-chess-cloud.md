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

GitHub → repo **Settings → Pages**에서 Custom domain `chess.funnyfunny.cloud` + **Enforce HTTPS**.

DNS CNAME은 이미 `ashlight2510.github.io`로 맞습니다. 커스텀 인증서가 아직 없으면 Settings → Pages에서 도메인을 한 번 지웠다 다시 저장하면 발급이 다시 시작됩니다.  
(현재 API/`GITHUB_TOKEN`으로는 PUT `/pages`가 403이라, Enforce HTTPS는 UI에서 켜거나 repo secret `PAGES_ADMIN_TOKEN`(admin PAT)을 넣은 뒤 Actions → **Enable Pages HTTPS** / **Remount Pages Domain**을 돌리면 됩니다.  
인증서가 안 뜨면 **Settings → Pages**에서 커스텀 도메인을 지웠다 다시 `chess.funnyfunny.cloud`로 저장한 뒤, 인증서가 Approved가 되면 **Enforce HTTPS**를 켭니다.  
에이전트 토큰은 Pages PUT이 403이라 이 클릭은 저장소 admin만 가능합니다. repo secret `PAGES_ADMIN_TOKEN`(admin PAT)을 넣으면 Actions **Remount Pages Domain** / **Enable Pages HTTPS**가 대신합니다.)

## 배포 흐름

`main`에 push하면 Actions가 `npm run build` → Pages에 올립니다.

```bash
git push github main
```

수동: Actions → **Deploy GitHub Pages** → Run workflow.

## 프리미엄 결제 URL (선택)

Pages / 로컬에 `VITE_PREMIUM_CHECKOUT_URL`을 넣으면 결제 링크로 이동합니다.  
결제 성공 리다이렉트는 `https://chess.funnyfunny.cloud/?premium=1` 로 두면 앱이 프리미엄을 켭니다.  
없으면 기기 안 샘플 해금만 합니다 (Play IAP는 Android 단계에서).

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
