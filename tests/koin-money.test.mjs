import assert from 'node:assert/strict';
import test from 'node:test';
import { formatKoinSubunits, parseKoinSubunits } from '../src/koin.js';

test('Koin input rounds absolute values upward to 0.01 precision', () => {
  assert.equal(formatKoinSubunits(parseKoinSubunits('0.001')), '0.01');
  assert.equal(formatKoinSubunits(parseKoinSubunits('1.230')), '1.23');
  assert.equal(formatKoinSubunits(parseKoinSubunits('1.231')), '1.24');
  assert.equal(formatKoinSubunits(parseKoinSubunits('9.999')), '10.00');
  assert.equal(formatKoinSubunits(parseKoinSubunits('100.0000')), '100.00');
});

test('Koin formatter preserves signed integer subunits without floating-point arithmetic', () => {
  assert.equal(formatKoinSubunits(0), '0.00');
  assert.equal(formatKoinSubunits(1), '0.01');
  assert.equal(formatKoinSubunits(123), '1.23');
  assert.equal(formatKoinSubunits(-123), '-1.23');
  assert.equal(formatKoinSubunits(9007199254740991), '90071992547409.91');
});

test('Koin amount parser rejects zero, negatives, exponent notation, numeric JSON and unsafe values', () => {
  for (const value of ['0', '0.000', '-1', '+1', '1e3', '1,25', '', '  ', '90071992547409.92']) {
    assert.throws(() => parseKoinSubunits(value), { code: 'INVALID_KOIN_AMOUNT' });
  }
  assert.throws(() => parseKoinSubunits(100), { code: 'INVALID_KOIN_AMOUNT' });
});

test('Koin input parsing accepts a maximum safe number of subunits exactly', () => {
  assert.equal(parseKoinSubunits('90071992547409.91'), Number.MAX_SAFE_INTEGER);
});
