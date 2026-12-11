import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseKoinCents, formatKoin, parseWinrateBasisPoints,
  probabilityOutcome, batchAssignments, payoutForWin, resolveEffectivePolicy
} from '../src/koin-engine.js';

test('Koin cents use ROUND_UP on absolute amounts', () => {
  assert.equal(parseKoinCents('0.001'), 1);
  assert.equal(parseKoinCents('1.231'), 124);
  assert.equal(parseKoinCents('1.230'), 123);
  assert.equal(parseKoinCents('9.999'), 1000);
  assert.equal(formatKoin(1000), '10.00');
  assert.equal(formatKoin(12697500), '126975.00');
});

test('Koin rejects zero, negative, malformed, and unsafe values', () => {
  for (const value of ['0', '-1', '-0.001', '1.000000001', 'abc', '1.2.3', '90071992547409.92']) {
    assert.throws(() => parseKoinCents(value));
  }
});

test('winrate input is isolated from payout factor', () => {
  assert.equal(parseWinrateBasisPoints('0'), 0);
  assert.equal(parseWinrateBasisPoints('60'), 6000);
  assert.equal(parseWinrateBasisPoints('63.25'), 6325);
  assert.equal(parseWinrateBasisPoints('100'), 10000);
  assert.throws(() => parseWinrateBasisPoints('100.01'));
  assert.throws(() => parseWinrateBasisPoints('-1'));
});

test('Probability outcomes enforce exact 0% and 100% boundaries', () => {
  assert.equal(probabilityOutcome(0, 0), 'KALAH');
  assert.equal(probabilityOutcome(0, 0xffffffff), 'KALAH');
  assert.equal(probabilityOutcome(10000, 0), 'MENANG');
  assert.equal(probabilityOutcome(10000, 0xffffffff), 'MENANG');
  assert.equal(probabilityOutcome(6000, 0), 'MENANG');
  assert.equal(probabilityOutcome(6000, 0xffffffff), 'KALAH');
});

test('Batch quota count rounds to nearest integer and includes only terminal outcomes', () => {
  for (const [winrate, size] of [[0,1],[10000,1],[6000,100],[6325,40],[1,3],[9999,3]]) {
    const assignments = batchAssignments(winrate, size);
    assert.equal(assignments.length, size);
    assert.ok(assignments.every(value => value === 'MENANG' || value === 'KALAH'));
    assert.equal(assignments.filter(value => value === 'MENANG').length, Math.round(size * winrate / 10000));
  }
  assert.throws(() => batchAssignments(6000, 0));
  assert.throws(() => batchAssignments(6000, 10001));
});

test('winning payout is rounded upward to cents after applying one allowed factor', () => {
  assert.deepEqual(payoutForWin(1, 8900), { netWinCents: 1, payoutCents: 2 });
  assert.deepEqual(payoutForWin(1000, 9000), { netWinCents: 900, payoutCents: 1900 });
  assert.deepEqual(payoutForWin(1000, 9500), { netWinCents: 950, payoutCents: 1950 });
  assert.throws(() => payoutForWin(1000, 8800));
});

test('payout arithmetic remains exact and rejects unsafe total awards', () => {
  const maxSafeStake = Number((BigInt(Number.MAX_SAFE_INTEGER) * 10000n) / 19500n);
  const payout = payoutForWin(maxSafeStake, 9500);
  assert.ok(Number.isSafeInteger(payout.netWinCents));
  assert.ok(Number.isSafeInteger(payout.payoutCents));
  assert.ok(payout.payoutCents <= Number.MAX_SAFE_INTEGER);
  assert.throws(() => payoutForWin(Number.MAX_SAFE_INTEGER, 9500), /batas presisi integer yang aman/);
});

test('Per User override applies only to the targeted account and Global pause blocks both', () => {
  const global = { scope:'GLOBAL', version:4, target_winrate_bp:6000, distribution_mode:'PROBABILITY', batch_size:null, status:'ACTIVE', is_paused:0, effective_at:'2026-12-11T00:00:00.000Z', expires_at:null };
  const a = { scope:'PER_USER', target_user_id:'user-a', version:2, target_winrate_bp:7500, status:'ACTIVE', is_paused:0, effective_at:'2026-12-11T00:00:00.000Z', expires_at:null };
  assert.equal(resolveEffectivePolicy(global,a,'2026-12-11T00:01:00.000Z').targetWinrateBp,7500);
  assert.equal(resolveEffectivePolicy(global,null,'2026-12-11T00:01:00.000Z').targetWinrateBp,6000);
  assert.equal(resolveEffectivePolicy(global,a,'2026-12-11T00:01:00.000Z').scope,'PER_USER');
  assert.equal(resolveEffectivePolicy({...global,is_paused:1},a,'2026-12-11T00:01:00.000Z'),null);
});

test('Disabled and expired Per User policy falls back to Global', () => {
  const global = { scope:'GLOBAL', version:4, target_winrate_bp:6000, distribution_mode:'PROBABILITY', status:'ACTIVE', is_paused:0, effective_at:'2026-12-11T00:00:00.000Z', expires_at:null };
  const disabled = { scope:'PER_USER', target_user_id:'user-a', version:3, target_winrate_bp:7500, status:'INACTIVE', is_paused:0, effective_at:'2026-12-11T00:00:00.000Z', expires_at:null };
  const expired = { ...disabled, status:'ACTIVE', expires_at:'2026-12-11T00:30:00.000Z' };
  assert.equal(resolveEffectivePolicy(global,disabled,'2026-12-11T00:31:00.000Z').scope,'GLOBAL');
  assert.equal(resolveEffectivePolicy(global,expired,'2026-12-11T00:31:00.000Z').targetWinrateBp,6000);
});
