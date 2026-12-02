#!/usr/bin/env bash
# Read-only source inventory for migration into PostgreSQL database AGSORA.
# No source/target data changes, application restart, or DNS/firewall changes.
set -euo pipefail
test "$(id -u)" = 0
umask 077
python3 - <<'PY'
import datetime, getpass, json, os, pathlib, re, subprocess, warnings

with open('/dev/tty', 'w') as tty_out:
    tty_out.write('Source: aws-0-ap-southeast-1.pooler.supabase.com:5432 / postgres\n')
    tty_out.write('User: postgres.iyyegcbitbkyonhdvggg\n')
    tty_out.write('Enter the Supabase DATABASE password, not dashboard/website login.\n'); tty_out.flush()
    with warnings.catch_warnings():
        warnings.simplefilter('error', getpass.GetPassWarning)
        password = getpass.getpass('SUPABASE DATABASE PASSWORD (hidden): ', stream=tty_out)
if not password or any(c in password for c in '\x00\r\n'):
    raise RuntimeError('Invalid password input')
env = {k:v for k,v in os.environ.items() if not k.startswith('PG')}
env.update(PGHOST='aws-0-ap-southeast-1.pooler.supabase.com', PGPORT='5432', PGDATABASE='postgres',
           PGUSER='postgres.iyyegcbitbkyonhdvggg', PGPASSWORD=password, PGCONNECT_TIMEOUT='10',
           PGSSLMODE='verify-full', PGSSLROOTCERT='/etc/ssl/certs/ca-certificates.crt',
           PGOPTIONS='-c default_transaction_read_only=on -c statement_timeout=30000')
def query(sql):
    r = subprocess.run(['psql','-X','-w','-A','-t','-v','ON_ERROR_STOP=1','-c',sql], env=env, text=True, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.replace(password, '[REDACTED]'))
    return r.stdout.strip()

source_version = query('SHOW server_version;')
tables = json.loads(query("SELECT coalesce(json_agg(t ORDER BY t.table_name),'[]'::json) FROM (SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE') t;"))
columns = json.loads(query("SELECT coalesce(json_agg(c ORDER BY c.table_name,c.ordinal_position),'[]'::json) FROM (SELECT table_name,column_name,ordinal_position,data_type,udt_name,is_nullable,column_default,is_identity,identity_generation FROM information_schema.columns WHERE table_schema='public') c;"))
views = json.loads(query("SELECT coalesce(json_agg(v),'[]'::json) FROM (SELECT viewname,definition FROM pg_views WHERE schemaname='public') v;"))
counts = {}
for t in tables:
    name=t['table_name']
    if not re.fullmatch(r'[a-z_][a-z0-9_]*',name):
        raise RuntimeError('Unexpected table identifier; inspect manually')
    counts[name] = int(query('SELECT count(*) FROM public."' + name + '";'))
extras = {}
for label, sql in {
    'auth_users': 'SELECT count(*) FROM auth.users;',
    'storage_objects': 'SELECT count(*) FROM storage.objects;',
    'storage_buckets': 'SELECT count(*) FROM storage.buckets;',
}.items():
    try: extras[label] = int(query(sql))
    except RuntimeError: extras[label] = 'not accessible; manual inventory required'

stamp=datetime.datetime.now().astimezone().strftime('%Y%m%dT%H%M%S%z')
folder=pathlib.Path('/var/backups/agsora-supabase-preflight') / stamp
folder.mkdir(parents=True, mode=0o700)
report={'target_database':'AGSORA','source_version':source_version,'public_tables':tables,'columns':columns,
        'views':views,'row_counts':counts,'additional_inventory':extras,
        'source_transaction_read_only':True,'data_migrated':False}
path=folder/'inventory.json'
with path.open('x') as f: json.dump(report,f,indent=2)
os.chmod(path,0o600)
print('SOURCE_TLS_READ_ONLY_CONNECTION_OK')
print('SOURCE_VERSION',source_version)
for name,count in counts.items(): print('TABLE',name,'ROWS',count)
for label,count in extras.items(): print('ADDITIONAL',label,count)
print('SOURCE_METADATA_REPORT',path)
print('SUPABASE_PREFLIGHT_SUCCESS_NO_DATA_MIGRATED')
PY

