// -----------------------------------------------------------------------------
// Device type: FINANCE SUMMARY
// One device for the whole Monarch Money profile: net worth, assets,
// liabilities and the cash flow (income, expenses, savings) of the month.
// Fires the `net_worth_changed` scene trigger when the net worth moves.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

const DEVICE_TYPE = 'summary';
const logger = createLogger({ name: DEVICE_TYPE });

// Stable id of the single summary device (one Monarch profile per integration).
const PLATFORM_DEVICE_ID = 'profile';

// Feature keys are forever: users store them in dashboards and scenes.
export const FEATURE = {
  NET_WORTH: 'net_worth',
  ASSETS: 'assets',
  LIABILITIES: 'liabilities',
  INCOME: 'income',
  EXPENSES: 'expenses',
  SAVINGS: 'savings',
};

export const NET_WORTH_CHANGED_TRIGGER = 'net_worth_changed';

const FEATURE_NAMES = {
  [FEATURE.NET_WORTH]: 'Net worth',
  [FEATURE.ASSETS]: 'Assets',
  [FEATURE.LIABILITIES]: 'Liabilities',
  [FEATURE.INCOME]: 'Income this month',
  [FEATURE.EXPENSES]: 'Expenses this month',
  [FEATURE.SAVINGS]: 'Savings this month',
};

const SNAPSHOT_KEY = {
  [FEATURE.NET_WORTH]: 'netWorth',
  [FEATURE.ASSETS]: 'assets',
  [FEATURE.LIABILITIES]: 'liabilities',
  [FEATURE.INCOME]: 'income',
  [FEATURE.EXPENSES]: 'expenses',
  [FEATURE.SAVINGS]: 'savings',
};

// A personal balance: wide enough for any realistic amount.
const MAX_AMOUNT = 1_000_000_000_000;

let lastNetWorth = null;

export const summary = {
  key: DEVICE_TYPE,
  sceneTriggers: [NET_WORTH_CHANGED_TRIGGER],

  matches(gladys, device) {
    return device.external_id === gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevices(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return [
      {
        name: 'Monarch Money summary',
        external_id: ids.device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: Object.values(FEATURE).map((key) => ({
          name: FEATURE_NAMES[key],
          external_id: ids.feature(key),
          category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
          type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
          min: -MAX_AMOUNT,
          max: MAX_AMOUNT,
          read_only: true,
          has_feedback: false,
          keep_history: true,
        })),
      },
    ];
  },

  featureExternalId(gladys, key) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).feature(key);
  },

  // Publish the values of a snapshot, then fire the trigger on a real change.
  async publish(gladys, snapshot) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    await gladys.publishStates(
      Object.values(FEATURE).map((key) => ({
        device_feature_external_id: ids.feature(key),
        state: snapshot[SNAPSHOT_KEY[key]],
      })),
    );
    const previous = lastNetWorth;
    lastNetWorth = snapshot.netWorth;
    // No event on the first read (nothing to compare with) nor when unchanged.
    if (previous !== null && previous !== snapshot.netWorth) {
      const change = Math.round((snapshot.netWorth - previous) * 100) / 100;
      logger.info(`Net worth changed by ${change}`);
      await gladys.publishSceneEvent(NET_WORTH_CHANGED_TRIGGER, {
        direction: change > 0 ? 'increase' : 'decrease',
        net_worth: snapshot.netWorth,
        previous_net_worth: previous,
        change,
      });
    }
  },

  async onPoll(gladys, { snapshot }) {
    await this.publish(gladys, snapshot);
  },
};

/** Forget the remembered net worth (tests). */
export function resetSummaryMemory() {
  lastNetWorth = null;
}
