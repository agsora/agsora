#!/usr/bin/env bash
# Restores the newest backup into a throwaway PostgreSQL cluster (no TCP, removed
# afterwards) and compares row counts with the live database. Run as agsora.
set -euo pipefail
umask 077
test "$(id -un)" = agsora
dest=/var/www/agsora/ops/backups/agsora-web
bin=/usr/lib/postgresql/16/bin
latest=$(find "$dest" -mindepth 1 -maxdepth 1 -type d -name '2*' | sort | tail -1)
test -n "$latest"
(cd "$latest" && sha256sum --quiet -c SHA256SUMS)

tmp=$(mktemp -d /tmp/agsora-restore.XXXXXX)
trap '"$bin/pg_ctl" -D "$tmp/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
"$bin/initdb" -D "$tmp/data" -U postgres --auth=trust > /dev/null
"$bin/pg_ctl" -D "$tmp/data" -o "-k $tmp -p 5499 -c listen_addresses=''" -l "$tmp/log" -w start > /dev/null
scratch=(-h "$tmp" -p 5499 -U postgres)
psql -X -q -v ON_ERROR_STOP=1 "${scratch[@]}" -d postgres \
  -c 'CREATE ROLE agsora_web_owner NOLOGIN' -c 'CREATE ROLE agsora_web_app LOGIN' \
  -c 'CREATE ROLE agsora_web_migrator' -c 'CREATE DATABASE agsora_web OWNER agsora_web_owner'
pg_restore "${scratch[@]}" -d agsora_web --exit-on-error --single-transaction "$latest/db.dump"

tables=$(psql -X -A -t "${scratch[@]}" -d agsora_web -c "select tablename from pg_tables where schemaname = 'public' order by 1")
bad=0 total=0
for t in $tables; do
  total=$((total + 1))
  restored=$(psql -X -A -t "${scratch[@]}" -d agsora_web -c "select count(*) from public.$t")
  live=$(PGPASSFILE=/home/agsora/.config/agsora/agsora-web.pgpass psql -X -A -t -w -h 127.0.0.1 -U agsora_web_app -d agsora_web -c "select count(*) from public.$t")
  if [ "$restored" != "$live" ]; then echo "BEDA $t backup=$restored live=$live"; bad=1; fi
  [ "$restored" = 0 ] || echo "  $t $restored baris"
done
mkdir "$tmp/files"
tar -C "$tmp/files" -xzf "$latest/files.tar.gz"
echo "file privat dipulihkan: $(find "$tmp/files" -type f | wc -l)"
[ "$total" = 15 ] && [ "$bad" = 0 ] || { echo "RESTORE_TEST_FAILED (tabel: $total)"; exit 1; }
echo "RESTORE_TEST_OK $(basename "$latest") $total tabel"
