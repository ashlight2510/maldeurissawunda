#!/usr/bin/env bash
# Creates a Play upload keystore locally (never commit the .jks).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/android"
KEYSTORE="$OUT_DIR/upload-keystore.jks"
PROPS="$OUT_DIR/keystore.properties"

if [[ -f "$KEYSTORE" ]]; then
  echo "Already exists: $KEYSTORE"
  exit 0
fi

PASS="${UPLOAD_KEYSTORE_PASSWORD:-}"
if [[ -z "$PASS" ]]; then
  PASS="$(openssl rand -base64 24 | tr -d '/+=' | head -c 24)"
fi

keytool -genkeypair \
  -keystore "$KEYSTORE" \
  -alias upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass "$PASS" \
  -keypass "$PASS" \
  -dname "CN=Pieces Fight Upload, OU=Mobile, O=Battleboard, L=Seoul, ST=Seoul, C=KR"

cat > "$PROPS" <<EOF
storeFile=upload-keystore.jks
storePassword=$PASS
keyAlias=upload
keyPassword=$PASS
EOF

chmod 600 "$KEYSTORE" "$PROPS"
echo "Created $KEYSTORE and $PROPS"
echo "Back up the password and .jks offline. Do not commit them."
echo "SHA-256 for assetlinks (after first build):"
keytool -list -v -keystore "$KEYSTORE" -alias upload -storepass "$PASS" | grep -i "SHA256:" || true
