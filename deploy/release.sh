#!/usr/bin/env bash
# Run on the server by GitHub Actions after the files are uploaded.
set -euo pipefail

# The site root is the parent of this script's folder (override with SITE / PHP if needed).
SITE="${SITE:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
PHP="${PHP:-/www/server/php/83/bin/php}"
cd "$SITE/backend"

# Artisan runs as the web user so created files stay usable by PHP-FPM.
art() { sudo -u www "$PHP" -d disable_functions= artisan "$@"; }

[ -f .env ] || { echo ".env is missing; run deploy/server-setup.sh first"; exit 1; }

art down --retry=15 || true
trap 'art up' EXIT

art migrate --force
art optimize:clear
art config:cache
art route:cache
art view:cache
art event:cache
[ -L public/storage ] || art storage:link

echo "Release finished."
