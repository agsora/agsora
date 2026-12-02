#!/usr/bin/env bash
# One-way copy of the application tables from Supabase into an EMPTY agsora_web
# database that already has schema.sql applied. The source is only read.
# The target load is one transaction: it either fully succeeds or changes nothing.
#
# Run on the server as root, with writes to the source stopped:
#   bash copy-data.sh
# SRC_CONN and DST_PSQL can be overridden for a rehearsal.
set -euo pipefail
umask 077

SRC_CONN=${SRC_CONN:-"host=aws-0-ap-southeast-1.pooler.supabase.com port=5432 dbname=postgres user=postgres.iyyegcbitbkyonhdvggg sslmode=verify-full sslrootcert=/root/supabase-ca.crt connect_timeout=10"}
DST_PSQL=${DST_PSQL:-"sudo -u postgres psql -d agsora_web"}
OUT=${OUT:-"${HOME}/agsora-cutover-$(date +%Y%m%dT%H%M%S)"}

# Parents before children (foreign keys).
TABLES="sales_users jobs candidates agents leads quotes subscriptions invoices documents expenses agent_payouts blog_views content_items site_content ad_insights"
SETTINGS="SET TimeZone = 'UTC'; SET DateStyle = 'ISO, YMD'; SET client_encoding = 'UTF8';"

if [ -z "${PGPASSWORD:-}" ] && [ -t 0 ]; then
  read -rsp "Password DATABASE Supabase (tersembunyi): " SRC_PASSWORD; echo
else
  SRC_PASSWORD=${PGPASSWORD:-}
fi
unset PGPASSWORD

src() { PGPASSWORD="$SRC_PASSWORD" psql -X -q -A -t -v ON_ERROR_STOP=1 -d "$SRC_CONN" "$@" | tr -d '\r'; }
dst() { $DST_PSQL -X -q -A -t -v ON_ERROR_STOP=1 "$@" | tr -d '\r'; }
src_sql() { src <<<"$SETTINGS BEGIN READ ONLY; $1; COMMIT;"; }
dst_sql() { dst <<<"$SETTINGS $1;"; }
fail() { echo "BATAL: $1" >&2; exit 1; }

COLUMNS_SQL="SELECT table_name || '.' || column_name || ' ' || udt_name FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = ANY (string_to_array('$TABLES', ' ')) ORDER BY 1"

mkdir -p "$OUT"
echo "1/5 Membandingkan kolom sumber dan tujuan"
src_sql "$COLUMNS_SQL" > "$OUT/columns-source.txt"
dst_sql "$COLUMNS_SQL" > "$OUT/columns-target.txt"
diff "$OUT/columns-source.txt" "$OUT/columns-target.txt" || fail "kolom berbeda (< sumber, > tujuan)"

# A source table that is not in the list would be silently left behind.
extra=$(src_sql "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
  AND NOT table_name = ANY (string_to_array('$TABLES', ' '))")
[ -z "$extra" ] || fail "tabel sumber di luar daftar: $extra"

echo "2/5 Memastikan tujuan kosong"
for t in $TABLES; do
  [ "$(dst_sql "SELECT count(*) FROM public.$t")" = 0 ] || fail "tabel tujuan $t sudah berisi data"
done

column_list() {
  dst_sql "SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = '$1'"
}
# Row count plus a checksum of every value, independent of row order.
fingerprint_sql() {
  echo "SELECT count(*) || ' ' || md5(coalesce(string_agg(r, E'\n' ORDER BY r COLLATE \"C\"), '')) FROM (SELECT ROW($2)::text AS r FROM public.$1) s"
}

echo "3/5 Mengekspor dari sumber (hanya membaca)"
for t in $TABLES; do
  cols=$(column_list "$t")
  src_sql "COPY (SELECT $cols FROM public.$t) TO STDOUT" > "$OUT/$t.copy"
done

echo "4/5 Memuat ke agsora_web dalam satu transaksi"
{
  echo "$SETTINGS"
  echo "BEGIN;"
  echo "SET LOCAL ROLE agsora_web_owner;"
  for t in $TABLES; do
    echo "COPY public.$t ($(column_list "$t")) FROM STDIN;"
    cat "$OUT/$t.copy"
    echo '\.'
  done
  # Continue numbering where the source left off, including deleted ids.
  for t in $TABLES; do
    seq_name=$(dst_sql "SELECT pg_get_serial_sequence('public.$t', column_name) FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = '$t' AND column_name = 'id' AND is_identity = 'YES'")
    [ -n "$seq_name" ] || continue
    last=$(src_sql "SELECT coalesce(last_value, 0) FROM pg_sequences WHERE schemaname || '.' || sequencename = '$seq_name'")
    echo "SELECT setval('$seq_name', greatest(${last:-0}, coalesce(max(id), 0), 1), greatest(${last:-0}, coalesce(max(id), 0)) > 0) FROM public.$t;"
  done
  echo "COMMIT;"
} | dst > /dev/null

echo "5/5 Memverifikasi isi"
bad=0
for t in $TABLES; do
  cols=$(column_list "$t")
  a=$(src_sql "$(fingerprint_sql "$t" "$cols")")
  b=$(dst_sql "$(fingerprint_sql "$t" "$cols")")
  if [ "$a" = "$b" ]; then echo "  OK    $t ${a%% *} baris"; else echo "  BEDA  $t sumber=${a%% *} tujuan=${b%% *}"; bad=1; fi
done
[ "$bad" = 0 ] || fail "verifikasi gagal. Jangan cutover."
echo "SALIN_DATA_BERHASIL. Cadangan ekspor (berisi data pribadi, simpan aman): $OUT"
