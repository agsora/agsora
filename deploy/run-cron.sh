#!/usr/bin/env bash
# Runs one of the app's protected scheduled jobs from the agsora crontab, in place
# of the former Vercel Cron. The secret is passed on stdin, so it does not show up
# in the process list. Every run is logged.
#
#   run-cron.sh indexnow | ads-sync | invoice-reminders
#
# Server crontab (WIB), same times as vercel.json:
#   0 8 * * *  run-cron.sh indexnow
#   5 8 * * *  run-cron.sh ads-sync
#   0 9 * * *  run-cron.sh invoice-reminders   (emails clients with unpaid invoices)
set -euo pipefail
case "${1:-}" in
  indexnow) path=/api/indexnow ;;
  ads-sync) path=/api/ads/sync ;;
  invoice-reminders) path=/api/cron/invoice-reminders ;;
  *) echo "usage: $0 indexnow|ads-sync|invoice-reminders" >&2; exit 2 ;;
esac
env_file=${ENV_FILE:-/var/www/agsora/apps/agsora/shared/.env.production}
base=${APP_URL:-http://127.0.0.1:3000}
secret=$(sed -n 's/^CRON_SECRET="\{0,1\}\([A-Za-z0-9_-]\{32,\}\)"\{0,1\}\r\{0,1\}$/\1/p' "$env_file" | tail -n 1)
test -n "$secret" || { echo "$(date +%FT%T) $1 GAGAL: CRON_SECRET belum diisi"; exit 1; }
body=$(mktemp)
trap 'rm -f "$body"' EXIT
code=$(printf 'header = "Authorization: Bearer %s"\n' "$secret" |
  curl -sS --max-time 150 -K - -o "$body" -w '%{http_code}' \
    -H 'Host: agsora.tech' -H 'X-Forwarded-Proto: https' "$base$path") || code=000
echo "$(date +%FT%T) $1 HTTP $code $(head -c 600 "$body")"
if [ "$code" != 200 ]; then
  logger -p user.err -t agsora-cron "$1 failed with HTTP $code" 2>/dev/null || true
  exit 1
fi
