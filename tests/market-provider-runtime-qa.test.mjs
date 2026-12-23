import assert from 'node:assert/strict';
import test from 'node:test';
import {
  validateTick,
  validateBiquoteCandles,
  frankfurterStatus,
  CHART_INTERVALS,
  CANONICAL_SYMBOLS
} from '../scripts/market-provider-runtime-qa.mjs';

test('runtime QA pins the twelve canonical symbols and six visual chart intervals', () => {
  assert.deepEqual(CANONICAL_SYMBOLS, [
    'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
    'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
  ]);
  assert.deepEqual(CHART_INTERVALS, {
    M1:'1m',M5:'5m',M15:'15m',M30:'30m',H1:'1h',H4:'4h'
  });
});

test('runtime QA accepts only exact, open, timestamped and reproducible fresh quotes', () => {
  const now = Date.parse('2026-12-23T12:00:00.000Z');
  const fresh = validateTick({
    symbol:'XAUUSD',bid:'2000.00',ask:'2000.20',mid:'2000.10',
    timestamp:'2026-12-23T11:59:59.000Z',source:'QA source',marketState:'open'
  },'XAUUSD',now);
  assert.equal(fresh.status,'FRESH');
  assert.equal(fresh.age_ms,1000);

  const stale = validateTick({
    symbol:'XAUUSD',bid:'2000.00',ask:'2000.20',mid:'2000.10',
    timestamp:'2026-12-23T11:59:54.999Z',source:'QA source',marketState:'open'
  },'XAUUSD',now);
  assert.equal(stale.status,'STALE');

  const closed = validateTick({
    symbol:'XAUUSD',bid:'2000.00',ask:'2000.20',mid:'2000.10',
    timestamp:'2026-12-23T11:59:59.000Z',source:'QA source',marketState:'closed'
  },'XAUUSD',now);
  assert.equal(closed.status,'UNAVAILABLE');

  const mismatch = validateTick({
    symbol:'XAGUSD',bid:'2000.00',ask:'2000.20',mid:'2000.10',
    timestamp:'2026-12-23T11:59:59.000Z',source:'QA source',marketState:'open'
  },'XAUUSD',now);
  assert.equal(mismatch.status,'INVALID_DATA');

  const badMid = validateTick({
    symbol:'XAUUSD',bid:'2000.00',ask:'2000.20',mid:'2001.00',
    timestamp:'2026-12-23T11:59:59.000Z',source:'QA source',marketState:'open'
  },'XAUUSD',now);
  assert.equal(badMid.status,'INVALID_DATA');
});

test('runtime QA excludes open/backfilled candles and requires at least two valid closed bars', () => {
  const now=Date.parse('2026-12-23T12:01:00.000Z');
  const result = validateBiquoteCandles({symbol:'XAUUSD',interval:'15m',bars:[
    {openTime:'2026-12-23T12:00:00Z',open:2005,high:2012,low:2002,close:2010,isOpen:true},
    {openTime:'2026-12-23T11:45:00Z',open:2000,high:2010,low:1995,close:2005,isOpen:false,backfilled:false},
    {openTime:'2026-12-23T11:30:00Z',open:1990,high:2000,low:1980,close:1995,isOpen:false,backfilled:false},
    {openTime:'2026-12-23T11:15:00Z',open:1980,high:1990,low:1970,close:1985,isOpen:false,backfilled:true}
  ]},'XAUUSD','15m',now);
  assert.equal(result.status,'AVAILABLE');
  assert.equal(result.returned,4);
  assert.equal(result.valid_closed_non_backfilled,2);

  const onlyOne = validateBiquoteCandles({symbol:'XAUUSD',interval:'15m',bars:[
    {openTime:'2026-12-23T12:00:00Z',open:2005,high:2012,low:2002,close:2010,isOpen:true},
    {openTime:'2026-12-23T11:45:00Z',open:2000,high:2010,low:1995,close:2005,isOpen:false,backfilled:false}
  ]},'XAUUSD','15m',now);
  assert.equal(onlyOne.status,'UNAVAILABLE');
  assert.equal(onlyOne.valid_closed_non_backfilled,1);

  const mismatch=validateBiquoteCandles({symbol:'XAGUSD',interval:'15m',bars:[
    {openTime:'2026-12-23T11:45:00Z',open:2000,high:2010,low:1995,close:2005},
    {openTime:'2026-12-23T11:30:00Z',open:1990,high:2000,low:1980,close:1995}
  ]},'XAUUSD','15m',now);
  assert.equal(mismatch.status,'INVALID_DATA');
});

test('Frankfurter daily reference freshness uses the 72-hour threshold and rejects invalid dates', () => {
  const now = Date.parse('2026-12-23T12:00:00.000Z');
  assert.equal(frankfurterStatus('2026-12-22',now),'FRESH');
  assert.equal(frankfurterStatus('2026-12-20',now),'STALE');
  assert.equal(frankfurterStatus('2026-12-24',now),'INVALID_DATA');
  assert.equal(frankfurterStatus('2026-02-30',now),'INVALID_DATA');
});
