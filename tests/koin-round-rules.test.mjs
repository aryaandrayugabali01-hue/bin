import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KOIN_MAX_STAKE_MINOR,
  KOIN_MIN_STAKE_MINOR,
  KOIN_ROUND_DURATION_OPTIONS,
  normalizeKoinRoundDurationSeconds,
  resolveAdminWinrateRound,
  resolveHybrid5mRound,
  validateKoinStakeMinor
} from '../src/koin-round-rules.js';

test('Authorized Koin durations are exactly 15s, 30s, 45s, 60s and 5m', () => {
  assert.deepEqual(
    KOIN_ROUND_DURATION_OPTIONS.map(option => [option.seconds, option.milliseconds, option.mode]),
    [
      [15, 15000, 'ADMIN_WINRATE'],
      [30, 30000, 'ADMIN_WINRATE'],
      [45, 45000, 'ADMIN_WINRATE'],
      [60, 60000, 'ADMIN_WINRATE'],
      [300, 300000, 'HYBRID_5M']
    ]
  );
  for (const seconds of [15, 30, 45, 60, 300]) {
    assert.equal(normalizeKoinRoundDurationSeconds(seconds), seconds);
    assert.equal(normalizeKoinRoundDurationSeconds(String(seconds)), seconds);
  }
});

test('Koin duration validation rejects values outside the approved exact set', () => {
  for (const value of [0, 1, 10, 20, 90, 120, 240, 301, 360, -15, 15.5, '', null, undefined]) {
    assert.throws(
      () => normalizeKoinRoundDurationSeconds(value),
      { code: 'INVALID_DURATION', status: 400 }
    );
  }
});

test('Round stake limits are inclusive and represented in 0.01 Koin minor units', () => {
  assert.equal(KOIN_MIN_STAKE_MINOR, 10000);
  assert.equal(KOIN_MAX_STAKE_MINOR, 5000000);
  assert.equal(validateKoinStakeMinor(10000), 10000);
  assert.equal(validateKoinStakeMinor(5000000), 5000000);
  assert.throws(() => validateKoinStakeMinor(9999), { code: 'STAKE_OUT_OF_RANGE' });
  assert.throws(() => validateKoinStakeMinor(5000001), { code: 'STAKE_OUT_OF_RANGE' });
  assert.throws(() => validateKoinStakeMinor(10000.1), { code: 'STAKE_OUT_OF_RANGE' });
});

test('ADMIN_WINRATE outcome uses the server ticket and creates display-only one-tick price', () => {
  const winUp = resolveAdminWinrateRound({
    targetBps: 7500, ticket: 7499, policyEffectiveAtExpiry: true, direction: 'NAIK', entryTicks: 100000, tickSizeTicks: 1
  });
  assert.deepEqual(winUp, {
    outcome: 'MENANG', outcomeTicket: 7499, decisionMode: 'ADMIN_WINRATE',
    syntheticClosingTicks: 100001, closingPriceProvenance: 'SYNTHETIC_FOR_DISPLAY'
  });
  const lossUp = resolveAdminWinrateRound({
    targetBps: 7500, ticket: 7500, policyEffectiveAtExpiry: true, direction: 'NAIK', entryTicks: 100000, tickSizeTicks: 1
  });
  assert.equal(lossUp.outcome, 'KALAH');
  assert.equal(lossUp.syntheticClosingTicks, 99999);
  const winDown = resolveAdminWinrateRound({
    targetBps: 10000, ticket: 9999, policyEffectiveAtExpiry: true, direction: 'TURUN', entryTicks: 100000, tickSizeTicks: 3
  });
  assert.equal(winDown.syntheticClosingTicks, 99997);
  const lossDown = resolveAdminWinrateRound({
    targetBps: 0, ticket: 0, policyEffectiveAtExpiry: true, direction: 'TURUN', entryTicks: 100000, tickSizeTicks: 3
  });
  assert.equal(lossDown.syntheticClosingTicks, 100003);
  assert.throws(() => resolveAdminWinrateRound({
    targetBps: 10001, ticket: 0, policyEffectiveAtExpiry: true, direction: 'NAIK', entryTicks: 100000, tickSizeTicks: 1
  }), { code: 'INVALID_WINRATE' });
});

test('HYBRID_5M market direction controls outcome at exactly two pips and above', () => {
  const common = {
    entryTicks: 100000, pipSizeTicks: 10, tickSizeTicks: 1,
    expiryQuoteAgeMs: 1000, exactExpiryTickAvailable: true, feedHealthyAtExpiry: true,
    policyEffectiveAtExpiry: true, policyEnabled: true, targetBps: 0, winrateTicket: 9999
  };
  const naikWin = resolveHybrid5mRound({ ...common, closingTicks: 100020, direction: 'NAIK' });
  assert.equal(naikWin.outcome, 'MENANG');
  assert.equal(naikWin.decisionMode, 'HYBRID_5M_MARKET');
  assert.equal(naikWin.policyUsed, false);
  const turunLoss = resolveHybrid5mRound({ ...common, closingTicks: 100020, direction: 'TURUN' });
  assert.equal(turunLoss.outcome, 'KALAH');
  const turunWin = resolveHybrid5mRound({ ...common, closingTicks: 99980, direction: 'TURUN' });
  assert.equal(turunWin.outcome, 'MENANG');
  const naikLoss = resolveHybrid5mRound({ ...common, closingTicks: 99970, direction: 'NAIK' });
  assert.equal(naikLoss.outcome, 'KALAH');
});

