#!/usr/bin/env bash
# Sekali jalan di server (aman diulang): menyiapkan folder, izin, .env, rewrite Nginx, dan cron.
# Hanya menyentuh situs kantong-ajaib.ferdyhape.com; situs lain tidak diubah.
set -euo pipefail

SITE=/www/wwwroot/kantong-ajaib.ferdyhape.com
PHP=/www/server/php/83/bin/php
VHOST=/www/server/panel/vhost/nginx/kantong-ajaib.ferdyhape.com.conf
REWRITE=/www/server/panel/vhost/rewrite/kantong-ajaib.ferdyhape.com.conf
DOMAIN=kantong-ajaib.ferdyhape.com

# Pemilik hapeworld (deploy), grup www (PHP-FPM); .user.ini milik root tidak disentuh.
sudo chown hapeworld:www "$SITE"
sudo chmod 2775 "$SITE"
for d in backend backend/storage backend/bootstrap/cache deploy; do
  mkdir -p "$SITE/$d"
done
for d in app/public framework/cache/data framework/sessions framework/views logs; do
  mkdir -p "$SITE/backend/storage/$d"
done
sudo chown -R hapeworld:www "$SITE/backend" "$SITE/deploy"
sudo chmod -R g+rwX "$SITE/backend/storage" "$SITE/backend/bootstrap/cache"
sudo find "$SITE/backend" "$SITE/deploy" -type d -exec chmod 2775 {} +

# .env produksi (hanya bila belum ada)
if [ ! -f "$SITE/backend/.env" ]; then
  KEY="base64:$("$PHP" -r 'echo base64_encode(random_bytes(32));')"
  cat > "$SITE/backend/.env" <<EOF
APP_NAME="Kantong Ajaib"
APP_ENV=production
APP_KEY=$KEY
APP_DEBUG=false
APP_URL=https://$DOMAIN
APP_LOCALE=id
APP_FALLBACK_LOCALE=id

LOG_CHANNEL=stack
LOG_STACK=single
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=kantong_ajaib
DB_USERNAME=kantong_ajaib
DB_PASSWORD=

SESSION_DRIVER=database
SESSION_LIFETIME=120
SESSION_DOMAIN=$DOMAIN
SESSION_SECURE_COOKIE=true
SANCTUM_STATEFUL_DOMAINS=$DOMAIN

QUEUE_CONNECTION=database
CACHE_STORE=database
FILESYSTEM_DISK=local

MAIL_MAILER=smtp
MAIL_SCHEME=null
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=
MAIL_FROM_NAME="Kantong Ajaib"

MYSQLDUMP_PATH=/www/server/mysql/bin/mysqldump
EOF
  sudo chown hapeworld:www "$SITE/backend/.env"
  chmod 640 "$SITE/backend/.env"
  echo ".env dibuat; isi DB_PASSWORD dan MAIL_* di $SITE/backend/.env"
fi

# Nginx: root ke backend/public + aturan SPA/API (cadangan dulu, uji sebelum reload)
sudo cp -n "$VHOST" "$VHOST.bak-kantong" || true
sudo cp -n "$REWRITE" "$REWRITE.bak-kantong" || true
sudo cp "$SITE/deploy/nginx-rewrite.conf" "$REWRITE"
sudo sed -i "s#^\(\s*root \)$SITE;#\1$SITE/backend/public;#" "$VHOST"
if sudo /www/server/nginx/sbin/nginx -t 2>&1; then
  sudo /www/server/nginx/sbin/nginx -s reload
else
  echo "Uji Nginx gagal; mengembalikan"; sudo cp "$VHOST.bak-kantong" "$VHOST"; sudo cp "$REWRITE.bak-kantong" "$REWRITE"; exit 1
fi

# Cron: penjadwal Laravel (www) dan backup harian (root)
sudo tee /etc/cron.d/kantong-ajaib >/dev/null <<EOF
* * * * * www cd $SITE/backend && $PHP -d disable_functions= artisan schedule:run >/dev/null 2>&1
0 3 * * * root bash $SITE/deploy/backup-db.sh >> /www/wwwlogs/kantong-ajaib-backup.log 2>&1
EOF
sudo chmod 644 /etc/cron.d/kantong-ajaib
echo "Selesai."
