#!/usr/bin/env bash
# Daily backup of the agsora_web database and the private files, run as agsora.
# Nothing is ever deleted here. The copies stay on this server: they protect
# against mistakes and bad data, not against losing the server.
set -Eeuo pipefail
umask 077
test "$(id -un)" = agsora
dest=/var/www/agsora/ops/backups/agsora-web
files=/var/www/agsora/apps/agsora/shared/private
export PGPASSFILE=/home/agsora/.config/agsora/agsora-web.pgpass
db=(-h 127.0.0.1 -U agsora_web_app -w -d agsora_web)
trap 'logger -p user.err -t agsora-backup "backup FAILED" || true; echo "$(date +%FT%T) BACKUP_FAILED"' ERR

mkdir -p "$dest"
exec 9>"$dest/.lock"
flock -n 9 || { echo 'A backup is already running'; exit 1; }
stamp=$(date +%Y%m%dT%H%M%S)
work="$dest/.partial-$stamp"
mkdir "$work"

# This role reads through row level security. A table without its allow-all
# policy would be dumped empty without any error, so refuse to continue.
hidden=$(psql -X -A -t -v ON_ERROR_STOP=1 "${db[@]}" -c "select count(*) from pg_tables t
  where t.schemaname = 'public' and t.rowsecurity and not exists (select 1 from pg_policies p
    where p.schemaname = t.schemaname and p.tablename = t.tablename and p.qual = 'true' and 'agsora_web_app' = any(p.roles))")
[ "$hidden" = 0 ]

pg_dump "${db[@]}" -Fc --enable-row-security -f "$work/db.dump"
pg_restore --list "$work/db.dump" > /dev/null
tar -C "$files" -czf "$work/files.tar.gz" .
(cd "$work" && sha256sum db.dump files.tar.gz > SHA256SUMS)
mv "$work" "$dest/$stamp"
echo "$(date +%FT%T) BACKUP_OK $stamp $(du -sh "$dest/$stamp" | cut -f1)"
