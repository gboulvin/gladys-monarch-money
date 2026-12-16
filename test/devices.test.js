import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_TYPES,
  buildDiscoveredDevices,
  createPoller,
  findDeviceType,
  refreshAll,
  testConnection,
} from '../src/devices/index.js';
import { resetSummaryMemory } from '../src/devices/summary.js';
import { resetAccountMemory } from '../src/devices/account.js';
import { clearSnapshotCache } from '../src/monarch.js';
import { normalizeConfig } from '../src/config.js';
import { installFakeApi } from './helpers.js';

const config = normalizeConfig({ token: 'tok' });
let api;
let gladys;

beforeEach(() => {
  clearSnapshotCache();
  resetSummaryMemory();
  resetAccountMemory();
  api = installFakeApi();
  gladys = createFakeGladys();
});
afterEach(() => api.restore());

test('discovery lists the summary and one device per visible account', async () => {
  const devices = await buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, 3);
  assert.equal(devices[1].name, 'Checking (Big Bank)');
  assert.equal(devices[2].name, 'Visa');
});

test('Gladys accepts the discovery payload', async () => {
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 3);
});

test('external ids use the Monarch account id, not its name', async () => {
  const [, checking] = await buildDiscoveredDevices(gladys, config);
  assert.equal(checking.external_id, gladys.externalIds('account', '100').device);
});

test('every feature carries the columns Gladys needs to create it', async () => {
  for (const device of await buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.features.length > 0);
    for (const feature of device.features) {
      assert.ok(feature.name, 'name');
      assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
      assert.ok(feature.min <= feature.max);
      assert.equal(feature.read_only, true);
      assert.equal(feature.has_feedback, false);
    }
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(device.should_poll, true);
  }
});

test('each device is routed to its type', async () => {
  const devices = await buildDiscoveredDevices(gladys, config);
  assert.equal(findDeviceType(gladys, devices[0]).key, 'summary');
  assert.equal(findDeviceType(gladys, devices[1]).key, 'account');
  assert.equal(findDeviceType(gladys, { external_id: 'other' }), undefined);
  assert.equal(DEVICE_TYPES.length, 2);
});

test('polling the summary publishes the six values', async () => {
  const [summaryDevice] = await buildDiscoveredDevices(gladys, config);
  assert.equal(await createPoller()(gladys, summaryDevice, config), true);
  const states = Object.fromEntries(
    gladys.fake.states.map((s) => [s.device_feature_external_id.split(':').pop(), s.state]),
  );
  assert.deepEqual(states, {
    net_worth: 1000.5,
    assets: 1500.5,
    liabilities: 500,
    income: 4000,
    expenses: 2500,
    savings: 1500,
  });
});

test('polling an account publishes its balance, and a change fires balance_changed once', async () => {
  const devices = await buildDiscoveredDevices(gladys, config);
  const checking = devices[1];
  await refreshAll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0, 'the first read fires nothing');

  api.state.accounts[0].currentBalance = 1400.5;
  await refreshAll(gladys, config);
  const events = gladys.fake.sceneEvents.filter((e) => e.key === 'balance_changed');
  assert.equal(events.length, 1);
  assert.deepEqual(events[0].data, {
    device: checking.external_id,
    direction: 'decrease',
    account: 'Checking',
    balance: 1400.5,
    previous_balance: 1500.5,
    change: -100,
  });

  await refreshAll(gladys, config);
  assert.equal(
    gladys.fake.sceneEvents.filter((e) => e.key === 'balance_changed').length,
    1,
    'unchanged: no new event',
  );
});

test('a net worth change fires net_worth_changed', async () => {
  await refreshAll(gladys, config);
  api.state.accounts[0].currentBalance = 2000.5;
  await refreshAll(gladys, config);
  const [event] = gladys.fake.sceneEvents.filter((e) => e.key === 'net_worth_changed');
  assert.equal(event.data.direction, 'increase');
  assert.equal(event.data.change, 500);
  assert.equal(event.data.net_worth, 1500.5);
});

test('polling an account that disappeared fails, to be retried', async () => {
  const devices = await buildDiscoveredDevices(gladys, config);
  api.state.accounts = api.state.accounts.filter((a) => a.id !== '100');
  clearSnapshotCache();
  await assert.rejects(createPoller()(gladys, devices[1], config), /not found/);
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const [summaryDevice] = await buildDiscoveredDevices(gladys, config);
  const poll = createPoller();
  const every15 = normalizeConfig({ token: 'tok', poll_frequency: 900 });
  assert.equal(await poll(gladys, summaryDevice, every15), true);
  for (let minute = 1; minute < 15; minute += 1) {
    t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(await poll(gladys, summaryDevice, every15), false);
  }
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES - 50);
  assert.equal(await poll(gladys, summaryDevice, every15), true);
});

test('the poller retries a failed read at the next poll', async () => {
  const [summaryDevice] = await buildDiscoveredDevices(gladys, config);
  const poll = createPoller();
  api.state.status = 500;
  clearSnapshotCache();
  await assert.rejects(poll(gladys, summaryDevice, config));
  api.state.status = 200;
  assert.equal(await poll(gladys, summaryDevice, config), true);
});

test('the poller ignores a device it does not own', async () => {
  assert.equal(await createPoller()(gladys, { external_id: 'x' }, config), false);
});

test('testConnection says how many accounts were found, in 4 languages', async () => {
  const message = await testConnection(config);
  for (const lang of ['en', 'fr', 'de', 'es']) {
    assert.match(message[lang], /2/);
  }
});
