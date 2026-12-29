import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHandler, createLimiter, openStore, parseRequest } from './access.mjs';

test('normalises the email and accepts "any"', () => {
  assert.deepEqual(parseRequest({ email: '  Ana@Example.com ', axis: 'any' }), { ok: true, email: 'ana@example.com', axis: null });
});

test('rejects bad email, long email, unknown axis, non objects and bots', () => {
  for (const [input, reason] of [
    [{ email: 'nope' }, 'email'],
    [{ email: `${'a'.repeat(300)}@example.com` }, 'email'],
    [{ email: 'a@example.com', axis: 'other' }, 'axis'],
    [null, 'email'],
    [{ email: 'a@example.com', website: 'x' }, 'bot'],
  ]) assert.deepEqual(parseRequest(input), { ok: false, reason });
});

test('one row per email, latest axis kept', () => {
  const store = openStore(':memory:');
  store.save('a@example.com', null);
  store.save('a@example.com', 'evals');
  assert.equal(store.list().length, 1);
  assert.equal(store.list()[0].axis, 'evals');
});

test('allows 5 requests an hour per address', () => {
  const allow = createLimiter();
  for (let i = 0; i < 5; i++) assert.equal(allow('1.1.1.1', 0), true);
  assert.equal(allow('1.1.1.1', 1), false);
  assert.equal(allow('2.2.2.2', 1), true);
  assert.equal(allow('1.1.1.1', 3_600_001), true);
});

async function serve(store, run) {
  const server = createServer(createHandler({ store, allow: createLimiter() }));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const post = (body, type = 'application/json') =>
    fetch(`http://127.0.0.1:${server.address().port}/api/access`, { method: 'POST', headers: { 'content-type': type }, body });
  try { await run(post); } finally { server.close(); }
}

test('HTTP: stores valid requests, never bots or bad input', async () => {
  const store = openStore(':memory:');
  await serve(store, async (post) => {
    assert.equal((await post(JSON.stringify({ email: 'a@example.com' }))).status, 200);
    assert.equal((await post(JSON.stringify({ email: 'b@example.com', website: 'x' }))).status, 200);
    assert.equal((await post('{not json')).status, 400);
    assert.equal((await post('email=c@example.com', 'application/x-www-form-urlencoded')).status, 415);
    assert.equal((await post(JSON.stringify({ email: 'x'.repeat(5000) }))).status, 413);
    assert.equal((await post(JSON.stringify({ email: 'd@example.com' }))).status, 200);
    assert.equal((await post(JSON.stringify({ email: 'e@example.com' }))).status, 200);
    assert.equal((await post(JSON.stringify({ email: 'f@example.com' }))).status, 429);
  });
  assert.deepEqual(store.list().map((r) => r.email), ['a@example.com', 'd@example.com', 'e@example.com']);
});

test('HTTP: a storage failure is an error, not a success', async () => {
  const broken = { save() { throw new Error('disk full'); } };
  await serve(broken, async (post) => {
    assert.equal((await post(JSON.stringify({ email: 'a@example.com' }))).status, 500);
  });
});
