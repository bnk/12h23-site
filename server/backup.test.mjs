import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openStore } from './access.mjs';
import { expired, runBackup } from './backup.mjs';

const day = (n) => new Date(Date.UTC(2027, 0, 1) + n * 86_400_000).toISOString().slice(0, 10);

test('after a year of daily copies: 7 days, plus the first of each month for 6 months', () => {
  let files = [];
  for (let n = 0; n < 380; n++) {
    files.push(`access-${day(n)}.db`);
    const gone = new Set(expired(files, day(n)));
    files = files.filter((f) => !gone.has(f));
  }
  // dernier jour simulé : 2028-01-15
  assert.deepEqual(files.map((f) => f.slice(7, 17)), [
    '2027-07-01', '2027-08-01', '2027-09-01', '2027-10-01', '2027-11-01', '2027-12-01', '2028-01-01',
    '2028-01-09', '2028-01-10', '2028-01-11', '2028-01-12', '2028-01-13', '2028-01-14', '2028-01-15',
  ]);
});

test('ignores files that are not copies', () => {
  assert.deepEqual(expired(['notes.txt', 'access.db'], '2027-06-01'), []);
});

test('copies the base and removes addresses older than 3 years everywhere', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bk-'));
  const path = join(dir, 'access.db');
  const store = openStore(path);
  store.save('old@example.com', null, new Date('2026-01-01T00:00:00Z'));
  store.save('new@example.com', 'evals', new Date('2028-06-01T00:00:00Z'));
  runBackup(path, new Date('2028-12-30T03:00:00Z'));
  runBackup(path, new Date('2029-01-02T03:00:00Z'));
  assert.deepEqual(readdirSync(join(dir, 'backups')).sort(), ['access-2028-12-30.db', 'access-2029-01-02.db']);
  for (const file of [path, join(dir, 'backups', 'access-2028-12-30.db'), join(dir, 'backups', 'access-2029-01-02.db')]) {
    assert.deepEqual(openStore(file).list().map((r) => r.email), ['new@example.com'], file);
  }
});

test('a new request from the same address restarts the 3 years', () => {
  const store = openStore(':memory:');
  store.save('a@example.com', null, new Date('2026-01-01T00:00:00Z'));
  store.save('a@example.com', null, new Date('2028-01-01T00:00:00Z'));
  store.purge(new Date('2029-06-01T00:00:00Z'));
  assert.equal(store.list().length, 1);
});
