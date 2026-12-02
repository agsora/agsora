#!/usr/bin/env bash
set -euo pipefail
umask 077
test "$(id -un)" = agsora
base=/var/www/agsora/apps/agsora
# This file must be created only after production cutover approval.
test -f "$base/shared/auto-deploy.enabled" || exit 0
exec 7>"$base/shared/poll.lock"
flock -n 7 || exit 0
payload=$(curl --fail --silent --show-error --max-time 20 \
  -H 'Accept: application/vnd.github+json' \
  'https://api.github.com/repos/agsora/agsora/actions/workflows/ecs-production.yml/runs?branch=master&status=success&event=push&per_page=1')
sha=$(printf '%s' "$payload" | node -e '
let s=""; process.stdin.on("data",x=>s+=x); process.stdin.on("end",()=>{
  const r=JSON.parse(s).workflow_runs?.[0];
  if(!r || r.event!=="push" || r.head_branch!=="master" || r.status!=="completed" || r.conclusion!=="success" || r.repository?.full_name!=="agsora/agsora" || !/^[a-f0-9]{40}$/.test(r.head_sha)) process.exit(1);
  console.log(r.head_sha);
});')
head=$(git ls-remote https://github.com/agsora/agsora.git refs/heads/master | cut -f1)
test "$sha" = "$head" || { echo 'Current master has not passed CI'; exit 0; }
current=$(readlink -f "$base/current" || true)
test "$current" != "$base/releases/$sha" || exit 0
# A commit that failed to deploy is not retried: that would rebuild and restart every poll.
# Delete shared/deploy.failed to try the same commit again.
failed="$base/shared/deploy.failed"
test "$(cat "$failed" 2>/dev/null)" != "$sha" || exit 0
if ! bash /var/www/agsora/ops/bin/deploy.sh "$sha"; then
  echo "$sha" > "$failed"
  logger -p user.err -t agsora-deploy "deploy FAILED $sha" || true
  echo "$(date +%FT%T) DEPLOY_FAILED $sha"
  exit 1
fi
rm -f "$failed"
# Proposed cron after approval: */5 * * * * /var/www/agsora/ops/bin/poll-deploy.sh
# Append stdout/stderr to ops/logs/deploy.log and include it in log rotation.
