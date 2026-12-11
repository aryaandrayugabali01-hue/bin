import test from 'node:test';
import assert from 'node:assert/strict';
import { parseKoinMinor, calculateWinMinor, calculateWinQuota, secureRandomInt } from '../src/koin-engine.js';

test('Koin decimal normalization rounds positive fractions up to 0.01', () => {
  assert.equal(parseKoinMinor('0.001'), 1);
  assert.equal(parseKoinMinor('1.231'), 124);
  assert.equal(parseKoinMinor('1.230'), 123);
  assert.equal(parseKoinMinor('9.999'), 1000);
  assert.equal(parseKoinMinor('250.00'), 25000);
  assert.equal(parseKoinMinor('1,231'), 124);
});

test('Koin amount parser rejects zero, negative, malformed and excessive values', () => {
  for (const value of ['0', '-1', '1e3', 'abc', '01.00', '1000000000000.00', '']) {
    assert.throws(() => parseKoinMinor(value));
  }
});

test('payout factor is separate from winrate and payout value is rounded upward', () => {
  assert.equal(calculateWinMinor(1000, 8900), 890);
  assert.equal(calculateWinMinor(1000, 9500), 950);
  assert.equal(calculateWinMinor(1, 8900), 1);
  assert.equal(calculateWinMinor(123, 9300), 115);
  assert.throws(() => calculateWinMinor(1000, 8800));
  assert.throws(() => calculateWinMinor(1000, 9550));
});

test('batch quota is isolated arithmetic with half-up quota rounding', () => {
  assert.equal(calculateWinQuota(100, 6000), 60);
  assert.equal(calculateWinQuota(10, 0), 0);
  assert.equal(calculateWinQuota(10, 10000), 10);
  assert.equal(calculateWinQuota(3, 5000), 2);
  assert.equal(calculateWinQuota(7, 2500), 2);
  assert.throws(() => calculateWinQuota(0, 5000));
  assert.throws(() => calculateWinQuota(10, 10001));
});

test('secure random integer always stays inside the requested range', () => {
  for (const max of [1, 2, 7, 100, 10000]) {
    for (let i = 0; i < 25; i++) {
      const value = secureRandomInt(max);
      assert.ok(Number.isInteger(value));
      assert.ok(value >= 0 && value < max);
    }
  }
});
