# Android 출시 준비 (웹 안정화 후)

패키지: `com.battleboard.arena` · 앱 이름: 말들이싸운다

웹 품질이 한 사이클 돈 뒤에 진행. 지금은 프로젝트 골격만 맞춰 둔다.

## 로컬 빌드

```bash
npm run build
npx cap sync android
npx cap open android
```

Android Studio에서 Run / Generate Signed Bundle.

## 이미 준비된 것

- Capacitor 8 + `android/` 프로젝트
- `INTERNET` 권한
- `https://chess.funnyfunny.cloud` App Link intent (친구방 딥링크용)
- `webDir: dist`, `androidScheme: https`

## Play Console 전에

1. 서명 키스토어 생성 · `versionCode` / `versionName` 올리기 (`android/app/build.gradle`)
2. 스토어 리스팅: 짧은/긴 설명, 아이콘 512, 폰·태블릿 스크린샷
3. 콘텐츠 등급 설문 (체스·가벼운 폭력 연출 · 19+ 테마는 별도 고지)
4. 개인정보 처리방침 URL (웹과 공유)
5. 빌드 시 `SUPABASE_URL` / `SUPABASE_ANON_KEY` 주입 (웹과 동일)

## 아직 안 함 (의도적)

- Play 스토어 제출
- AdMob / 결제 SDK
- 푸시 알림
- `google-services.json`

웹에서 카피·연출·매칭을 먼저 다듬고, 같은 `dist`를 `cap sync`로 감싸면 된다.

리스팅 초안·개인정보 URL: [play-listing.md](./play-listing.md) · https://chess.funnyfunny.cloud/privacy.html
