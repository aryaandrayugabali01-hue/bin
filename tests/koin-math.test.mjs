import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assetIdrPriceToWholeKoin,
  calculateKoinSettlement,
  formatKoinCents,
  parseKoinCents
} from '../src/koin-math.js';

test('Koin values use exact hundredths and round positive fractions upward', () => {
  assert.equal(parseKoinCents('0.001'), 1);
  assert.equal(parseKoinCents('1.231'), 124);
  assert.equal(parseKoinCents('1.230'), 123);
  assert.equal(parseKoinCents('9.999'), 1000);
  assert.equal(parseKoinCents('126975.00'), 12697500);
  assert.equal(formatKoinCents(12697500), '126975.00');
  assert.equal(formatKoinCents(-1), '-0.01');
});

test('Koin amount parser rejects invalid, signed, and exponent-form inputs', () => {
  for (const value of ['', '  ', '-1.00', '+1.00', '1e3', '1,25', '.25', '01.00', 'NaN', Infinity, null]) {
    assert.throws(() => parseKoinCents(value));
  }
});

test('asset IDR reference price conversion is server-side whole-Koin ceiling', () => {
  assert.equal(assetIdrPriceToWholeKoin('67587669'), 675877);
  assert.equal(assetIdrPriceToWholeKoin('67587600'), 675876);
  assert.equal(assetIdrPriceToWholeKoin('100'), 1);
  assert.equal(assetIdrPriceToWholeKoin('99.99'), 1);
  assert.equal(assetIdrPriceToWholeKoin('0.01'), 1);
  assert.throws(() => assetIdrPriceToWholeKoin('-100'));
});

test('winning settlement returns stake plus one rounded-up winning value', () => {
  const result90 = calculateKoinSettlement(1000, 'MENANG', '0.90');
  assert.deepEqual(result90, {
    stakeCents: 1000,
    outcome: 'MENANG',
    winValueCents: 900,
    payoutCents: 1900,
    netChangeCents: 900
  });

  const result95 = calculateKoinSettlement(1000, 'MENANG', '0.95');
  assert.equal(result95.winValueCents, 950);
  assert.equal(result95.payoutCents, 1950);

  const smallStake = calculateKoinSettlement(1, 'MENANG', '0.89');
  assert.equal(smallStake.winValueCents, 1);
  assert.equal(smallStake.payoutCents, 2);
});

test('loss consumes the full stake without refund and never creates a payout', () => {
  assert.deepEqual(calculateKoinSettlement(50000, 'KALAH', null), {
    stakeCents: 50000,
    outcome: 'KALAH',
    winValueCents: 0,
    payoutCents: 0,
    netChangeCents: -50000
  });
});

test('settlement rejects non-final outcomes and unapproved payout factors', () => {
  assert.throws(() => calculateKoinSettlement(1000, 'DRAW', '0.90'));
  assert.throws(() => calculateKoinSettlement(1000, 'MENANG', '0.88'));
  assert.throws(() => calculateKoinSettlement(1000, 'MENANG', '0.900'));
  assert.throws(() => calculateKoinSettlement(0, 'KALAH', null));
});
