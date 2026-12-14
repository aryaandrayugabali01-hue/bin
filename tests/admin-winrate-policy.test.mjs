import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizePolicyInput,
  resolvePolicyRows,
  stableJson
} from '../src/admin-winrate.js';

const now = '2026-12-15T00:00:00.000Z';
const global = {
  id: 'global-v1', scope: 'GLOBAL', version: 1, target_winrate_bps: 6000,
  distribution_mode: 'PROBABILITY', batch_size: null, is_active: 1, is_paused: 0,
  effective_at: '2026-12-14T00:00:00.000Z', effective_until: null
};
const userA = 'a1b2c3d4-0000-4000-8000-000000000001';
const userB = 'b1c2d3e4-0000-4000-8000-000000000002';

test('Global is the default for every account without an active override', () => {
  const a = resolvePolicyRows(global, null, userA, now);
  const b = resolvePolicyRows(global, null, userB, now);
  assert.equal(a.allowed, true);
  assert.equal(a.policy_scope, 'GLOBAL');
  assert.equal(a.effective_winrate, 60);
  assert.equal(b.effective_winrate, 60);
});
test('Per User overrides only the exact target account and inherits Global distribution settings', () => {
  const override = {
    id: 'userA-v1', scope: 'PER_USER', target_user_id: userA, version: 1,
    target_winrate_bps: 7500, distribution_mode: null, batch_size: null,
    is_active: 1, is_paused: 0, effective_at: '2026-12-14T00:00:00.000Z', effective_until: null
  };
  const a = resolvePolicyRows(global, override, userA, now);
  const b = resolvePolicyRows(global, override, userB, now);
  assert.equal(a.policy_scope, 'PER_USER');
  assert.equal(a.effective_winrate, 75);
  assert.equal(a.distribution_mode, 'PROBABILITY');
  assert.equal(b.policy_scope, 'GLOBAL');
  assert.equal(b.effective_winrate, 60);
});
test('Global pause blocks all users even when a Per User override is active', () => {
  const override = { ...global, id: 'userA-v1', scope: 'PER_USER', target_user_id: userA, target_winrate_bps: 9000 };
  const result = resolvePolicyRows({ ...global, is_paused: 1 }, override, userA, now);
  assert.equal(result.allowed, false);
  assert.equal(result.reasonCode, 'GLOBAL_PAUSED');
});
test('Inactive or expired Per User override falls back to Global', () => {
  const inactive = { id: 'userA-v1', scope: 'PER_USER', target_user_id: userA, version: 1, target_winrate_bps: 9900, is_active: 0, is_paused: 0, effective_at: '2026-12-14T00:00:00.000Z' };
  const expired = { ...inactive, is_active: 1, effective_until: '2026-12-14T12:00:00.000Z' };
  assert.equal(resolvePolicyRows(global, inactive, userA, now).policy_scope, 'GLOBAL');
  assert.equal(resolvePolicyRows(global, expired, userA, now).policy_scope, 'GLOBAL');
});
test('Global policy scheduled in the future is not effective yet', () => {
  const result = resolvePolicyRows({ ...global, effective_at: '2026-12-16T00:00:00.000Z' }, null, userA, now);
  assert.equal(result.allowed, false);
  assert.equal(result.reasonCode, 'GLOBAL_POLICY_NOT_EFFECTIVE');
});
test('Global inactive blocks round acceptance', () => {
  const result = resolvePolicyRows({ ...global, is_active: 0 }, null, userA, now);
  assert.equal(result.allowed, false);
  assert.equal(result.reasonCode, 'GLOBAL_POLICY_INACTIVE');
});
test('Batch quota configuration is inherited from Global and never overridden by Per User', () => {
  const quotaGlobal = { ...global, distribution_mode: 'BATCH_QUOTA', batch_size: 20 };
  const override = { id: 'userA-v1', scope: 'PER_USER', target_user_id: userA, version: 2, target_winrate_bps: 6500, is_active: 1, is_paused: 0, effective_at: '2026-12-14T00:00:00.000Z' };
  const result = resolvePolicyRows(quotaGlobal, override, userA, now);
  assert.equal(result.effective_winrate, 65);
  assert.equal(result.distribution_mode, 'BATCH_QUOTA');
  assert.equal(result.batch_size, 20);
});
test('Validation enforces scope-specific settings, 0-100 target and reason', () => {
  assert.throws(() => normalizePolicyInput({ scope: 'PER_USER', targetUserId: 'not-a-uuid', targetWinrate: 80, reason: 'test reason' }, now), { code: 'INVALID_POLICY_TARGET' });
  assert.throws(() => normalizePolicyInput({ scope: 'GLOBAL', targetWinrate: 100.001, distributionMode: 'PROBABILITY', reason: 'test reason' }, now), { code: 'INVALID_TARGET_WINRATE' });
  assert.throws(() => normalizePolicyInput({ scope: 'GLOBAL', targetWinrate: 80, distributionMode: 'BATCH_QUOTA', batchSize: 1, reason: 'test reason' }, now), { code: 'INVALID_BATCH_SIZE' });
  assert.throws(() => normalizePolicyInput({ scope: 'GLOBAL', targetWinrate: 80, distributionMode: 'PROBABILITY', effectiveAt: '2026-12-15T01:00:00Z', effectiveUntil: '2026-12-15T00:00:00Z', reason: 'test reason' }, now), { code: 'INVALID_EFFECTIVE_WINDOW' });
  const perUser = normalizePolicyInput({ scope: 'PER_USER', targetUserId: userA, targetWinrate: 82.5, reason: 'Override khusus akun A' }, now);
  assert.equal(perUser.distributionMode, null);
  assert.equal(perUser.effectiveAt, now);
  assert.equal(perUser.effectiveUntil, null);
});
test('Canonical request JSON is independent of property insertion order', () => {
  assert.equal(stableJson({ b: 2, a: 1 }), stableJson({ a: 1, b: 2 }));
});
