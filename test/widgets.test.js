import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { clearSnapshotCache } from '../src/monarch.js';
import { FINANCE_OVERVIEW_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { installFakeApi } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ token: 'tok' });
const widget = WIDGETS[FINANCE_OVERVIEW_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
let api;

beforeEach(() => {
  clearSnapshotCache();
  api = installFakeApi();
});
afterEach(() => api.restore());

test('the content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the content stays valid, and says so, when Monarch Money is unreachable', async () => {
  api.state.status = 500;
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger');
});

test('the live tiles reference features the integration publishes', async () => {
  const ids = new Set(
    (await buildDiscoveredDevices(gladys, config)).flatMap((d) =>
      d.features.map((f) => f.external_id),
    ),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 3);
  for (const tile of tiles) assert.ok(ids.has(tile.device_feature));
});

test('the refresh button publishes the states and answers a short toast', async () => {
  const fresh = createFakeGladys();
  const { action } = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(fresh, { actionKey: action.key, params: {}, config });
  assert.ok(message.en.length <= 200);
  assert.ok(fresh.fake.states.length > 0);
});

test('an unknown widget action fails', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
