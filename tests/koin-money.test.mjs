import assert from 'node:assert/strict';
import test from 'node:test';
import { convertIdrAssetReferencePriceToKoin, formatKoinSubunits, parseKoinSubunits } from '../src/koin.js';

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

test('IDR asset reference conversion uses fixed backend-only Rp100 basis and ceiling', () => {
  assert.equal(convertIdrAssetReferencePriceToKoin('67587669'), 675877);
  assert.equal(convertIdrAssetReferencePriceToKoin('100'), 1);
  assert.equal(convertIdrAssetReferencePriceToKoin('101'), 2);
  assert.equal(convertIdrAssetReferencePriceToKoin('1'), 1);
  assert.equal(convertIdrAssetReferencePriceToKoin('200'), 2);
});
test('IDR asset reference conversion rejects non-integer, zero and unsafe inputs', () => {
  for (const value of ['', '0', '-100', '+100', '100.00', '1,000', '1e6', '  ', '9007199254740991000']) {
    assert.throws(() => convertIdrAssetReferencePriceToKoin(value), error => error.code === 'INVALID_IDR_REFERENCE_PRICE' || error.code === 'IDR_REFERENCE_PRICE_TOO_LARGE');
  }
  assert.throws(() => convertIdrAssetReferencePriceToKoin(100), { code:'INVALID_IDR_REFERENCE_PRICE' });
});
