import assert from 'node:assert/strict';
import test from 'node:test';
import { BINER_MARKET_ASSETS, BINER_KOIN_REFERENCE_SYMBOLS } from '../src/market-assets.js';
import { getLiveMarketSnapshot, getKoinMarketEntrySnapshot } from '../src/market-data.js';
import { validateRoundInput } from '../src/koin-engine.js';

const originalFetch = globalThis.fetch;
const marketCache = globalThis.__binerKoinMarketSnapshot;
const fxCache = globalThis.__binerKoinFxRateCache;

function resetCaches() {
  marketCache.cachedAt = 0;
  marketCache.data = null;
  fxCache.cachedAt = 0;
  fxCache.data = null;
}
function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
function biQuotePayload({ omit = [], overrides = {} } = {}) {
  const now = Date.now();
  const data = BINER_MARKET_ASSETS
    .filter(asset => !omit.includes(asset.symbol))
    .map((asset, index) => {
      const row = {
        symbol: asset.symbol,
        bid: String(100 + index - 0.01),
        ask: String(100 + index + 0.01),
        mid: String(100 + index),
        dayDiffPercent: '1.25',
        marketState: 'open',
        stale: false,
        quoteAgeSeconds: 1,
        timestamp: new Date(now - 1000).toISOString(),
        source: 'BiQuote MT5 Market Data'
      };
      return { ...row, ...(overrides[asset.symbol] || {}) };
    });
  return { data };
}
async function mockProviders(options = {}) {
  const quotes = biQuotePayload(options);
  globalThis.fetch = async url => {
    const parsed = new URL(String(url));
    if (parsed.hostname === 'biquote.io') return response(quotes);
    if (parsed.hostname === 'api.frankfurter.dev') {
      const currency = parsed.pathname.split('/').slice(-2)[0].toUpperCase();
      return response({
        date: '2026-12-19',
        base: currency,
        quote: 'IDR',
        rate: currency === 'EUR' ? 18000 : 16000
      });
    }
    if (parsed.hostname === 'api.kraken.com') return response(krakenPayload());
    throw new Error('Unexpected market provider ' + parsed.hostname);
  };
}
function krakenPayload() {
  const ticker = {
    a: ['101.00', '1', '1.0'], b: ['100.00', '1', '1.0'],
    c: ['100.50', '1'], o: '95.00',
    h: ['110.00', '110.00'], l: ['90.00', '90.00']
  };
  return {
    error: [],
    result: {
      BCHUSD: ticker,
      XBTEUR: ticker,
      XBTUSD: ticker,
      XDGUSD: ticker,
      ETHUSD: ticker,
      LTCUSD: ticker
    }
  };
}

test('BINER uses exactly the 12 clean symbols from the approved asset screenshot', () => {
  assert.deepEqual(BINER_KOIN_REFERENCE_SYMBOLS, [
    'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
    'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
  ]);
  assert.equal(BINER_MARKET_ASSETS.length, 12);
  assert.deepEqual(
    BINER_MARKET_ASSETS.map(asset => asset.category),
    ['Metals','Metals','FX Majors','FX Majors','FX Majors','FX Majors',
      'Crypto','Crypto','Crypto','Crypto','Crypto','Crypto']
  );
  assert.equal(new Set(BINER_KOIN_REFERENCE_SYMBOLS).size, 12);
});

test('New Koin rounds accept only the 12 clean symbols and reject legacy suffix/quote formats', () => {
  for (const symbol of BINER_KOIN_REFERENCE_SYMBOLS) {
    const input = validateRoundInput({ symbol, direction: 'UP', duration: 15, stake: '100.00' });
    assert.equal(input.symbol, symbol);
    assert.equal(input.direction, 'NAIK');
    assert.equal(input.duration, 15);
    assert.equal(input.stakeCents, 10000);
  }
  for (const symbol of [
    'BTC/USDT','XAU/USD','EUR/USD','XAGUSD.vxc','XAUUSD.vxc',
    'BTCUSD.vxc','EURUSD.vxc','AUDUSD.vxc','BTCUSD.CENT'
  ]) {
    assert.throws(() => validateRoundInput({
      symbol, direction: 'UP', duration: 15, stake: '100.00'
    }), error => error.code === 'INVALID_SYMBOL', symbol);
  }
});

