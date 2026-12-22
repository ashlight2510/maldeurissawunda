#!/usr/bin/env bash
# Builds the signed Play bundle and a matching APK for testing on a device.
set -euo pipefail
cd "$(dirname "$0")/.."
export JAVA_HOME="${JAVA_HOME:-$(/usr/libexec/java_home -v 21)}"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Library/Android/sdk}"

[[ -e android/keystore.properties ]] || { echo "Run first: npm run android:keystore"; exit 1; }
npm run build:app
# Capacitor needs Node 22+, whatever version this machine uses by default.
npx -y -p node@22 -c 'node node_modules/@capacitor/cli/bin/capacitor sync android'
(cd android && ./gradlew bundleRelease assembleRelease)
ls -lh android/app/build/outputs/bundle/release/app-release.aab android/app/build/outputs/apk/release/app-release.apk
