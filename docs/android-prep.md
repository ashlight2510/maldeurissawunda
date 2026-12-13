# Android 출시 준비 (웹 안정화 후)

패키지: `com.battleboard.arena` · 앱 이름: 말들이싸운다 · versionName `1.3.0`

웹 품질이 한 사이클 돈 뒤에 스토어에 올린다. 골격·SDK 훅은 이미 맞춰 둠.

## 로컬 빌드

```bash
npm run build
npx cap sync android
npx cap open android
```

Android Studio에서 Run / Generate Signed Bundle (AAB).

## 이미 준비된 것

- Capacitor 8 + `android/` 프로젝트
- `INTERNET` · Bluetooth · 알림 권한 선언
- App Link: `https://chess.funnyfunny.cloud` (친구방 `?room=` · 옆자리 `?nearby=`)
- AdMob / Push / RevenueCat 훅 (시크릿 없으면 테스트 ID·웹 폴백)
- `webDir: dist`, `androidScheme: https`
- `google-services` 플러그인: `android/app/google-services.json` 있을 때만 적용

## Play Console 전에

1. 서명 키스토어 · `versionCode` / `versionName` (`android/app/build.gradle`)
2. 스토어 리스팅: [play-listing.md](./play-listing.md)
3. 콘텐츠 등급 · 개인정보 URL (`/privacy.html`)
4. 빌드 시 `SUPABASE_URL` / `SUPABASE_ANON_KEY` 주입
5. (선택) AdMob / RevenueCat / FCM: App Secrets 또는 CI secrets
6. `google-services.json`을 `android/app/`에 두면 푸시 활성화

## 사람이 눌러야 하는 것

- Play 스토어 **제출** (콘솔 로그인)
- AdMob / Play Billing 상품·앱 등록
- FCM용 Firebase 프로젝트 + `google-services.json`

웹에서 카피·연출·매칭을 먼저 다듬고, 같은 `dist`를 `cap sync`로 감싸면 된다.
