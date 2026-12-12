#!/usr/bin/env bash
# Push to existing https://github.com/ashlight2510/maldeurissawunda
#   bash scripts/push-github-pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE_URL="${1:-https://github.com/ashlight2510/maldeurissawunda.git}"

if ! git remote get-url github >/dev/null 2>&1; then
  git remote add github "$REMOTE_URL"
else
  git remote set-url github "$REMOTE_URL"
fi

git push -u github main

echo "Pushed. Enable Pages if needed:"
echo "  Settings → Pages → Build: GitHub Actions, Custom domain: chess.funnyfunny.cloud"
echo "DNS: chess.funnyfunny.cloud CNAME → ashlight2510.github.io"
