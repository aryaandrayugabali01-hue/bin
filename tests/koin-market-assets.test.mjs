import assert from 'node:assert/strict';
import test from 'node:test';
import { BINER_MARKET_ASSETS, BINER_KOIN_REFERENCE_SYMBOLS } from '../src/market-assets.js';
import { getLiveMarketSnapshot } from '../src/market-data.js';
import { validateRoundInput } from '../src/koin-engine.js';

const originalFetch = globalThis.fetch;
const cache = globalThis.__binerMarketTickerSnapshot;

function resetMarketCache() {
  cache.cachedAt = 0;
  cache.data = null;
}
function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
function mockTicker(symbol, index) {
  return {
    symbol,
    lastPrice: String(100 + index),
    priceChangePercent: '1.25',
    highPrice: String(110 + index),
    lowPrice: String(90 + index),
    quoteVolume: '123456.78'
  };
}

test('BINER exposes the exact 12 approved Binance USDT reference pairs', () => {
  assert.equal(BINER_MARKET_ASSETS.length, 12);
  assert.equal(BINER_KOIN_REFERENCE_SYMBOLS.length, 12);
  assert.deepEqual(
    BINER_MARKET_ASSETS.map(asset => asset.pair),
    ['BTC/USDT','ETH/USDT','BNB/USDT','SOL/USDT','XRP/USDT','DOGE/USDT',
      'ADA/USDT','TRX/USDT','LINK/USDT','AVAX/USDT','LTC/USDT','BCH/USDT']
  );
  assert.equal(new Set(BINER_KOIN_REFERENCE_SYMBOLS).size, 12);
});

test('Koin round backend accepts all 12 assets and rejects retired FX symbols', () => {
  for (const symbol of BINER_KOIN_REFERENCE_SYMBOLS) {
    const input = validateRoundInput({ symbol, direction: 'UP', duration: 15, stake: '100.00' });
    assert.equal(input.symbol, symbol);
    assert.equal(input.direction, 'NAIK');
    assert.equal(input.duration, 15);
    assert.equal(input.stakeCents, 10000);
  }
  for (const symbol of ['XAU/USD', 'EUR/USD', 'DOGE/USD', 'BTCUSD']) {
    assert.throws(() => validateRoundInput({
      symbol, direction: 'UP', duration: 15, stake: '100.00'
    }), error => error.code === 'INVALID_SYMBOL');
  }
});

test('Binance Spot is the primary complete 12-asset market snapshot', async () => {
  resetMarketCache();
  const requested = [];
  globalThis.fetch = async url => {
    const parsed = new URL(String(url));
    assert.equal(parsed.hostname, 'data-api.binance.vision');
    assert.equal(parsed.pathname, '/api/v3/ticker/24hr');
    const symbols = JSON.parse(parsed.searchParams.get('symbols'));
    requested.push(...symbols);
    return jsonResponse(symbols.map((symbol, index) => mockTicker(symbol, index)));
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assert.equal(snapshot.source, 'Binance Spot');
    assert.equal(snapshot.isLive, true);
    assert.equal(snapshot.stale, false);
    for (const asset of BINER_MARKET_ASSETS) {
      const row = snapshot.markets.find(item => item.base === asset.base);
      assert.ok(row, 'missing ' + asset.base);
      assert.equal(row.symbol, asset.symbol);
      assert.equal(row.name, asset.name);
      assert.equal(row.source, 'Binance Spot');
      assert.ok(row.price > 0);
      assert.equal(row.change24h, 1.25);
    }
    assert.ok(requested.includes('PAXGUSDT'), 'legacy public PAXG reference remains available');
    assert.equal(snapshot.markets.find(item => item.base === 'USDT').price, 1);
  } finally {
    globalThis.fetch = originalFetch;
    resetMarketCache();
  }
});

test('No-key OKX Spot fallback returns the same complete 12-asset catalogue', async () => {
  resetMarketCache();
  const okxPayload = {
    code: '0',
    msg: '',
    data: [
      ...BINER_MARKET_ASSETS.map((asset, index) => ({
        instType: 'SPOT', instId: asset.base + '-USDT',
        last: String(10 + index), open24h: '10',
        high24h: String(11 + index), low24h: String(9 + index), volCcy24h: '123456'
      })),
      { instType: 'SPOT', instId: 'PAXG-USDT', last: '3000', open24h: '2990',
        high24h: '3050', low24h: '2950', volCcy24h: '200000' }
    ]
  };
  globalThis.fetch = async url => {
    const parsed = new URL(String(url));
    if (parsed.hostname.includes('binance')) return jsonResponse({ error: 'temporarily unavailable' }, 503);
    if (parsed.hostname === 'www.okx.com') return jsonResponse(okxPayload);
    throw new Error('Unexpected provider ' + parsed.hostname);
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assert.equal(snapshot.source, 'OKX Spot');
    assert.equal(snapshot.isLive, true);
    for (const asset of BINER_MARKET_ASSETS) {
      const row = snapshot.markets.find(item => item.base === asset.base);
      assert.ok(row, 'missing fallback asset ' + asset.base);
      assert.equal(row.price, 10 + BINER_MARKET_ASSETS.indexOf(asset));
      assert.equal(row.source, 'OKX Spot');
    }
  } finally {
    globalThis.fetch = originalFetch;
    resetMarketCache();
  }
});

test('Member UI contains live Binance stream wiring and reference-only disclosure', async () => {
  const { readFile } = await import('node:fs/promises');
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.ok(ui.includes('wss://data-stream.binance.vision:443/stream?streams='));
  assert.ok(ui.includes('memberKoinStartMarketFeed'));
  assert.ok(ui.includes('data-member-market-price'));
  assert.ok(ui.includes('Harga live hanya referensi visual; tidak menentukan hasil ronde.'));
  assert.ok(ui.includes('Harga Binance Spot hanya referensi visual'));
});
