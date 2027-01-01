import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  INTERNAL_NOMINAL_PER_KOIN_IDR,
  KOIN_MINOR_UNITS_PER_KOIN,
  koinMinorUnitsToIdr,
  marketPriceToKoinMinorUnits,
  formatKoinMinorUnits
} from '../src/koin-conversion.js';

const [topupSource, marketSource, catalogSource] = await Promise.all([
  readFile(new URL('../src/koin-topup.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/member-market.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/config/catalog.js', import.meta.url), 'utf8')
]);

test('BINER has one canonical Rp100-per-Koin conversion constant', () => {
  assert.equal(INTERNAL_NOMINAL_PER_KOIN_IDR, 100);
  assert.equal(KOIN_MINOR_UNITS_PER_KOIN, 100);
  assert.match(topupSource, /from '\.\/koin-conversion\.js'/);
  assert.match(topupSource, /koinMinorUnitsToIdr\(amountKoinCents\)/);
  assert.match(marketSource, /marketPriceToKoinMinorUnits/);
  assert.match(marketSource, /formatKoinMinorUnits/);
  assert.doesNotMatch(topupSource, /IDR_PER_KOIN\s*=/);
  assert.doesNotMatch(catalogSource, /INTERNAL_NOMINAL_PER_COIN_IDR\s*=/);
  assert.doesNotMatch(marketSource, /numerator\s*\/\s*100n/);
});

test('Koin minor units convert to whole Rupiah without floating-point drift', () => {
  assert.equal(koinMinorUnitsToIdr(0), 0);
  assert.equal(koinMinorUnitsToIdr(1), 1);
  assert.equal(koinMinorUnitsToIdr(100), 100);
  assert.equal(koinMinorUnitsToIdr(10000), 10000);
  assert.equal(koinMinorUnitsToIdr(12345), 12345);
  for (const value of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN]) {
    assert.equal(koinMinorUnitsToIdr(value), null);
  }
});

test('Rupiah-normalized Market Reference prices round up to the next 0.01 Koin', () => {
  assert.equal(marketPriceToKoinMinorUnits('1.230', '100.00'), 123);
  assert.equal(marketPriceToKoinMinorUnits('1.231', '100.01'), 124);
  assert.equal(marketPriceToKoinMinorUnits('0.001', '1.00'), 1);
  assert.equal(marketPriceToKoinMinorUnits('60005', '17500'), 1050087500);
  assert.equal(formatKoinMinorUnits(123), '1.23');
  assert.equal(formatKoinMinorUnits(124), '1.24');
  assert.equal(formatKoinMinorUnits(1050087500), '10500875.00');
  for (const [price, fx] of [['0','100'],['-1','100'],['1','0'],['bad','100'],['1','bad']]) {
    assert.equal(marketPriceToKoinMinorUnits(price, fx), null);
  }
  assert.equal(formatKoinMinorUnits(-1), null);
});
