# 출시 준비 체크리스트

웹(`chess.funnyfunny.cloud`) 먼저 → Android 스토어 순서.

## A. Supabase (온라인 대국 / 채팅)

1. Supabase 프로젝트 준비 (전용 권장, FunKorean과 공유해도 됨)
2. SQL Editor에서 순서대로 실행:
   - `supabase/migrations/001_battleboard_match.sql`
   - `supabase/migrations/002_friend_rooms.sql`
   - `supabase/migrations/003_chat_and_profiles.sql`
3. Edge Function 배포:
   ```bash
   supabase functions deploy battle-push-move
   ```
4. 시크릿 등록 (로컬 `.env` + Cursor App Secrets / Vercel env):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
5. 확인: 랜덤 대국 두 브라우저 → 수 동기화 + 채팅 왕복

시크릿이 없으면 앱은 로컬/고스트 상대로 동작합니다 (웹 미리보기용).

## B. 웹 배포

- [docs/deploy-chess-cloud.md](./deploy-chess-cloud.md)
- DNS: `chess.funnyfunny.cloud` → 호스트
- 빌드: `npm run build` → `dist/`
- SPA fallback (`vercel.json` 있음)

## C. Android (웹 안정화 후)

```bash
npm run build && npm run cap:sync
npx cap open android
```

- 패키지: `com.battleboard.arena`
- Play Console 스토어 리스팅 / 스크린샷 / 연령 등급
- Capacitor에서 동일 Supabase URL/키 주입 (빌드 시 env)

## D. 아직 나중

- 광고 SDK / 실결제
- 서버 권위 Elo (지금은 기기 점수 + 프로필 동기)
- DNS·푸시·크래시 리포트
