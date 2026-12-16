// -----------------------------------------------------------------------------
// Device registry. Two device types, each in its own file:
//   - summary: net worth, assets, liabilities and the cash flow of the month;
//   - account: one device per Monarch Money account (created from the user's
//     accounts, so discovery is async).
// A type exposes: key, sceneTriggers, matches(gladys, device), buildDevices,
// onPoll(gladys, { device, snapshot, config }) and publish(gladys, snapshot).
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { getSnapshot } from '../monarch.js';
import { summary } from './summary.js';
import { account } from './account.js';

export const DEVICE_TYPES = [summary, account];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = DEVICE_TYPES.flatMap((type) => type.sceneTriggers ?? []);

/** Discovery payload: the summary device, then one device per account. */
export async function buildDiscoveredDevices(gladys, config, options) {
  const snapshot = await getSnapshot(config, options);
  return [...summary.buildDevices(gladys, config), ...account.buildDevices(gladys, snapshot)];
}

/** Device type owning a device, from its external_id. */
export function findDeviceType(gladys, device) {
  return DEVICE_TYPES.find((type) => type.matches(gladys, device));
}

/**
 * Read Monarch Money now and publish every state (and fire the triggers).
 * Used by the refresh actions (manifest, scene, widget).
 */
export async function refreshAll(gladys, config) {
  const snapshot = await getSnapshot(config, { force: true });
  for (const type of DEVICE_TYPES) {
    await type.publish(gladys, snapshot);
  }
  return snapshot;
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 900 s interval does not slip.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: route the poll to the owner device type, at
 * the refresh interval the user chose (`poll_frequency`, in seconds). Gladys
 * polls once a minute at most; the slower interval is applied by skipping.
 * Resolves `true` when the device was read, `false` when skipped. A read that
 * throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const type = findDeviceType(gladys, device);
    if (!type) {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    const snapshot = await getSnapshot(config);
    await type.onPoll(gladys, { device, snapshot, config });
    lastReads.set(device.external_id, now);
    return true;
  };
}

/** Handler of the `test_connection` manifest action. */
export async function testConnection(config) {
  const snapshot = await getSnapshot(config, { force: true });
  const count = snapshot.accounts.length;
  return {
    en: `Connected to Monarch Money: ${count} account(s).`,
    fr: `Connecté à Monarch Money : ${count} compte(s).`,
    de: `Mit Monarch Money verbunden: ${count} Konto/Konten.`,
    es: `Conectado a Monarch Money: ${count} cuenta(s).`,
  };
}
