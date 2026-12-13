# Android 출시 준비

패키지: `com.battleboard.arena` · 앱 이름: 말들이싸운다 · versionName `1.3.0` (versionCode 4)

스토어에 붙여넣을 문구·그래픽·Data safety 초안은 **`store/`** 폴더에 모아 두었습니다.

## 로컬에서 AAB 만들기

```bash
npm run android:keystore   # 최초 1회 — upload-keystore.jks (커밋 금지)
npm run android:bundle     # build + cap sync + bundleRelease
```

산출물: `android/app/build/outputs/bundle/release/app-release.aab`

필요: JDK 17+, Android SDK (compile/target 36).

## 이미 준비된 것

- Capacitor 8 + `android/` · targetSdk 36
- Play 아이콘 512 · 특집 1024×500 · 폰/태블릿 스크린샷 (`store/`)
- 리스팅 KO/EN · Data safety · 콘텐츠 등급 메모 · 콘솔 클릭 순서
- 업로드 키스토어 스크립트 + `build.gradle` release signing
- App Links 호스트 `chess.funnyfunny.cloud` + `/.well-known/assetlinks.json` 템플릿
- AdMob / Push / RevenueCat 훅 (시크릿 없으면 테스트·웹 폴백)
- 개인정보 처리방침 (웹·앱 공통 URL)

## 사람이 해야 하는 것

1. `npm run android:keystore` 후 `.jks` 비밀번호 백업  
2. `assetlinks.json`에 SHA-256 넣고 웹 배포  
3. Play Console에서 AAB 업로드 · `store/console-steps.md` 따라 제출  
4. (선택) AdMob / Firebase `google-services.json` / 결제 시크릿
