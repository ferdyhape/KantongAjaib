#!/usr/bin/env bash
# Backup harian database. Dipanggil dari /etc/cron.d/kantong-ajaib (root).
set -euo pipefail

SITE=/www/wwwroot/kantong-ajaib.ferdyhape.com
OUT=/www/backup/kantong-ajaib
KEEP_DAYS=14

env_get() { grep -E "^$1=" "$SITE/backend/.env" | head -1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }

DB=$(env_get DB_DATABASE); USER=$(env_get DB_USERNAME); PASS=$(env_get DB_PASSWORD)
[ -n "$PASS" ] || { echo "DB_PASSWORD kosong"; exit 1; }

install -d -m 700 "$OUT"
FILE="$OUT/$(date +%Y%m%d-%H%M%S).sql.gz"
MYSQL_PWD="$PASS" /www/server/mysql/bin/mysqldump --single-transaction --routines -h 127.0.0.1 -u "$USER" "$DB" | gzip > "$FILE"
chmod 600 "$FILE"
find "$OUT" -name '*.sql.gz' -mtime +"$KEEP_DAYS" -delete
