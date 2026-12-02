import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchInstagramReport } from '../../src/lib/instagram-api.ts';

const TOKEN = 'fixture-token';
function fake(overrides = {}) {
  const seen = [];
  const answers = {
    'me/accounts': { data: [{}, { instagram_business_account: { id: '123' } }] },
    '123': { username: 'agsora', name: 'AGSORA', followers_count: 10, media_count: 2 },
    '123/insights?reach': { data: [{ name: 'reach', values: [{ end_time: '2026-12-01T07:00:00+0000', value: 5 }] }] },
    '123/insights?total': { data: [{ name: 'accounts_engaged', total_value: { value: 3 } }, { name: 'total_interactions', total_value: { value: 7 } }] },
    '123/media': { data: [{ id: '9', caption: 'x'.repeat(300), media_type: 'VIDEO', media_product_type: 'REELS', permalink: 'javascript:alert(1)', timestamp: '2026-12-01T00:00:00+0000', like_count: 4, comments_count: 1 }] },
    '9/insights': { data: [{ name: 'reach', values: [{ value: 8 }] }, { name: 'saved', values: [{ value: 0 }] }] },
    ...overrides,
  };
  const fetcher = async (url, init) => {
    seen.push({ url: String(url), auth: init.headers.Authorization });
    let key = url.pathname.replace('/v21.0/', '');
    if (key === '123/insights') key += url.searchParams.get('metric') === 'reach' ? '?reach' : '?total';
    const body = answers[key] ?? { error: { message: `unknown ${key}` } };
    return new Response(JSON.stringify(body), { status: body.error ? 400 : 200 });
  };
  return { fetcher, seen };
}

test('finds the linked account and keeps the token out of URLs', async () => {
  const { fetcher, seen } = fake();
  const r = await fetchInstagramReport({ token: TOKEN, days: 7 }, fetcher);
  assert.equal(r.username, 'agsora');
  assert.deepEqual(r.reachByDay, [{ day: '2026-12-01', value: 5 }]);
  assert.deepEqual(r.totals, { engaged: 3, interactions: 7 });
  assert.equal(r.posts[0].kind, 'Reels');
  assert.equal(r.posts[0].reach, 8);
  assert.equal(r.posts[0].saved, 0);
  assert.equal(r.posts[0].shares, null);
  assert.equal(r.posts[0].caption.length, 140);
  assert.equal(r.posts[0].permalink, null);
  assert.deepEqual(r.warnings, []);
  assert.ok(seen.every((c) => c.auth === `Bearer ${TOKEN}` && !c.url.includes(TOKEN) && c.url.startsWith('https://graph.facebook.com/')));
});

test('a refused metric blanks only that section', async () => {
  const { fetcher } = fake({ '123/insights?total': { error: { message: '(#10) permission' } }, '9/insights': { error: { message: 'not supported' } } });
  const r = await fetchInstagramReport({ token: TOKEN, accountId: '123', days: 28 }, fetcher);
  assert.deepEqual(r.totals, { engaged: null, interactions: null });
  assert.equal(r.posts.length, 1);
  assert.equal(r.posts[0].reach, null);
  assert.equal(r.warnings.length, 2);
});

test('fails clearly without a linked account and rejects a non-numeric id', async () => {
  await assert.rejects(fetchInstagramReport({ token: TOKEN, days: 7 }, fake({ 'me/accounts': { data: [] } }).fetcher), /tertaut/);
  await assert.rejects(fetchInstagramReport({ token: TOKEN, accountId: '../me', days: 7 }, fake().fetcher), /angka/);
});
