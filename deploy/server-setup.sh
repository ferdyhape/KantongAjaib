#!/usr/bin/env bash
# Run once on the server (safe to repeat): prepares folders, permissions, .env, Nginx rewrite and cron.
# Usage: DOMAIN=app.example.com bash deploy/server-setup.sh
# Optional overrides: SITE, PHP, VHOST, REWRITE, DEPLOY_OWNER (defaults to the current user), WEB_GROUP.
# Only touches the site for $DOMAIN; other sites are left alone.
set -euo pipefail

DOMAIN="${DOMAIN:?Set DOMAIN to the site's domain, e.g. DOMAIN=app.example.com}"
SITE="${SITE:-/www/wwwroot/$DOMAIN}"
PHP="${PHP:-/www/server/php/83/bin/php}"
VHOST="${VHOST:-/www/server/panel/vhost/nginx/$DOMAIN.conf}"
REWRITE="${REWRITE:-/www/server/panel/vhost/rewrite/$DOMAIN.conf}"
OWNER="${DEPLOY_OWNER:-$(id -un)}"
WEB_GROUP="${WEB_GROUP:-www}"

# Owner is the deploy user, group is the PHP-FPM group; root-owned .user.ini is left alone.
sudo chown "$OWNER:$WEB_GROUP" "$SITE"
sudo chmod 2775 "$SITE"
for d in backend backend/storage backend/bootstrap/cache deploy; do
  mkdir -p "$SITE/$d"
done
for d in app/public framework/cache/data framework/sessions framework/views logs; do
  mkdir -p "$SITE/backend/storage/$d"
done
sudo chown -R "$OWNER:$WEB_GROUP" "$SITE/backend" "$SITE/deploy"
sudo chmod -R g+rwX "$SITE/backend/storage" "$SITE/backend/bootstrap/cache"
sudo find "$SITE/backend" "$SITE/deploy" -type d -exec chmod 2775 {} +

# Production .env (only if missing)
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
  sudo chown "$OWNER:$WEB_GROUP" "$SITE/backend/.env"
  chmod 640 "$SITE/backend/.env"
  echo ".env created; fill in DB_PASSWORD and MAIL_* in $SITE/backend/.env"
fi

# Nginx: root to backend/public + SPA/API rules (back up first, test before reload)
sudo cp -n "$VHOST" "$VHOST.bak-kantong" || true
sudo cp -n "$REWRITE" "$REWRITE.bak-kantong" || true
sudo cp "$SITE/deploy/nginx-rewrite.conf" "$REWRITE"
sudo sed -i "s#^\(\s*root \)$SITE;#\1$SITE/backend/public;#" "$VHOST"
if sudo /www/server/nginx/sbin/nginx -t 2>&1; then
  sudo /www/server/nginx/sbin/nginx -s reload
else
  echo "Nginx test failed; restoring"; sudo cp "$VHOST.bak-kantong" "$VHOST"; sudo cp "$REWRITE.bak-kantong" "$REWRITE"; exit 1
fi

# Cron: Laravel scheduler (www) and daily backup (root)
sudo tee /etc/cron.d/kantong-ajaib >/dev/null <<EOF
* * * * * www cd $SITE/backend && $PHP -d disable_functions= artisan schedule:run >/dev/null 2>&1
0 3 * * * root bash $SITE/deploy/backup-db.sh >> /www/wwwlogs/kantong-ajaib-backup.log 2>&1
EOF
sudo chmod 644 /etc/cron.d/kantong-ajaib
echo "Done."
