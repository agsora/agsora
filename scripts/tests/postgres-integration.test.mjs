import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import pg from 'pg';
import { selectStatement, writeStatement } from '../../src/lib/database-query.ts';

test('PostgreSQL 16 schema, restricted role, JSON, upserts and conditional billing', { skip: !process.env.PG_INTEGRATION }, async () => {
  const admin = new pg.Client({ user: 'postgres', database: 'agsora_web' });
  await admin.connect();
  await admin.query('CREATE ROLE agsora_web_owner NOLOGIN; CREATE ROLE agsora_web_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE; ALTER DATABASE agsora_web OWNER TO agsora_web_owner; ALTER SCHEMA public OWNER TO agsora_web_owner; SET ROLE agsora_web_owner');
  await admin.query(await readFile(new URL('../../deploy/postgres/schema.sql', import.meta.url), 'utf8'));
  const client = new pg.Client({ user: 'agsora_web_app', database: 'agsora_web' });
  await client.connect();
  const run = (q) => client.query(q.text, q.values);
  try {
    const lead = await run(writeStatement('leads', 'POST', { name: "O'Reilly", email: 'fixture@example.invalid', phone: '123456789', description: 'Synthetic migration test', locale: 'id', followups: [{ note: 'test' }] }));
    assert.deepEqual(lead.rows[0].followups, [{ note: 'test' }]);
    const matches = await run(selectStatement('leads', 'or=(name.ilike.*Reilly*,company.ilike.*Reilly*)&order=id.desc'));
    assert.equal(matches.rowCount, 1);
    const injected = await run(selectStatement('leads', `name=eq.${encodeURIComponent("' OR 1=1 --")}`));
    assert.equal(injected.rowCount, 0);
    await run(writeStatement('site_content', 'POST', { key: 'contact', value: { email: 'one@example.invalid' } }, 'on_conflict=key'));
    await run(writeStatement('site_content', 'POST', { key: 'contact', value: { email: 'two@example.invalid' } }, 'on_conflict=key'));
    assert.equal((await run(selectStatement('site_content', 'key=eq.contact'))).rows[0].value.email, 'two@example.invalid');
    await assert.rejects(client.query('CREATE TABLE public.unauthorized(id integer)'), /permission denied/);
    await assert.rejects(client.query('CREATE DATABASE unauthorized'), /permission denied/);
    const schema = await client.query("SELECT count(*)::int AS n FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'");
    assert.equal(schema.rows[0].n, 15);

    const quote = await run(writeStatement('quotes', 'POST', { client_name: 'Fixture', client_email: 'fixture@example.invalid', items: [] }));
    const subscription = await run(writeStatement('subscriptions', 'POST', { quote_id: quote.rows[0].id, label: 'Fixture', amount: 1000, period: 'monthly', next_bill: '2026-12-01' }));
    const id = subscription.rows[0].id;
    const other = new pg.Client({ user: 'agsora_web_app', database: 'agsora_web' });
    await other.connect();
    try {
      const q = writeStatement('subscriptions', 'PATCH', { next_bill: '2027-01-01' }, `id=eq.${id}&next_bill=eq.2026-12-01`);
      const results = await Promise.all([client.query(q.text, q.values), other.query(q.text, q.values)]);
      assert.equal(results.reduce((n, r) => n + r.rowCount, 0), 1, 'only one billing worker may advance the same subscription');
    } finally { await other.end(); }
  } finally { await client.end(); await admin.end(); }
});
