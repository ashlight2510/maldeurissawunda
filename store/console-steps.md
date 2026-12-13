# Play Console 클릭 순서 (사람만 가능)

1. [Play Console](https://play.google.com/console) → 앱 만들기  
   - 이름: 말들이싸운다  
   - 기본 언어: 한국어  
   - 앱/게임: 게임 · 무료
2. **대시보드 → 앱 액세스 권한 / 패키지**  
   - 패키지명 고정: `com.battleboard.arena` (이미 코드에 있음)
3. **테스트 → 내부 테스트**  
   - `npm run android:bundle`로 만든 AAB 업로드  
   - 테스터 이메일 추가 → 링크 공유
4. **스토어 설정**  
   - `store/listing-ko.md` / `listing-en.md` 붙여넣기  
   - 아이콘·특집·스크린샷: `store/graphics`, `store/screenshots`  
   - 카테고리: 보드/캐주얼  
   - 연락처 이메일·개인정보 URL: `https://chess.funnyfunny.cloud/privacy.html`
5. **앱 콘텐츠**  
   - 개인정보 정책 URL  
   - Data safety ← `store/data-safety.md`  
   - 콘텐츠 등급 ← `store/content-rating.md`  
   - 광고 포함 여부 (AdMob 실키 쓰면 예)  
   - 타겟 연령: 13+ 권장
6. **출시 → 프로덕션** (내부 테스트 통과 후)  
   - 국가/지역 선택 → 검토 제출

## 시크릿 (빌드/런타임)

| 이름 | 어디서 |
|------|--------|
| `SUPABASE_URL` / `SUPABASE_ANON_KEY` | App Secrets / CI |
| `PREMIUM_CHECKOUT_URL` | 결제 링크 (선택) |
| `ADMOB_ANDROID_APP_ID` / `ADMOB_BANNER_ID` | AdMob (선택) |
| `REVENUECAT_API_KEY` | IAP (선택) |
| `google-services.json` | Firebase → `android/app/` (푸시 시) |

## App Links

`public/.well-known/assetlinks.json`의 `sha256_cert_fingerprints`에  
업로드 키 SHA-256을 넣은 뒤 웹 배포하세요. (`npm run android:keystore` 출력 참고)
