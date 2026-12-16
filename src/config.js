// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json`. Defaults MUST mirror the manifest ones.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  // Seconds between two reads of Monarch Money. Gladys polls at most once a
  // minute: slower intervals are applied by skipping polls (see createPoller
  // in src/devices/index.js). Balances move a few times a day at most.
  poll_frequency: 900,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const frequency = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    // The secret field arrives as a string; trim the paste artefacts.
    token: typeof raw.token === 'string' ? raw.token.trim() : '',
    poll_frequency: Number.isFinite(frequency) ? frequency : DEFAULT_CONFIG.poll_frequency,
  };
}
