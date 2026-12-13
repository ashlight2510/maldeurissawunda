# 출시 로드맵 — 웹 먼저, Android 나중

품질은 출시 후에도 계속 손본다. 순서는 고정.

```
Supabase 시크릿/SQL  →  웹 배포(chess.funnyfunny.cloud)  →  손질 루프  →  Android 스토어
```

## Phase 1 — 웹 올리기 (지금)

### A. Supabase (온라인 대국/채팅)

1. 프로젝트 준비
2. SQL 순서 실행:
   - `supabase/migrations/001_battleboard_match.sql`
   - `supabase/migrations/002_friend_rooms.sql`
   - `supabase/migrations/003_chat_and_profiles.sql`
3. `supabase functions deploy battle-push-move`
4. 시크릿: `SUPABASE_URL`, `SUPABASE_ANON_KEY`  
   ([App Secrets](https://cursor.com/dashboard/apps/security/secrets) · 호스트 env · 로컬 `.env`)
5. 두 브라우저로 매칭·채팅 확인

시크릿 없어도 웹은 배포 가능 (AI/고스트).

### B. 웹 호스트 (GitHub Pages)

- [deploy-chess-cloud.md](./deploy-chess-cloud.md)
- Repo: `ashlight2510/maldeurissawunda`
- DNS: `chess.funnyfunny.cloud` → CNAME `ashlight2510.github.io`
- `main` push → Actions 자동 배포

### C. 웹 스모크

- [x] 홈 · 테마 · 언어
- [x] AI 대국 · 전투 연출 · 사운드 · 전투 클립
- [x] 친구방 링크 `?room=` · 공개 방 목록
- [x] (온라인) 랜덤 매칭 · 채팅 · 랭킹
- [x] 대국 종료 시트 · 연속 플레이 · 개인정보 페이지
- [x] PWA 오프라인 셸 · 설치 힌트 · 에러 바운더리 · 최근 방
- [x] 오늘의 한판 · 수순 기록 · 햅틱 · Play 리스팅 초안 · robots/sitemap

## Phase 2 — 손질 루프

카피, 연출, 밸런스, 광고/결제는 웹에서 먼저 고친다.  
고칠 때마다 웹 재배포 → 나중에 `cap sync`만 하면 앱에 반영.

## Phase 3 — Android

- [android-prep.md](./android-prep.md)
- Play 리스팅 · 서명 · `versionCode` 증가
- 웹과 같은 Supabase 키로 빌드

## 나중

- `VITE_PREMIUM_CHECKOUT_URL` (Lemon/Stripe/Toss) — 성공 URL에 `?premium=1`
- Play Billing IAP (Android)
- 서버 권위 Elo
- 푸시 · 크래시 리포트

### 웹에 이미 있는 것

- 전투 클립 공유/저장 (전투 연출 끝)
- 프리미엄 체크아웃 URL 또는 로컬 샘플 해금
- Pages HTTPS enforce 워크플로 (`enable-pages-https`)
