#!/usr/bin/env bash
# Creates the Play upload key OUTSIDE the repo, so deleting or re-cloning the repo cannot lose it.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
KEY_DIR="${KEY_DIR:-$HOME/project/app/chess-upload-key}"
KEYSTORE="$KEY_DIR/upload-keystore.jks"
PROPS="$KEY_DIR/keystore.properties"

if [[ ! -f "$KEYSTORE" ]]; then
  mkdir -p "$KEY_DIR"
  chmod 700 "$KEY_DIR"
  umask 077
  PASS="$(openssl rand -hex 16)"
  export PASS
  keytool -genkeypair -keystore "$KEYSTORE" -alias upload -keyalg RSA -keysize 4096 \
    -validity 10950 -storepass:env PASS -keypass:env PASS -dname "CN=Pieces Fight Upload"
  printf 'storeFile=%s\nstorePassword=%s\nkeyAlias=upload\nkeyPassword=%s\n' "$KEYSTORE" "$PASS" "$PASS" > "$PROPS"
  cat > "$KEY_DIR/읽어주세요.txt" <<'TXT'
말들이싸운다 (com.battleboard.arena) Google Play 업로드 키입니다.
이 폴더 전체를 안전한 곳(암호 관리자, USB 등)에 한 벌 더 보관하세요.
공개 저장소나 메신저에 올리면 안 됩니다.
잃어버리면 Play Console > 앱 서명 > 업로드 키 재설정을 요청하면 됩니다.
TXT
fi
ln -sfn "$PROPS" "$ROOT/android/keystore.properties"
export PASS="$(sed -n 's/^storePassword=//p' "$PROPS")"
keytool -list -v -keystore "$KEYSTORE" -alias upload -storepass:env PASS | sed -n 's/^.*SHA256: /SHA-256: /p' | head -1 | tee "$ROOT/store/keystore-sha256.txt"
echo "Key folder: $KEY_DIR (back it up)"
