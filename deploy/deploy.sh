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
health() {
  for attempt in $(seq 1 30); do
    if [ "$(curl --silent --output /dev/null --max-time 5 -H 'Host: agsora.tech' -H 'X-Forwarded-Proto: https' -w '%{http_code}' http://127.0.0.1:3000/)" = 200 ]; then return 0; fi
    sleep 2
  done
  return 1
}
activate() {
  ln -s "$1" "$base/current.next" || return
  mv -Tf "$base/current.next" "$base/current" || return
  AGSORA_RELEASE="$1" pm2 startOrRestart /var/www/agsora/ops/templates/ecosystem.config.cjs --only agsora-web --update-env
}
if ! activate "$release" || ! health; then
  echo 'Health check failed; attempting application rollback'
  if [ -n "$old" ] && [ -d "$old" ]; then activate "$old"; health; pm2 save; else pm2 stop agsora-web; fi
  exit 1
fi
if [ -n "$old" ] && [ "$old" != "$release" ]; then
  ln -s "$old" "$base/previous.next"; mv -Tf "$base/previous.next" "$base/previous"
fi
pm2 save
echo "DEPLOY_SUCCESS $sha"
# No data migrations or release deletion are performed here.
