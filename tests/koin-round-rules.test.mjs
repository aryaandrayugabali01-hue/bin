import assert from 'node:assert/strict';
import test from 'node:test';
import {
  KOIN_MAX_STAKE_MINOR,
  KOIN_MIN_STAKE_MINOR,
  KOIN_ROUND_DURATION_OPTIONS,
  normalizeKoinRoundDurationSeconds,
  planHouseCounterPosting,
  resolveAdminWinrateRound,
  validateKoinStakeMinor
} from '../src/koin-round-rules.js';

test('All five approved durations use Admin Winrate as the only outcome mode', () => {
  assert.deepEqual(
    KOIN_ROUND_DURATION_OPTIONS.map(option => [option.seconds, option.milliseconds, option.mode]),
    [
      [15, 15000, 'ADMIN_WINRATE'],
      [30, 30000, 'ADMIN_WINRATE'],
      [45, 45000, 'ADMIN_WINRATE'],
      [60, 60000, 'ADMIN_WINRATE'],
      [300, 300000, 'ADMIN_WINRATE']
    ]
  );
  for (const seconds of [15, 30, 45, 60, 300]) {
    assert.equal(normalizeKoinRoundDurationSeconds(seconds), seconds);
    assert.equal(normalizeKoinRoundDurationSeconds(String(seconds)), seconds);
  }
});

test('Duration validation rejects values outside the approved exact set', () => {
  for (const value of [0, 1, 10, 20, 90, 120, 240, 301, 360, -15, 15.5, '', null, undefined]) {
    assert.throws(() => normalizeKoinRoundDurationSeconds(value), {
      code: 'INVALID_DURATION', status: 400
    });
  }
});

test('Stake boundaries are inclusive and represented in 0.01 Koin minor units', () => {
  assert.equal(KOIN_MIN_STAKE_MINOR, 10000);
  assert.equal(KOIN_MAX_STAKE_MINOR, 5000000);
  assert.equal(validateKoinStakeMinor(10000), 10000);
  assert.equal(validateKoinStakeMinor(5000000), 5000000);
  assert.throws(() => validateKoinStakeMinor(9999), { code: 'STAKE_OUT_OF_RANGE' });
  assert.throws(() => validateKoinStakeMinor(5000001), { code: 'STAKE_OUT_OF_RANGE' });
  assert.throws(() => validateKoinStakeMinor(10000.1), { code: 'STAKE_OUT_OF_RANGE' });
});

test('Admin Winrate outcome uses the immutable acceptance snapshot and secure ticket', () => {
  const win = resolveAdminWinrateRound({
    targetBps: 7500, ticket: 7499, policySnapshotAtAcceptance: true
  });
  assert.deepEqual(win, {
    technicalStatus: 'OUTCOME_FIXED',
    outcome: 'MENANG',
    outcomeTicket: 7499,
    decisionMode: 'ADMIN_WINRATE',
    policySnapshotAtAcceptance: true
  });
  const loss = resolveAdminWinrateRound({
    targetBps: 7500, ticket: 7500, policySnapshotAtAcceptance: true
  });
  assert.equal(loss.outcome, 'KALAH');
  assert.equal(resolveAdminWinrateRound({
    targetBps: 0, ticket: 0, policySnapshotAtAcceptance: true
  }).outcome, 'KALAH');
  assert.equal(resolveAdminWinrateRound({
    targetBps: 10000, ticket: 9999, policySnapshotAtAcceptance: true
  }).outcome, 'MENANG');
});

test('Missing acceptance snapshot blocks a result without house mutation', () => {
  const result = resolveAdminWinrateRound({
    targetBps: 7500, ticket: 7000, policySnapshotAtAcceptance: false
  });
  assert.equal(result.technicalStatus, 'RECONCILIATION_REQUIRED');
  assert.equal(result.outcome, null);
  assert.equal(result.houseLedgerMutation, false);
  assert.equal(result.resolverReason, 'POLICY_SNAPSHOT_MISSING_AT_ACCEPTANCE');
});

test('Admin Winrate rejects invalid target or outcome ticket', () => {
  assert.throws(() => resolveAdminWinrateRound({
    targetBps: 10001, ticket: 0, policySnapshotAtAcceptance: true
  }), { code: 'INVALID_WINRATE' });
  assert.throws(() => resolveAdminWinrateRound({
    targetBps: 5000, ticket: 10000, policySnapshotAtAcceptance: true
  }), { code: 'INVALID_OUTCOME_TICKET' });
});

test('Winning house counter-posting balances Member profit only', () => {
  const posting = planHouseCounterPosting({
    outcome: 'MENANG', stakeMinor: 10000, profitMinor: 9000, totalReturnMinor: 19000
  });
  assert.deepEqual(posting, {
    eventType: 'ROUND_WIN_PROFIT_DEBIT',
    houseDeltaMinor: -9000,
    memberNetDeltaMinor: 9000
  });
  assert.equal(posting.houseDeltaMinor + posting.memberNetDeltaMinor, 0);
});

test('Losing house counter-posting balances the full consumed stake', () => {
  const posting = planHouseCounterPosting({
    outcome: 'KALAH', stakeMinor: 10000, profitMinor: 0, totalReturnMinor: 0
  });
  assert.deepEqual(posting, {
    eventType: 'ROUND_LOSS_STAKE_CREDIT',
    houseDeltaMinor: 10000,
    memberNetDeltaMinor: -10000
  });
  assert.equal(posting.houseDeltaMinor + posting.memberNetDeltaMinor, 0);
});

test('House posting rejects inconsistent outcome and payout amounts', () => {
  assert.throws(() => planHouseCounterPosting({
    outcome: 'MENANG', stakeMinor: 10000, profitMinor: 9000, totalReturnMinor: 18000
  }), RangeError);
  assert.throws(() => planHouseCounterPosting({
    outcome: 'KALAH', stakeMinor: 10000, profitMinor: 1, totalReturnMinor: 0
  }), RangeError);
  assert.throws(() => planHouseCounterPosting({
    outcome: 'VOID', stakeMinor: 10000, profitMinor: 0, totalReturnMinor: 0
  }), RangeError);
});
