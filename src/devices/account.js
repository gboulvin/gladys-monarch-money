// -----------------------------------------------------------------------------
// Device type: ACCOUNT
// One device per Monarch Money account (checking, card, loan, brokerage...),
// created from the accounts the user has. The device id is the Monarch account
// id: renaming the account in Monarch never creates a new device.
// Fires the `balance_changed` scene trigger when a balance moves.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const DEVICE_TYPE = 'account';
const logger = createLogger({ name: DEVICE_TYPE });

export const FEATURE = { BALANCE: 'balance' };
export const BALANCE_CHANGED_TRIGGER = 'balance_changed';

const MAX_AMOUNT = 1_000_000_000_000;

// Last balance seen per account id, to tell a change from a first read.
const lastBalances = new Map();

export const account = {
  key: DEVICE_TYPE,
  sceneTriggers: [BALANCE_CHANGED_TRIGGER],

  matches(gladys, device) {
    const prefix = gladys.externalIds(DEVICE_TYPE, 'x').device.slice(0, -1);
    return device.external_id.startsWith(prefix);
  },

  buildDevices(gladys, snapshot) {
    return snapshot.accounts.map((item) => {
      const ids = gladys.externalIds(DEVICE_TYPE, item.id);
      return {
        name: item.institution ? `${item.name} (${item.institution})` : item.name,
        external_id: ids.device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: 'Balance',
            external_id: ids.feature(FEATURE.BALANCE),
            category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
            type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
            min: -MAX_AMOUNT,
            max: MAX_AMOUNT,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
        ],
      };
    });
  },

  // Publish the balance of one account, then fire the trigger on a change.
  // Resolves false when the account no longer exists in Monarch.
  async publishOne(gladys, snapshot, item) {
    const ids = gladys.externalIds(DEVICE_TYPE, item.id);
    await gladys.publishState(ids.feature(FEATURE.BALANCE), item.balance);
    const previous = lastBalances.get(item.id);
    lastBalances.set(item.id, item.balance);
    if (previous !== undefined && previous !== item.balance) {
      const change = Math.round((item.balance - previous) * 100) / 100;
      logger.info(`Balance of ${item.name} changed by ${change}`);
      await gladys.publishSceneEvent(BALANCE_CHANGED_TRIGGER, {
        device: ids.device,
        direction: change > 0 ? 'increase' : 'decrease',
        account: item.name,
        balance: item.balance,
        previous_balance: previous,
        change,
      });
    }
  },

  async publish(gladys, snapshot) {
    for (const item of snapshot.accounts) {
      await this.publishOne(gladys, snapshot, item);
    }
  },

  async onPoll(gladys, { device, snapshot }) {
    const prefix = gladys.externalIds(DEVICE_TYPE, 'x').device.slice(0, -1);
    const id = device.external_id.slice(prefix.length);
    const item = snapshot.accounts.find((candidate) => candidate.id === id);
    if (!item) {
      throw new Error(`Account ${id} not found in Monarch Money`);
    }
    await this.publishOne(gladys, snapshot, item);
  },
};

/** Forget the remembered balances (tests). */
export function resetAccountMemory() {
  lastBalances.clear();
}
