#!/usr/bin/env bash
# Run interactively as root from the Workbench Shell tab.
# Scope: back up nginx/env, configure owner login, briefly restart agsora-web,
# publish dashboard HTTPS, expand certificate, and verify renewal.
# Password is entered on /dev/tty and is never printed or passed as an argument.
# Existing database data and DNS are not modified.
set -euo pipefail
test "$(id -u)" = 0
umask 077
base=/var/www/agsora/apps/agsora
backup="/var/backups/agsora-config/dashboard-$(date +%Y%m%dT%H%M%S)"
mkdir -p "$backup"
cp -a /etc/nginx "$backup/nginx"
test -f "$base/shared/.env.production"
cp -p "$base/shared/.env.production" "$backup/env.production.before"
chmod 600 "$backup/env.production.before"
echo "DASHBOARD_CONFIG_BACKUP $backup"

python3 - <<'PY'
import getpass, json, os, pathlib, pwd, re, warnings

def read_dashboard_login():
    # Buffered read/write mode requires seeking, which terminals cannot do.
    # Separate handles work with a real controlling terminal, including SSH.
    try:
        tty_in = open('/dev/tty', 'r')
        tty_out = open('/dev/tty', 'w')
    except OSError:
        raise RuntimeError('Open Workbench Shell with an interactive terminal and run again') from None
    with tty_in, tty_out:
        tty_out.write('\nUSERNAME DASHBOARD (Enter = owner): '); tty_out.flush()
        username = tty_in.readline().strip().lower() or 'owner'
        if not re.fullmatch(r'[a-z0-9._-]{3,40}', username):
            raise RuntimeError('Username: 3-40 lowercase letters, digits, dot, underscore or dash')
        tty_out.write('Password: minimum 16 characters, use letters/digits and _!@#%+.-\n'); tty_out.flush()
        with warnings.catch_warnings():
            # Fail instead of accepting a fallback that could echo a password.
            warnings.simplefilter('error', getpass.GetPassWarning)
            password = getpass.getpass('PASSWORD DASHBOARD (hidden): ', stream=tty_out)
            confirm = getpass.getpass('REPEAT PASSWORD (hidden): ', stream=tty_out)
        if password != confirm:
            raise RuntimeError('Passwords do not match; environment has not been changed')
        if not re.fullmatch(r'[A-Za-z0-9_!@#%+.\-]{16,128}', password):
            raise RuntimeError('Password must contain 16-128 allowed characters; no spaces or $')
    return username, password

p = pathlib.Path('/var/www/agsora/apps/agsora/shared/.env.production')
if p.is_symlink():
    raise RuntimeError('Unexpected environment symlink; inspect before updating')
text = p.read_text()
existing = re.search(r'^ADMIN_PASSWORD\s*=\s*(.*)$', text, re.M)
if existing and existing.group(1).strip().strip('"').strip("'"):
    print('EXISTING_ADMIN_PASSWORD_PRESERVED')
else:
    username, password = read_dashboard_login()
    remaining = [line for line in text.splitlines() if not re.match(r'^ADMIN_(USERNAME|PASSWORD)\s*=', line)]
    content = '\n'.join(remaining).rstrip() + '\nADMIN_USERNAME=' + json.dumps(username) + '\nADMIN_PASSWORD=' + json.dumps(password) + '\n'
    temp = p.with_name('.env.production.dashboard-' + str(os.getpid()))
    fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, 'w') as f:
        f.write(content)
    account = pwd.getpwnam('agsora')
    os.chown(temp, account.pw_uid, account.pw_gid)
    os.replace(temp, p)
    print('ADMIN_LOGIN_CONFIGURED_PASSWORD_NOT_PRINTED')
os.chmod(p, 0o600)
PY

runuser -u agsora -- env -i HOME=/home/agsora USER=agsora LOGNAME=agsora PATH=/usr/bin:/bin PM2_HOME=/home/agsora/.pm2 /usr/bin/pm2 restart agsora-web --update-env
ready=0
for i in $(seq 1 25); do
    if curl --fail --silent --max-time 5 -H 'Host: dashboard.agsora.tech' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3000/ > "$backup/dashboard-login.html"; then
        if grep -q 'name="password"' "$backup/dashboard-login.html" && grep -q 'name="username"' "$backup/dashboard-login.html"; then ready=1; break; fi
    fi
    sleep 1
done
test "$ready" = 1 || { echo 'Dashboard login form not ready; inspect app before publishing'; exit 1; }
runuser -u agsora -- env -i HOME=/home/agsora USER=agsora LOGNAME=agsora PATH=/usr/bin:/bin PM2_HOME=/home/agsora/.pm2 /usr/bin/pm2 save
curl --fail --silent --show-error --output /dev/null --max-time 15 --resolve agsora.tech:443:127.0.0.1 https://agsora.tech/
echo LOGIN_FORM_AND_MAIN_WEBSITE_OK

target=/etc/nginx/sites-available/agsora-dashboard
enabled=/etc/nginx/sites-enabled/agsora-dashboard
if [ -e "$enabled" ] && [ ! -L "$enabled" ]; then echo 'Unexpected enabled regular file; inspect first'; exit 1; fi
install -d -o root -g root -m 755 /var/www/letsencrypt
cat > "$target" <<'NGINX'
server {
    listen 80;
    listen [::]:80;
    server_name dashboard.agsora.tech;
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
hook=/etc/letsencrypt/renewal-hooks/deploy/agsora-reload-nginx
install -d -o root -g root -m 755 /etc/letsencrypt/renewal-hooks/deploy
test ! -e "$hook" || cp -a "$hook" "$backup/renewal-hook.before"
cat > "$hook" <<'HOOK'
#!/bin/sh
set -eu
/usr/sbin/nginx -t
/bin/systemctl reload nginx
HOOK
chmod 755 "$hook"
certbot certonly --webroot -w /var/www/letsencrypt --cert-name agsora.tech -d agsora.tech -d www.agsora.tech -d dashboard.agsora.tech --expand --non-interactive
cat >> "$target" <<'NGINX'

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name dashboard.agsora.tech;
    server_tokens off;
    ssl_certificate /etc/letsencrypt/live/agsora.tech/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/agsora.tech/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;
    client_max_body_size 6m;
    add_header X-Robots-Tag "noindex, nofollow" always;
    access_log /var/log/nginx/agsora-dashboard-access.log;
    error_log /var/log/nginx/agsora-dashboard-error.log warn;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Connection "";
        proxy_read_timeout 60s;
        proxy_buffering off;
    }
    location ~ /\.(?!well-known/) { deny all; }
}
NGINX
nginx -t
systemctl reload nginx
curl --fail --silent --show-error --head --max-time 15 --resolve dashboard.agsora.tech:443:127.0.0.1 https://dashboard.agsora.tech/
curl --fail --silent --show-error --output /dev/null --max-time 15 --resolve agsora.tech:443:127.0.0.1 https://agsora.tech/
openssl x509 -in /etc/letsencrypt/live/agsora.tech/fullchain.pem -noout -dates -ext subjectAltName
systemctl is-active nginx pm2-agsora certbot.timer
certbot renew --cert-name agsora.tech --dry-run
echo DASHBOARD_HTTPS_LOGIN_FORM_SUCCESS
echo 'Backend Supabase/PostgreSQL integration still requires separate configuration.'
