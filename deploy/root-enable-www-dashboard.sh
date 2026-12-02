#!/usr/bin/env bash
# Root scope: back up nginx, add www.dashboard redirect, expand the existing
# certificate to four names, reload nginx, and verify renewal. No app restart.
set -euo pipefail
test "$(id -u)" = 0
umask 077
curl --fail --silent --show-error --output /dev/null --max-time 15 --resolve dashboard.agsora.tech:443:127.0.0.1 https://dashboard.agsora.tech/
test -x /etc/letsencrypt/renewal-hooks/deploy/agsora-reload-nginx || { echo 'Existing nginx renewal hook missing; inspect before proceeding'; exit 1; }
backup="/var/backups/agsora-config/www-dashboard-$(date +%Y%m%dT%H%M%S)"
mkdir -p "$backup"
cp -a /etc/nginx "$backup/nginx"
echo "NGINX_BACKUP $backup"
target=/etc/nginx/sites-available/agsora-www-dashboard
enabled=/etc/nginx/sites-enabled/agsora-www-dashboard
if [ -e "$enabled" ] && [ ! -L "$enabled" ]; then echo 'Unexpected enabled regular file; inspect first'; exit 1; fi
install -d -o root -g root -m 755 /var/www/letsencrypt
cat > "$target" <<'NGINX'
server {
    listen 80;
    listen [::]:80;
    server_name www.dashboard.agsora.tech;
    server_tokens off;
    location ^~ /.well-known/acme-challenge/ {
        root /var/www/letsencrypt;
        default_type text/plain;
    }
    location / { return 301 https://dashboard.agsora.tech$request_uri; }
}
NGINX
chmod 644 "$target"
ln -sfn "$target" "$enabled"
nginx -t
systemctl reload nginx
certbot certonly --webroot -w /var/www/letsencrypt --cert-name agsora.tech -d agsora.tech -d www.agsora.tech -d dashboard.agsora.tech -d www.dashboard.agsora.tech --expand --non-interactive
cat >> "$target" <<'NGINX'

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name www.dashboard.agsora.tech;
    server_tokens off;
    ssl_certificate /etc/letsencrypt/live/agsora.tech/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/agsora.tech/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    add_header X-Robots-Tag "noindex, nofollow" always;
    return 301 https://dashboard.agsora.tech$request_uri;
}
NGINX
nginx -t
systemctl reload nginx
curl --fail --silent --show-error --head --max-time 15 --resolve www.dashboard.agsora.tech:443:127.0.0.1 'https://www.dashboard.agsora.tech/admin/leads?source=alias-check'
curl --fail --silent --show-error --output /dev/null --max-time 15 --resolve dashboard.agsora.tech:443:127.0.0.1 https://dashboard.agsora.tech/
curl --fail --silent --show-error --output /dev/null --max-time 15 --resolve agsora.tech:443:127.0.0.1 https://agsora.tech/
openssl x509 -in /etc/letsencrypt/live/agsora.tech/fullchain.pem -noout -dates -ext subjectAltName
systemctl is-active nginx pm2-agsora certbot.timer
certbot renew --cert-name agsora.tech --dry-run
echo WWW_DASHBOARD_HTTPS_REDIRECT_SUCCESS
