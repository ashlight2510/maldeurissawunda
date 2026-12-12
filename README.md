# Battleboard

1988 매킨토시 **Battle Chess** 감성의 아레나 체스 앱입니다. 말이 잡힐 때 전투 연출이 나오고, 인게임 채팅으로 도발할 수 있습니다. 배너 광고는 샘플이며, 프리미엄을 켜면 광고가 사라집니다.

## 기능

- **랜덤 매칭 (랭크)** — 대기열에서 바로 페어, **아레나 점수**(Elo식) 승패 반영
- **Supabase** 매칭(FunKorean/AhaPop과 동일 키 패턴) — 설정 시 진짜 유저 매칭, 없으면 로컬/고스트 폴백
- AI 대결 (캐주얼 / 결투사 / 군주) 또는 같은 기기 2인 플레이
- 개발 서버(`/api/match`)에서는 두 탭이 실제 매칭됩니다. 혼자면 수 초 후 아레나 고스트 상대와 붙습니다.

Supabase 세팅: [docs/supabase.md](docs/supabase.md)
- **스킨 6종** — 말·보드·전투 연출·채팅 톤이 전부 다름
  - `1988 매킨토시` — 원조 배틀 체스 감성 검격
  - `슬라임 파티` — 애들용 말랑 전투
  - `기본 모드` — 짧은 섬광 연출
  - `클래식` — Lichess 감성 담백 보드
  - `미소녀 스타라이트` — 하트 빔 결투
  - `19금 벨벳` — 성인 인증 후 · 야한 전투신(소프트)
- **예고** — `특이점 체스` / `클립 농장` (바이럴용, 추후 구현)
- 캡처 시 테마별 배틀 애니메이션 + 말 도발 대사
- 아레나 채팅 (스킨별 빠른 도발)
- 샘플 광고 배너 + 프리미엄(광고 제거, 로컬 저장)
- Capacitor 기반 안드로이드 패키징 설정

## 로컬 실행 (웹)

```bash
npm install
npm run dev
```

브라우저에서 `http://127.0.0.1:4731` 을 엽니다.

## 프로덕션 빌드

```bash
npm run build
npm run preview
```

## 안드로이드 APK (Capacitor)

Android Studio와 SDK가 설치된 환경에서:

```bash
npm run build
npx cap add android   # 최초 1회
npx cap sync android
npx cap open android
```

Android Studio에서 Run / Build APK 하면 됩니다.  
실제 출시 시에는 Google AdMob 배너와 Play Billing 결제로 샘플 광고·프리미엄 자리를 교체하세요.

- 앱 ID: `com.battleboard.arena`
- 웹 산출물: `dist/`

## 스택

Vite · React · TypeScript · Tailwind CSS · chess.js · Framer Motion · Capacitor
