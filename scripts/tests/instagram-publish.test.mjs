import assert from 'node:assert/strict';
import test from 'node:test';
import { isDue, publishDue } from '../../src/lib/instagram-publish.ts';

const now = Date.parse('2026-12-05T12:00:00+07:00');
const item = (over = {}) => ({ id: 1, publish_date: '2026-12-05', publish_time: '11:00:00', channel: 'Instagram', status: 'approved', auto_publish: true, publish_state: null, media_path: 'content/a.jpg', caption: 'halo', ...over });

test('only approved, scheduled Instagram items with an image are due', () => {
  assert.equal(isDue(item(), now), true);
  for (const over of [{ auto_publish: false }, { status: 'review' }, { publish_state: 'failed' }, { publish_state: 'publishing' }, { channel: 'TikTok' }, { media_path: null }, { publish_time: '12:01:00' }, { publish_date: '2026-12-04' }]) {
    assert.equal(isDue(item(over), now), false, JSON.stringify(over));
  }
});

function setup(fail) {
  const calls = [], log = [], claimed = new Set();
  const fetcher = async (url, init) => {
    const path = url.pathname.replace('/v21.0/', '');
    calls.push({ path, body: String(init.body ?? ''), url: String(url) });
    const body = path === fail ? { error: { message: 'boom' } }
      : path === '5/media' ? { id: 'c1' } : path === 'c1' ? { status_code: 'FINISHED' }
      : path === '5/media_publish' ? { id: 'm1' } : { permalink: 'https://www.instagram.com/p/z' };
    return new Response(JSON.stringify(body), { status: body.error ? 400 : 200 });
  };
  const store = {
    claim: async (id) => (claimed.has(id) ? false : (claimed.add(id), true)),
    published: async (...a) => log.push(['published', ...a]),
    failed: async (...a) => log.push(['failed', ...a]),
  };
  return { calls, log, store, options: { token: 't0ken', accountId: '5', baseUrl: 'https://example.invalid', fetcher, pause: async () => {} } };
}

test('publishes once even when run twice, and keeps the token out of URLs', async () => {
  const s = setup();
  assert.deepEqual(await publishDue([item()], s.store, s.options, now), { published: [1], failed: [] });
  assert.deepEqual(await publishDue([item()], s.store, s.options, now), { published: [], failed: [] });
  assert.equal(s.calls.filter((c) => c.path === '5/media_publish').length, 1);
  assert.match(s.calls[0].body, /image_url=https%3A%2F%2Fexample.invalid%2Fapi%2Fmedia%2Fa.jpg/);
  assert.ok(s.calls.every((c) => !c.url.includes('t0ken')));
  assert.deepEqual(s.log, [['published', 1, 'm1', 'https://www.instagram.com/p/z']]);
});

test('a failed publish is recorded with a warning to check before retrying', async () => {
  const s = setup('5/media_publish');
  assert.deepEqual(await publishDue([item()], s.store, s.options, now), { published: [], failed: [1] });
  assert.match(s.log[0][2], /Periksa Instagram/);
});
