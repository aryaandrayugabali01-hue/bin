import test from 'node:test';
import assert from 'node:assert/strict';
import { toCents, roundUpCents, centsValue, resolvePolicy, publicRound } from '../src/koin-engine.js';

test('Koin decimal conversion rounds every positive fraction upward to one cent', () => {
  assert.equal(toCents('1'), 100);
  assert.equal(toCents('1.23'), 123);
  assert.equal(toCents('1.2300'), 123);
  assert.equal(toCents('1.23001'), 124);
  assert.equal(toCents('0.001'), 1);
  assert.equal(toCents('10,001'), 1001);
  assert.throws(() => toCents('0'));
  assert.throws(() => toCents('-1'));
  assert.throws(() => toCents('1e5'));
});

test('Koin payout arithmetic uses integer cents and rounds upward', () => {
  assert.equal(roundUpCents(1001 * 89, 100), 891);
  assert.equal(roundUpCents(1000 * 95, 100), 950);
  assert.equal(centsValue(1001), 10.01);
  assert.throws(() => roundUpCents(-1, 100));
});

test('Per User overrides only target winrate and inherits Global mode and batch size', async () => {
  const global = { id: 'g1', scope: 'GLOBAL', target_winrate: 55, distribution_mode: 'BATCH_QUOTA', batch_size: 20, version: 3, enabled: 1, starts_at: '2026-01-01T00:00:00.000Z', ends_at: null };
  const personal = { id: 'u1', scope: 'PER_USER', target_user_id: 'player-1', target_winrate: 72, distribution_mode: null, batch_size: null, version: 2, enabled: 1, starts_at: '2026-01-01T00:00:00.000Z', ends_at: null };
  const env = { DB: { prepare(sql) { return { bind(...args) { return { first: async () => sql.includes("scope='GLOBAL'") ? global : personal }; } }; } } };
  const policy = await resolvePolicy(env, 'player-1', '2026-12-11T00:00:00.000Z');
  assert.equal(policy.scope, 'PER_USER');
  assert.equal(policy.targetWinrate, 72);
  assert.equal(policy.distributionMode, 'BATCH_QUOTA');
  assert.equal(policy.batchSize, 20);
  assert.equal(policy.globalPolicyVersion, 3);
  assert.equal(policy.userPolicyVersion, 2);
});

test('inactive Per User override falls back to Global policy', async () => {
  const global = { id: 'g1', scope: 'GLOBAL', target_winrate: 55, distribution_mode: 'PROBABILITY', batch_size: null, version: 3, enabled: 1, starts_at: '2026-01-01T00:00:00.000Z', ends_at: null };
  const personal = { id: 'u1', scope: 'PER_USER', target_user_id: 'player-1', target_winrate: 72, distribution_mode: null, batch_size: null, version: 2, enabled: 0, starts_at: '2026-01-01T00:00:00.000Z', ends_at: null };
  const env = { DB: { prepare(sql) { return { bind(...args) { return { first: async () => sql.includes("scope='GLOBAL'") ? global : personal }; } }; } } };
  const policy = await resolvePolicy(env, 'player-1', '2026-12-11T00:00:00.000Z');
  assert.equal(policy.scope, 'GLOBAL');
  assert.equal(policy.targetWinrate, 55);
  assert.equal(policy.distributionMode, 'PROBABILITY');
  assert.equal(policy.userPolicyVersion, null);
});

test('expired Per User override falls back to the active Global policy', async () => {
  const global = { id: 'g1', scope: 'GLOBAL', target_winrate: 55, distribution_mode: 'PROBABILITY', batch_size: null, version: 3, enabled: 1, starts_at: '2026-01-01T00:00:00.000Z', ends_at: null };
  const personal = { id: 'u1', scope: 'PER_USER', target_user_id: 'player-1', target_winrate: 72, distribution_mode: null, batch_size: null, version: 2, enabled: 1, starts_at: '2026-01-01T00:00:00.000Z', ends_at: '2026-12-10T00:00:00.000Z' };
  const env = { DB: { prepare(sql) { return { bind(...args) { return { first: async () => sql.includes("scope='GLOBAL'") ? global : personal }; } }; } } };
  const policy = await resolvePolicy(env, 'player-1', '2026-12-11T00:00:00.000Z');
  assert.equal(policy.scope, 'GLOBAL');
  assert.equal(policy.targetWinrate, 55);
  assert.equal(policy.userPolicyVersion, null);
});

test('active round response never reveals its server-assigned outcome before settlement', () => {
  const row = {
    id: 'round-1', symbol: 'BTC/USDT', direction: 'NAIK', stake_cents: 1000, duration_seconds: 60,
    status: 'ACTIVE', assigned_outcome: 'MENANG', outcome: null, payout_factor_percent: 91,
    payout_cents: 0, total_return_cents: 0, policy_scope: 'GLOBAL', effective_winrate: 60,
    policy_version: 1, global_policy_version: 1, user_policy_version: null, distribution_mode: 'PROBABILITY',
    batch_id: null, effective_at: '2026-12-11T00:00:00.000Z', started_at: '2026-12-11T00:00:00.000Z',
    ends_at: '2026-12-11T00:01:00.000Z', settled_at: null
  };
  const result = publicRound(row);
  assert.equal(result.outcome, null);
  assert.equal(result.payoutFactor, null, 'win-only payout factor is not leaked before settlement');
  assert.equal(result.payout, null);
  assert.equal(result.totalReturn, null);
  assert.equal(Object.hasOwn(result, 'assigned_outcome'), false);
  assert.equal(result.policy.effectiveWinrate, 60);
});
