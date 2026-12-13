#!/usr/bin/env bash
# Build a signed Play App Bundle when keystore.properties exists.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

npm run build
npx cap sync android

cd android
if [[ ! -f keystore.properties ]]; then
  echo "Missing android/keystore.properties — run: npm run android:keystore"
  echo "Building unsigned/debug-friendly release check with assembleRelease may still need SDK."
  exit 1
fi

./gradlew bundleRelease
AAB="app/build/outputs/bundle/release/app-release.aab"
echo "AAB ready: android/$AAB"
ls -lh "$AAB"