test('HYBRID_5M below two pips uses the expiry policy and a sub-two-pip display quote', () => {
  const result = resolveHybrid5mRound({
    entryTicks: 100000, closingTicks: 100019, pipSizeTicks: 10, tickSizeTicks: 1,
    direction: 'NAIK', expiryQuoteAgeMs: 2000,
    exactExpiryTickAvailable: true, feedHealthyAtExpiry: true,
    policyEffectiveAtExpiry: true, policyEnabled: true, targetBps: 7500, winrateTicket: 7000
  });
  assert.equal(result.outcome, 'MENANG');
  assert.equal(result.decisionMode, 'HYBRID_5M_WINRATE_FALLBACK');
  assert.equal(result.policyUsed, true);
  assert.equal(result.closingPriceProvenance, 'SYNTHETIC_FOR_DISPLAY');
  assert.ok(Math.abs(result.syntheticClosingTicks - 100000) < 20);
});

test('HYBRID_5M returns technical full-refund status when expiry evidence is stale or absent', () => {
  const common = {
    entryTicks: 100000, closingTicks: 100020, pipSizeTicks: 10, tickSizeTicks: 1,
    direction: 'NAIK', exactExpiryTickAvailable: true, feedHealthyAtExpiry: true,
    policyEffectiveAtExpiry: true, policyEnabled: true, targetBps: 5000, winrateTicket: 100
  };
  const stale = resolveHybrid5mRound({ ...common, expiryQuoteAgeMs: 2001 });
  assert.equal(stale.technicalStatus, 'VOID_REFUNDED');
  assert.equal(stale.outcome, null);
  assert.equal(stale.houseLedgerMutation, false);
  assert.equal(stale.resolverReason, 'EXPIRY_QUOTE_STALE_OR_INVALID');
  const noTick = resolveHybrid5mRound({ ...common, expiryQuoteAgeMs: 10, exactExpiryTickAvailable: false });
  assert.equal(noTick.technicalStatus, 'VOID_REFUNDED');
  assert.equal(noTick.resolverReason, 'EXACT_EXPIRY_TICK_MISSING');
  const unhealthy = resolveHybrid5mRound({ ...common, expiryQuoteAgeMs: 10, feedHealthyAtExpiry: false });
  assert.equal(unhealthy.technicalStatus, 'VOID_REFUNDED');
  assert.equal(unhealthy.resolverReason, 'FEED_NOT_HEALTHY_AT_EXPIRY');
});

test('HYBRID_5M without an active expiry policy cannot silently substitute a game outcome', () => {
  const result = resolveHybrid5mRound({
    entryTicks: 100000, closingTicks: 100019, pipSizeTicks: 10, tickSizeTicks: 1,
    direction: 'NAIK', expiryQuoteAgeMs: 500,
    exactExpiryTickAvailable: true, feedHealthyAtExpiry: true,
    policyEffectiveAtExpiry: true, policyEnabled: false, targetBps: 5000, winrateTicket: 100
  });
  assert.equal(result.technicalStatus, 'VOID_REFUNDED');
  assert.equal(result.outcome, null);
  assert.equal(result.resolverReason, 'WINRATE_POLICY_INACTIVE_AT_EXPIRY');
});

test('Policy chosen at opening cannot resolve a round unless effective-at-expiry is proven', () => {
  const admin = resolveAdminWinrateRound({
    targetBps: 6000, ticket: 1000, policyEffectiveAtExpiry: false,
    direction: 'NAIK', entryTicks: 100000, tickSizeTicks: 1
  });
  assert.equal(admin.technicalStatus, 'RECONCILIATION_REQUIRED');
  assert.equal(admin.outcome, null);
  assert.equal(admin.houseLedgerMutation, false);
  const hybrid = resolveHybrid5mRound({
    entryTicks: 100000, closingTicks: 100001, pipSizeTicks: 10, tickSizeTicks: 1,
    direction: 'NAIK', expiryQuoteAgeMs: 100,
    exactExpiryTickAvailable: true, feedHealthyAtExpiry: true,
    policyEffectiveAtExpiry: false, policyEnabled: true, targetBps: 6000, winrateTicket: 1000
  });
  assert.equal(hybrid.technicalStatus, 'RECONCILIATION_REQUIRED');
  assert.equal(hybrid.outcome, null);
  assert.equal(hybrid.resolverReason, 'POLICY_NOT_PROVEN_EFFECTIVE_AT_EXPIRY');
});

test('Expiry resolver rejects invalid instrument precision and impossible synthetic ticks', () => {
  assert.throws(() => resolveHybrid5mRound({
    entryTicks: 100000, closingTicks: 100001, pipSizeTicks: 10, tickSizeTicks: 20,
    direction: 'NAIK', expiryQuoteAgeMs: 10, exactExpiryTickAvailable: true,
    feedHealthyAtExpiry: true, policyEffectiveAtExpiry: true, policyEnabled: true, targetBps: 5000, winrateTicket: 1
  }), { code: 'SYNTHETIC_TICK_TOO_LARGE' });
  const invalidAge = resolveHybrid5mRound({
    entryTicks: 100000, closingTicks: 100001, pipSizeTicks: 10, tickSizeTicks: 1,
    direction: 'NAIK', expiryQuoteAgeMs: -1, exactExpiryTickAvailable: true,
    feedHealthyAtExpiry: true, policyEnabled: true, targetBps: 5000, winrateTicket: 1
  });
  assert.equal(invalidAge.technicalStatus, 'VOID_REFUNDED');
  assert.equal(invalidAge.resolverReason, 'EXPIRY_QUOTE_STALE_OR_INVALID');
});
