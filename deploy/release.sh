#!/usr/bin/env bash
# Dijalankan di server oleh GitHub Actions setelah berkas terunggah.
set -euo pipefail

SITE=/www/wwwroot/kantong-ajaib.ferdyhape.com
PHP=/www/server/php/83/bin/php
cd "$SITE/backend"

# Artisan dijalankan sebagai www supaya berkas yang dibuat bisa dipakai PHP-FPM.
art() { sudo -u www "$PHP" -d disable_functions= artisan "$@"; }

[ -f .env ] || { echo ".env belum ada; jalankan deploy/server-setup.sh"; exit 1; }

art down --retry=15 || true
trap 'art up' EXIT

art migrate --force
art optimize:clear
art config:cache
art route:cache
art view:cache
art event:cache
[ -L public/storage ] || art storage:link

echo "Rilis selesai."
