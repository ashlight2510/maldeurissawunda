# Play 출시 패키지

콘솔에 올릴 때 이 폴더를 기준으로 하면 됩니다.

## 그래픽 (`graphics/`)

| 파일 | 용도 |
|------|------|
| `icon-512.png` | 고해상도 아이콘 (512×512) |
| `icon-1024.png` | 원본·재생성용 |
| `feature-1024x500.png` | 특집 이미지 (1024×500) |

## 스크린샷 (`screenshots/`)

| 파일 | 권장 슬롯 |
|------|-----------|
| `01-home-phone.jpg` | 폰 1 |
| `02-game-phone.jpg` | 폰 2 |
| `03-ranking-phone.jpg` | 폰 3 |
| `04-home-tablet.jpg` | 7" 태블릿 |

해상도: 폰 1080×1920, 태블릿 1600×2560.

## 문서

- `listing-ko.md` / `listing-en.md` — 스토어 문구
- `data-safety.md` — Data safety 답
- `content-rating.md` — 등급 설문
- `console-steps.md` — 클릭 순서

## 빌드

```bash
npm run android:keystore   # 최초 1회, .jks는 커밋 금지
npm run android:bundle     # AAB → android/app/build/outputs/bundle/release/
```

이미 한 번 서명 AAB를 만들어 두었습니다(에이전트 아티팩트 `maldeurissawunda-1.3.0.aab`).  
업로드 키 SHA-256은 `keystore-sha256.txt` · App Links는 `public/.well-known/assetlinks.json`.
