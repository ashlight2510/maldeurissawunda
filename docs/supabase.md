# Battleboard × Supabase (FunKorean/AhaPop 참고)

퍼니코리안(AhaPop)과 같은 패턴입니다.

- 클라이언트: `@supabase/supabase-js` + `tryCreateClient()`
- 시크릿 이름: `SUPABASE_URL`, `SUPABASE_ANON_KEY` (Cursor App Secrets / `.env`)
- 참고 프로젝트 URL(문서상): `https://wvxkamahwyfsyigrpkiv.supabase.co`

## 1. 시크릿

채팅의 보안 폼 또는 [Apps → App Secrets](https://cursor.com/dashboard/apps/security/secrets)에:

| 이름 | 출처 |
|------|------|
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | 같은 화면 → `anon` `public` |

로컬은 루트 `.env`에 동일 키를 두면 Vite가 빌드에 주입합니다.

## 2. SQL 적용

`supabase/migrations/001_battleboard_match.sql` 전체를 Supabase **SQL Editor**에서 Run.

Realtime이 필요하면 Database → Publications → `supabase_realtime`에 `battle_matches`를 추가하세요.

## 3. 동작

1. 시크릿 + SQL 준비되면 **랜덤 매칭**이 Supabase 대기열(`battle_find_match`)을 씁니다.
2. 수 동기화는 RPC `battle_push_move` + Realtime(가능 시) + 폴링 폴백.
3. 시크릿이 없으면 기존 로컬 `/api/match` → 고스트 상대로 폴백합니다.
