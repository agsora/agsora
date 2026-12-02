import assert from 'node:assert/strict';
import test from 'node:test';
import { selectStatement, writeStatement } from '../../src/lib/database-query.ts';

test('date ranges keep repeated filter keys and timestamp milliseconds', () => {
  const q = selectStatement('invoices', 'select=id,amount&paid_at=gte.2026-01-01T00:00:00.123Z&paid_at=lt.2027-01-01&status=eq.paid&order=paid_at.desc&limit=200');
  assert.match(q.text, /"paid_at" >= \$1 AND "paid_at" < \$2 AND "status" = \$3/);
  assert.deepEqual(q.values, ['2026-01-01T00:00:00.123Z', '2027-01-01', 'paid', 200]);
});
test('search values are parameters even when they contain SQL syntax', () => {
  const value = "x' OR 1=1 --";
  const q = selectStatement('leads', `or=(name.ilike.*${encodeURIComponent(value)}*,email.ilike.*${encodeURIComponent(value)}*)&assigned_to=not.is.null`);
  assert.ok(!q.text.includes(value));
  assert.equal(q.values[0], `%${value}%`);
  assert.equal(q.values[1], `%${value}%`);
  assert.match(q.text, /NOT \("assigned_to" IS NULL\)/);
});
test('JSON arrays are sent as JSON rather than PostgreSQL arrays', () => {
  const history = [{ note: 'customer follow-up', at: '2026-12-02' }];
  const q = writeStatement('leads', 'PATCH', { followups: history }, 'id=eq.12&assigned_to=eq.3');
  assert.match(q.text, /"followups" = \$1::jsonb/);
  assert.deepEqual(q.values, [JSON.stringify(history), '12', '3']);
});
test('upserts preserve the existing conflict key and update all supplied fields', () => {
  const q = writeStatement('site_content', 'POST', { key: 'contact', value: { phone: '123' } }, 'on_conflict=key');
  assert.match(q.text, /ON CONFLICT \("key"\) DO UPDATE SET "value" = EXCLUDED\."value"/);
  assert.deepEqual(q.values, ['contact', '{"phone":"123"}']);
});
test('unsafe identifiers, unrestricted writes and invalid pagination fail closed', () => {
  assert.throws(() => selectStatement('pg_authid'));
  assert.throws(() => selectStatement('leads', 'select=id;drop table leads'));
  assert.throws(() => selectStatement('leads', 'limit=99999999'));
  assert.throws(() => writeStatement('leads', 'DELETE', undefined));
  assert.throws(() => writeStatement('leads', 'PATCH', { name: 'x' }));
  assert.throws(() => writeStatement('blog_view_stats', 'POST', { slug: 'x' }));
});
