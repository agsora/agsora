#!/usr/bin/env bash
set -euo pipefail
umask 077
test "$(id -un)" = agsora
base=/var/www/agsora/apps/agsora
# This file must be created only after production cutover approval.
test -f "$base/shared/auto-deploy.enabled" || exit 0
exec 7>"$base/shared/poll.lock"
flock -n 7 || exit 0
head=$(git ls-remote https://github.com/agsora/agsora.git refs/heads/master | cut -f1)
[[ "$head" =~ ^[a-f0-9]{40}$ ]] || { echo 'Could not read master'; exit 1; }
current=$(readlink -f "$base/current" || true)
test "$current" != "$base/releases/$head" || exit 0
test "$(cat "$base/shared/deploy.failed" 2>/dev/null)" != "$head" || exit 0
# Ask for this commit's check runs. GitHub's workflow run listings have missed merge commits.
payload=$(curl --fail --silent --show-error --max-time 20   -H 'Accept: application/vnd.github+json'   "https://api.github.com/repos/agsora/agsora/commits/$head/check-runs?per_page=100")
verdict=$(printf '%s' "$payload" | HEAD_SHA="$head" node -e '
let s=""; process.stdin.on("data",x=>s+=x); process.stdin.on("end",()=>{
  const required=["postgres-migration","verify","dashboard-terminal"];
  const runs=(JSON.parse(s).check_runs??[]).filter(r=>r.app?.slug==="github-actions" && r.head_sha===process.env.HEAD_SHA);
  const passed=required.every(n=>{const m=runs.filter(r=>r.name===n); return m.length>0 && m.every(r=>r.status==="completed" && r.conclusion==="success");});
  console.log(passed?"passed":"waiting");
});')
test "$verdict" = passed || { echo "Waiting for CI on ${head:0:7}"; exit 0; }
sha=$head
# A commit that failed to deploy is not retried: that would rebuild and restart every poll.
# Delete shared/deploy.failed to try the same commit again.
failed="$base/shared/deploy.failed"
if ! bash /var/www/agsora/ops/bin/deploy.sh "$sha"; then
  echo "$sha" > "$failed"
  logger -p user.err -t agsora-deploy "deploy FAILED $sha" || true
  echo "$(date +%FT%T) DEPLOY_FAILED $sha"
  exit 1
fi
rm -f "$failed"
# Proposed cron after approval: */5 * * * * /var/www/agsora/ops/bin/poll-deploy.sh
# Append stdout/stderr to ops/logs/deploy.log and include it in log rotation.