test('BiQuote live quotes are converted with dated Frankfurter rates at Rp100 per Koin', async () => {
  resetCaches();
  await mockProviders({
    overrides: {
      XAGUSD: { mid: '10.001', bid: '10.000', ask: '10.002' },
      BTCEUR: { mid: '1000.125', bid: '1000.12', ask: '1000.13' }
    }
  });
  try {
    const snapshot = await getLiveMarketSnapshot({ force: true });
    assert.equal(snapshot.marketAvailable, true);
    assert.equal(snapshot.conversionAvailable, true);
    assert.equal(snapshot.conversionSource, 'Frankfurter');
    assert.equal(snapshot.source, 'BiQuote / Kraken');
    assert.equal(snapshot.markets.length, 12);
    const silver = snapshot.markets.find(row => row.symbol === 'XAGUSD');
    assert.equal(silver.price, 10.001);
    assert.equal(silver.quote, 'USD');
    assert.equal(silver.priceKoin, 1601);
    assert.equal(silver.fxToIdr, 16000);
    assert.equal(silver.fxRateDate, '2026-12-19');
    const bitcoinEuro = snapshot.markets.find(row => row.symbol === 'BTCEUR');
    assert.equal(bitcoinEuro.quote, 'EUR');
    assert.equal(bitcoinEuro.priceKoin, Math.ceil(1000.125 * 18000 / 100));
    assert.equal(bitcoinEuro.fxToIdr, 18000);
  } finally {
    globalThis.fetch = originalFetch;
    resetCaches();
  }
});

test('server captures a fresh live entry price, Koin estimate, FX rate and provider timestamp', async () => {
  resetCaches();
  await mockProviders({ overrides: { BTCUSD: { mid: '42000.25', bid: '42000.20', ask: '42000.30' } } });
  try {
    const entry = await getKoinMarketEntrySnapshot('BTCUSD');
    assert.equal(entry.currency, 'USD');
    assert.equal(entry.price, 42000.25);
    assert.equal(entry.priceKoin, Math.ceil(42000.25 * 16000 / 100));
    assert.equal(entry.fxToIdr, 16000);
    assert.equal(entry.fxRateDate, '2026-12-19');
    assert.equal(entry.fxSource, 'Frankfurter');
    assert.equal(entry.source, 'BiQuote MT5 Market Data');
    assert.ok(Number.isFinite(Date.parse(entry.priceAt)));
    assert.ok(entry.quoteAgeSeconds <= 30);
  } finally {
    globalThis.fetch = originalFetch;
    resetCaches();
  }
});

test('new rounds cannot start from closed or stale quotes', async () => {
  resetCaches();
  await mockProviders({
    overrides: {
      XAUUSD: { marketState: 'closed', quoteAgeSeconds: 2 },
      XAGUSD: { stale: true, quoteAgeSeconds: 31, timestamp: new Date(Date.now() - 31000).toISOString() }
    }
  });
  try {
    await assert.rejects(
      () => getKoinMarketEntrySnapshot('XAUUSD'),
      error => error.code === 'MARKET_PRICE_NOT_LIVE'
    );
    await assert.rejects(
      () => getKoinMarketEntrySnapshot('XAGUSD'),
      error => error.code === 'MARKET_PRICE_NOT_LIVE'
    );
  } finally {
    globalThis.fetch = originalFetch;
    resetCaches();
  }
});

test('Kraken public ticker fills missing crypto symbols but does not fabricate missing metal or FX prices', async () => {
  resetCaches();
  const crypto = ['BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
  const quotes = biQuotePayload({ omit: crypto });
  globalThis.fetch = async url => {
    const parsed = new URL(String(url));
    if (parsed.hostname === 'biquote.io') return response(quotes);
    if (parsed.hostname === 'api.kraken.com') return response(krakenPayload());
    if (parsed.hostname === 'api.frankfurter.dev') {
      const currency = parsed.pathname.split('/').slice(-2)[0].toUpperCase();
      return response({ date: '2026-12-19', rate: currency === 'EUR' ? 18000 : 16000 });
    }
    throw new Error('Unexpected provider ' + parsed.hostname);
  };
  try {
    const snapshot = await getLiveMarketSnapshot({ force: true });
    for (const symbol of crypto) {
      const row = snapshot.markets.find(item => item.symbol === symbol);
      assert.ok(row && row.price > 0, 'missing Kraken fallback ' + symbol);
      assert.equal(row.source, 'Kraken Public Market Data');
      assert.equal(row.isLive, true);
    }
    assert.equal(snapshot.markets.find(row => row.symbol === 'XAUUSD').source, 'BiQuote MT5 Market Data');
  } finally {
    globalThis.fetch = originalFetch;
    resetCaches();
  }
});

test('Member UI displays converted prices and polls market without Binance suffix or stream coupling', async () => {
  const { readFile } = await import('node:fs/promises');
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.ok(ui.includes('1 Koin = Rp100'));
  assert.ok(ui.includes('memberKoinMarketPriceText'));
  assert.ok(ui.includes('window.setInterval(refreshMarket,5000)'));
  assert.ok(ui.includes('data-member-market-price'));
  assert.ok(!ui.includes('wss://data-stream.binance.vision'));
  assert.ok(!ui.includes('BTC/USDT'));
});
