import assert from 'node:assert/strict';
import test from 'node:test';
import { BINER_MARKET_ASSETS } from '../src/market-assets.js';
import { getLiveMarketSnapshot } from '../src/market-data.js';

const originalFetch = globalThis.fetch;
const cache = globalThis.__binerMarketTickerSnapshot;

function resetCache() {
  cache.cachedAt = 0;
  cache.data = null;
}
function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}
function binancePayload(includePaxg = true) {
  const assets = BINER_MARKET_ASSETS.map((asset, index) => ({
    symbol: asset.symbol,
    lastPrice: String(100 + index),
    priceChangePercent: String(index + 0.25),
    highPrice: String(110 + index),
    lowPrice: String(90 + index),
    quoteVolume: '100000'
  }));
  if (includePaxg) assets.push({
    symbol: 'PAXGUSDT',
    lastPrice: '3000',
    priceChangePercent: '0.5',
    highPrice: '3050',
    lowPrice: '2950',
    quoteVolume: '250000'
  });
  return assets;
}
function coinGeckoPayload() {
  return Object.fromEntries([
    ...BINER_MARKET_ASSETS.map((asset, index) => [asset.coinGeckoId, {
      usd: 100 + index,
      usd_24h_change: index + 0.5
    }]),
    ['pax-gold', { usd: 3000, usd_24h_change: 0.5 }]
  ]);
}
function assertTwelveAssetSnapshot(snapshot, expectedSource) {
  assert.equal(snapshot.source, expectedSource);
  assert.equal(snapshot.isLive, true);
  assert.equal(snapshot.stale, false);
  for (const asset of BINER_MARKET_ASSETS) {
    const row = snapshot.markets.find(item => item.base === asset.base);
    assert.ok(row, 'missing ' + asset.base);
    assert.equal(row.symbol, asset.symbol);
    assert.equal(row.name, asset.name);
    assert.ok(row.price > 0);
  }
  assert.ok(snapshot.markets.some(row => row.base === 'USDT'));
}

test('market ticker prefers Binance Spot and returns all 12 approved assets', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    calls.push(String(url));
    const parsed = new URL(String(url));
    assert.equal(parsed.hostname, 'data-api.binance.vision');
    assert.equal(parsed.pathname, '/api/v3/ticker/24hr');
    const requested = JSON.parse(parsed.searchParams.get('symbols'));
    assert.equal(requested.length, 13);
    for (const asset of BINER_MARKET_ASSETS) assert.ok(requested.includes(asset.symbol));
    assert.ok(requested.includes('PAXGUSDT'));
    return response(binancePayload());
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assertTwelveAssetSnapshot(snapshot, 'Binance Spot');
    assert.equal(snapshot.markets.length, 14);
    assert.equal(calls.length, 1);
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('market ticker uses Binance api.binance.com when its public data API host fails', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    const value = String(url);
    calls.push(value);
    const parsed = new URL(value);
    if (parsed.hostname === 'data-api.binance.vision') return response({ error: 'temporarily unavailable' }, 503);
    if (parsed.hostname === 'api.binance.com') return response(binancePayload());
    throw new Error('Unexpected provider call: ' + value);
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assertTwelveAssetSnapshot(snapshot, 'Binance Spot');
    assert.equal(calls.length, 2);
    assert.ok(calls[0].startsWith('https://data-api.binance.vision/'));
    assert.ok(calls[1].startsWith('https://api.binance.com/'));
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('market ticker falls back to CoinGecko when both Binance Spot hosts fail', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    const value = String(url);
    calls.push(value);
    if (value.includes('coingecko.com')) return response(coinGeckoPayload());
    return response({ error: 'source offline' }, 503);
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assertTwelveAssetSnapshot(snapshot, 'CoinGecko');
    assert.equal(snapshot.markets.length, 14);
    assert.equal(calls.length, 3);
    for (const asset of BINER_MARKET_ASSETS) {
      const row = snapshot.markets.find(item => item.base === asset.base);
      assert.equal(row.price, 100 + BINER_MARKET_ASSETS.indexOf(asset));
    }
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('market ticker serves the last validated 12-asset snapshot for at most 60 seconds', async () => {
  resetCache();
  globalThis.fetch = async url => {
    assert.ok(String(url).startsWith('https://data-api.binance.vision/'));
    return response(binancePayload());
  };
  let snapshot;
  try {
    snapshot = await getLiveMarketSnapshot();
  } finally {
    globalThis.fetch = originalFetch;
  }
  cache.cachedAt = Date.now() - 30000;
  globalThis.fetch = async () => response({ error: 'all public providers offline' }, 503);
  try {
    const stale = await getLiveMarketSnapshot();
    assert.equal(stale.source, snapshot.source);
    assert.equal(stale.stale, true);
    assert.equal(stale.markets.length, 14);
    cache.cachedAt = Date.now() - 61000;
    await assert.rejects(() => getLiveMarketSnapshot(), error => error.code === 'MARKET_DATA_UNAVAILABLE');
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('a partial Binance and CoinGecko snapshot never becomes a live 12-asset catalogue', async () => {
  resetCache();
  const partial = Object.fromEntries(
    BINER_MARKET_ASSETS.slice(0, 11).map((asset, index) => [asset.coinGeckoId, {
      usd: 100 + index,
      usd_24h_change: 1
    }])
  );
  globalThis.fetch = async url => {
    const value = String(url);
    if (value.includes('coingecko.com')) return response(partial);
    return response({ error: 'offline' }, 503);
  };
  try {
    await assert.rejects(() => getLiveMarketSnapshot(), error => error.code === 'MARKET_DATA_UNAVAILABLE');
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});
