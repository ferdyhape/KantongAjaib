#!/usr/bin/env bash
# Daily database backup. Called from /etc/cron.d/kantong-ajaib (root).
set -euo pipefail

# The site root is the parent of this script's folder (override with SITE / OUT / MYSQLDUMP if needed).
SITE="${SITE:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
OUT="${OUT:-/www/backup/kantong-ajaib}"
MYSQLDUMP="${MYSQLDUMP:-/www/server/mysql/bin/mysqldump}"
KEEP_DAYS=14

env_get() { grep -E "^$1=" "$SITE/backend/.env" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }

DB=$(env_get DB_DATABASE); USER=$(env_get DB_USERNAME); PASS=$(env_get DB_PASSWORD)
[ -n "$PASS" ] || { echo "DB_PASSWORD is empty"; exit 1; }

install -d -m 700 "$OUT"
FILE="$OUT/$(date +%Y%m%d-%H%M%S).sql.gz"
MYSQL_PWD="$PASS" "$MYSQLDUMP" --single-transaction --routines -h 127.0.0.1 -u "$USER" "$DB" | gzip > "$FILE"
chmod 600 "$FILE"
find "$OUT" -name '*.sql.gz' -mtime +"$KEEP_DAYS" -delete
