#!/usr/bin/env bash
# Asks the running app to publish due calendar items to Instagram. Run by the
# agsora crontab every 5 minutes. The secret is passed on stdin, so it does not
# show up in the process list.
set -euo pipefail
test "$(id -un)" = agsora
env_file=/var/www/agsora/apps/agsora/shared/.env.production
secret=$(sed -n 's/^CRON_SECRET="\{0,1\}\([A-Za-z0-9_-]\{32,\}\)"\{0,1\}$/\1/p' "$env_file" | tail -n 1)
test -n "$secret" || { echo "$(date +%FT%T) CRON_SECRET belum diisi"; exit 1; }
reply=$(printf 'header = "Authorization: Bearer %s"\n' "$secret" |
  curl -sS --max-time 150 -K - -H 'Host: agsora.tech' -H 'X-Forwarded-Proto: https' \
    -w ' HTTP %{http_code}' http://127.0.0.1:3000/api/cron/publish-content)
# Stay quiet when there was nothing to do.
case "$reply" in
  '{"published":[],"failed":[]} HTTP 200') ;;
  *) echo "$(date +%FT%T) $reply" ;;
esac
