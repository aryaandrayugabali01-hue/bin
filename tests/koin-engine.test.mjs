import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseCoinUnits,
  formatCoinUnits,
  ceilDivide,
  computeWinProfitUnits,
  resolvePolicyShape
} from '../src/koin-engine.js';

test('Koin stores integer hundredths and rounds every positive fraction upward', () => {
  assert.equal(parseCoinUnits('0.001'), 1);
  assert.equal(parseCoinUnits('1.231'), 124);
  assert.equal(parseCoinUnits('1.230'), 123);
  assert.equal(parseCoinUnits('9.999'), 1000);
  assert.equal(parseCoinUnits('12,34'), 1234);
  assert.equal(formatCoinUnits(1), '0.01');
  assert.equal(formatCoinUnits(124), '1.24');
  assert.equal(formatCoinUnits(-125), '-1.25');
});

test('Koin amount validation rejects zero, negative, malformed and unsafe values', () => {
  for (const value of ['0', '0.00', '-1', '+1', '1e3', '1.123456789', '01.00']) {
    assert.throws(() => parseCoinUnits(value), { code: 'INVALID_KOIN_AMOUNT' });
  }
  assert.throws(() => parseCoinUnits('9999999999999'), { code: 'KOIN_AMOUNT_OUT_OF_RANGE' });
});

test('integer ceiling arithmetic never uses binary decimal rounding', () => {
  assert.equal(ceilDivide(10, 3), 4);
  assert.equal(ceilDivide(9, 3), 3);
  assert.equal(ceilDivide(1, 100), 1);
  assert.equal(ceilDivide(Number.MAX_SAFE_INTEGER, 100), 90071992547410);
  assert.equal(computeWinProfitUnits(10000, 89), 8900);
  assert.equal(computeWinProfitUnits(10000, 95), 9500);
  assert.equal(computeWinProfitUnits(123, 89), 110);
  assert.throws(() => computeWinProfitUnits(100, 88), { code: 'INVALID_KOIN_PAYOUT' });
  assert.throws(() => computeWinProfitUnits(100, 96), { code: 'INVALID_KOIN_PAYOUT' });
});

const globalPolicy = {
  id: 'global-v1', status: 'ACTIVE', target_bps: 6200, version: 1,
  distribution_mode: 'PROBABILITY', batch_size: null,
  schedule_type: 'ALWAYS', effective_at: '2026-12-01T00:00:00.000Z',
  expires_at: null
};

test('Global policy is the default effective policy', () => {
  const result = resolvePolicyShape(globalPolicy, null, '2026-12-11T08:00:00.000Z');
  assert.equal(result.available, true);
  assert.equal(result.scope, 'GLOBAL');
  assert.equal(result.targetBps, 6200);
  assert.equal(result.globalVersion, 1);
  assert.equal(result.userVersion, null);
});

test('active Per User policy overrides only the target Member', () => {
  const userPolicy = {
    id: 'member-v4', status: 'ACTIVE', target_bps: 4100, version: 4,
    effective_at: '2026-12-10T00:00:00.000Z', expires_at: null
  };
  const result = resolvePolicyShape(globalPolicy, userPolicy, '2026-12-11T08:00:00.000Z');
  assert.equal(result.scope, 'PER_USER');
  assert.equal(result.targetBps, 4100);
  assert.equal(result.globalVersion, 1);
  assert.equal(result.userVersion, 4);
});

test('disabled or future Per User policy falls back to Global', () => {
  const disabled = { status: 'DISABLED', target_bps: 1000, version: 2, effective_at: '2026-12-01T00:00:00.000Z' };
  const future = { status: 'ACTIVE', target_bps: 1000, version: 3, effective_at: '2026-12-12T00:00:00.000Z' };
  assert.equal(resolvePolicyShape(globalPolicy, disabled, '2026-12-11T08:00:00.000Z').scope, 'GLOBAL');
  assert.equal(resolvePolicyShape(globalPolicy, future, '2026-12-11T08:00:00.000Z').scope, 'GLOBAL');
});

test('Global pause, inactive schedule, and expiry block every Member', () => {
  const userPolicy = { status: 'ACTIVE', target_bps: 9999, version: 1, effective_at: '2026-12-01T00:00:00.000Z' };
  const paused = { ...globalPolicy, status: 'PAUSED' };
  assert.equal(resolvePolicyShape(paused, userPolicy, '2026-12-11T08:00:00.000Z').available, false);
  const weekdays = { ...globalPolicy, schedule_type: 'WEEKDAYS' };
  assert.equal(resolvePolicyShape(weekdays, null, '2026-12-13T05:00:00.000Z').available, false);
  const expired = { ...globalPolicy, expires_at: '2026-12-11T07:00:00.000Z' };
  assert.equal(resolvePolicyShape(expired, userPolicy, '2026-12-11T08:00:00.000Z').available, false);
});

test('policy batch quota keeps probability mode and quota mode snapshots distinguishable', () => {
  const batchPolicy = { ...globalPolicy, distribution_mode: 'BATCH_QUOTA', batch_size: 25 };
  const result = resolvePolicyShape(batchPolicy, null, '2026-12-11T08:00:00.000Z');
  assert.equal(result.mode, 'BATCH_QUOTA');
  assert.equal(result.batchSize, 25);
});
