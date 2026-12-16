import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  API_URL,
  clearSnapshotCache,
  fetchSnapshot,
  getSnapshot,
  monthRange,
} from '../src/monarch.js';
import { installFakeApi } from './helpers.js';

let api;
beforeEach(() => {
  clearSnapshotCache();
  api = installFakeApi();
});
afterEach(() => api.restore());

test('monthRange gives the first and last day of the month', () => {
  assert.deepEqual(monthRange(new Date('2026-02-10T12:00:00Z')), {
    startDate: '2026-02-01',
    endDate: '2026-02-28',
  });
});

test('fetchSnapshot computes net worth and cash flow, skipping hidden and closed accounts', async () => {
  const snapshot = await fetchSnapshot('tok');
  assert.deepEqual(
    snapshot.accounts.map((a) => a.id),
    ['100', '101'],
  );
  assert.equal(snapshot.assets, 1500.5);
  assert.equal(snapshot.liabilities, 500);
  assert.equal(snapshot.netWorth, 1000.5);
  assert.equal(snapshot.income, 4000);
  assert.equal(snapshot.expenses, 2500);
  assert.equal(snapshot.savings, 1500);
  assert.equal(snapshot.savingsRate, 37.5);
  assert.equal(api.state.calls[0].url, API_URL);
  assert.equal(api.state.calls[0].headers.Authorization, 'Token tok');
});

test('a missing token fails without any request', async () => {
  await assert.rejects(fetchSnapshot(''), /token is missing/);
  assert.equal(api.state.calls.length, 0);
});

test('a refused token gives a clear error that never contains the token', async () => {
  api.state.status = 401;
  await assert.rejects(fetchSnapshot('secret-value'), (err) => {
    assert.match(err.message, /refused the token/);
    assert.ok(!err.message.includes('secret-value'));
    return true;
  });
});

test('a server error is reported with its status', async () => {
  api.state.status = 503;
  await assert.rejects(fetchSnapshot('tok'), /HTTP 503/);
});

test('getSnapshot caches, and force bypasses the cache', async () => {
  await getSnapshot({ token: 'tok' });
  await getSnapshot({ token: 'tok' });
  assert.equal(api.state.calls.length, 2, 'one burst of two queries');
  await getSnapshot({ token: 'tok' }, { force: true });
  assert.equal(api.state.calls.length, 4);
});
