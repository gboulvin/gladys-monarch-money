import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults and an empty token with no argument', () => {
  assert.deepEqual(normalizeConfig(), { ...DEFAULT_CONFIG, token: '' });
});

test('normalizeConfig trims the token and coerces the interval', () => {
  const config = normalizeConfig({ token: '  abc \n', poll_frequency: '600' });
  assert.equal(config.token, 'abc');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the default interval for garbage', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'soon' }).poll_frequency, 900);
});
