import assert from 'node:assert/strict';
import test from 'node:test';
import { TRADE_QUOTE_MAX_DRIFT_RATIO, isTradeQuoteWithinTolerance } from '../src/trade-quote.js';

test('Trade confirmation accepts small market movement up to the 0.25% limit', () => {
  assert.equal(TRADE_QUOTE_MAX_DRIFT_RATIO, 0.0025);
  assert.equal(isTradeQuoteWithinTolerance(90000, 100, 90100, 100.1), true);
  assert.equal(isTradeQuoteWithinTolerance(90000, 100, 89900, 99.9), true);
});

test('Trade confirmation rejects a price or margin change beyond the 0.25% limit', () => {
  assert.equal(isTradeQuoteWithinTolerance(90000, 100, 90300, 100.2), false);
  assert.equal(isTradeQuoteWithinTolerance(90000, 100, 90100, 100.3), false);
});

test('Trade confirmation rejects incomplete, non-finite, or non-positive quote data', () => {
  assert.equal(isTradeQuoteWithinTolerance(90000, undefined, 90000, 100), false);
  assert.equal(isTradeQuoteWithinTolerance(90000, 100, NaN, 100), false);
  assert.equal(isTradeQuoteWithinTolerance(0, 100, 90000, 100), false);
});
