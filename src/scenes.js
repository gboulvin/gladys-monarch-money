// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest `key`.
// The handler receives the RESOLVED fields and returns the declared scalar
// `outputs`. Throwing fails this action only. Scene TRIGGERS are fired by the
// devices (src/devices/summary.js, account.js) with publishSceneEvent.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshAll } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read Monarch Money now instead of waiting for the next refresh.
  async refresh_data(gladys, { config }) {
    logger.info('Scene action refresh_data');
    const snapshot = await refreshAll(gladys, config);
    return { accounts: snapshot.accounts.length, net_worth: snapshot.netWorth };
  },
};
