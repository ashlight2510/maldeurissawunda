#!/usr/bin/env bash
# After creating https://github.com/ashlight2510/chess (public, empty):
#   bash scripts/push-github-pages.sh
set -euo pipefail
cd "$(dirname "$0")/.."

REMOTE_URL="${1:-https://github.com/ashlight2510/chess.git}"

if ! git remote get-url github >/dev/null 2>&1; then
  git remote add github "$REMOTE_URL"
else
  git remote set-url github "$REMOTE_URL"
fi

git push -u github main

echo "Pushed. Enable Pages if needed:"
echo "  gh api -X POST repos/ashlight2510/chess/pages -f build_type=workflow -f source[branch]=main -f source[path]=/"
echo "DNS: chess.funnyfunny.cloud CNAME → ashlight2510.github.io"
