import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { clearSnapshotCache } from '../src/monarch.js';
import { resetSummaryMemory } from '../src/devices/summary.js';
import { resetAccountMemory } from '../src/devices/account.js';
import { normalizeConfig } from '../src/config.js';
import { installFakeApi } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ token: 'tok' });
const keysOf = (list) => (list ?? []).map((entry) => entry.key);
let api;

beforeEach(() => {
  clearSnapshotCache();
  resetSummaryMemory();
  resetAccountMemory();
  api = installFakeApi();
});
afterEach(() => api.restore());

test('refresh_data reads Monarch Money, publishes the states and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { accounts: 2, net_worth: 1000.5 });
  assert.ok(gladys.fake.states.length >= 8, 'summary (6) + accounts (2)');
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_data').outputs);
  for (const key of Object.keys(outputs)) assert.ok(declared.includes(key));
});

test('refresh_data fails when Monarch Money refuses the token', async () => {
  api.state.status = 401;
  await assert.rejects(
    SCENE_ACTIONS.refresh_data(createFakeGladys(), { fields: {}, config }),
    /refused the token/,
  );
});

test('scene trigger data only carries declared keys and primitives', async () => {
  const gladys = createFakeGladys();
  await SCENE_ACTIONS.refresh_data(gladys, { fields: {}, config });
  api.state.accounts[0].currentBalance = 10;
  await SCENE_ACTIONS.refresh_data(gladys, { fields: {}, config });
  assert.ok(gladys.fake.sceneEvents.length >= 2);
  for (const { key, data } of gladys.fake.sceneEvents) {
    const trigger = manifest.scene_triggers.find((t) => t.key === key);
    const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
    for (const [name, value] of Object.entries(data)) {
      assert.ok(declared.includes(name), `${key}: data.${name} is not declared`);
      assert.notEqual(typeof value, 'object');
    }
  }
});
