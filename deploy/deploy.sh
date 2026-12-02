#!/usr/bin/env bash
set -euo pipefail
umask 077
test "$(id -un)" = agsora
base=/var/www/agsora/apps/agsora
sha=${1:?Usage: deploy.sh FULL_COMMIT_SHA}
[[ "$sha" =~ ^[a-f0-9]{40}$ ]] || exit 2
exec 9>"$base/shared/deploy.lock"
flock -n 9 || { echo 'Deployment already running'; exit 1; }
exec 8>"$base/shared/build.lock"
flock -n 8 || { echo 'A build is already running'; exit 1; }
test -f "$base/shared/.env.production" || { echo 'Production environment must be provisioned on server first'; exit 1; }
test "$(stat -c %a "$base/shared/.env.production")" = 600 || { echo 'Environment must have mode 600'; exit 1; }
git -C "$base/repository" fetch origin master
git -C "$base/repository" merge-base --is-ancestor "$sha" origin/master
release="$base/releases/$sha"
if [ ! -e "$release" ]; then
  mkdir "$release"
  git -C "$base/repository" archive "$sha" | tar -x -C "$release"
fi
if [ ! -f "$release/.build-success" ]; then
  if [ ! -e "$release/.env.production" ] && [ ! -L "$release/.env.production" ]; then
    ln -s "$base/shared/.env.production" "$release/.env.production"
  fi
  (cd "$release"; export NEXT_TELEMETRY_DISABLED=1 NODE_OPTIONS=--max-old-space-size=1536; nice -n 10 npm ci --no-audit --no-fund; nice -n 10 npm run build)
  touch "$release/.build-success"
fi
# Do not promote the initial diagnostic build that had no production environment.
test -L "$release/.env.production" || { echo 'Diagnostic release has no environment; use a new reviewed commit'; exit 1; }
old=''
if [ -L "$base/current" ]; then old=$(readlink -f "$base/current"); fi
snapshot="/var/www/agsora/ops/snapshots/deploy-$(date +%Y%m%dT%H%M%S)"
mkdir -p "$snapshot"
test ! -f "$HOME/.pm2/dump.pm2" || cp -p "$HOME/.pm2/dump.pm2" "$snapshot/dump.pm2"
printf '%s\n' "$old" > "$snapshot/previous-release"
status() {
  curl --silent --output /dev/null --max-time 5 -H 'Host: agsora.tech' -H 'X-Forwarded-Proto: https' -w '%{http_code}' "http://127.0.0.1:3000$1"
}
# True when the process PM2 runs was started from the given release directory.
running_from() {
  local pid
  pid=$(pm2 pid agsora-web) || return
  [ -n "$pid" ] && [ "$pid" != 0 ] && [ "$(readlink -f "/proc/$pid/cwd")" = "$1" ]
}
health() {
  for attempt in $(seq 1 30); do
    # /api/blog-stats reads the database, so a broken connection fails here too.
    if running_from "$1" && [ "$(status /)" = 200 ] && [ "$(status /api/blog-stats)" = 200 ]; then return 0; fi
    sleep 2
  done
  return 1
}
activate() {
  ln -s "$1" "$base/current.next" || return
  mv -Tf "$base/current.next" "$base/current" || return
  # PM2 keeps the old script and cwd on restart, so drop the process entry and start it again.
  pm2 delete agsora-web >/dev/null 2>&1 || true
  AGSORA_RELEASE="$1" pm2 start /var/www/agsora/ops/templates/ecosystem.config.cjs --only agsora-web
}
if ! activate "$release" || ! health "$release"; then
  echo 'Health check failed; attempting application rollback'
  if [ -n "$old" ] && [ -d "$old" ] && activate "$old" && health "$old"; then
    pm2 save; echo "ROLLED_BACK $old"
  else
    echo 'Rollback did not pass the health check; inspect the server now'
  fi
  exit 1
fi
if [ -n "$old" ] && [ "$old" != "$release" ]; then
  ln -s "$old" "$base/previous.next"; mv -Tf "$base/previous.next" "$base/previous"
fi
pm2 save
echo "DEPLOY_SUCCESS $sha"
# No data migrations or release deletion are performed here.
