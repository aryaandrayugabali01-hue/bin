import assert from 'node:assert/strict';
import test from 'node:test';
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
function krakenTicker(price, open) {
  return {
    c: [String(price)], o: String(open),
    h: [String(price * 1.05), String(price * 1.04)],
    l: [String(price * 0.95), String(price * 0.96)],
    v: ['100', '200']
  };
}
function krakenPayload() {
  return {
    error: [],
    result: {
      PAXGUSD: krakenTicker(2000, 1990),
      XXBTZUSD: krakenTicker(90000, 89000),
      XETHZUSD: krakenTicker(3000, 2950),
      BNBUSD: krakenTicker(600, 590),
      SOLUSD: krakenTicker(150, 145),
      XXRPZUSD: krakenTicker(2, 1.9)
    }
  };
}
function binancePayload() {
  return ['PAXG','BTC','ETH','BNB','SOL','XRP'].map((base, index) => ({
    symbol: base + 'USDT',
    lastPrice: String(2000 + index * 10),
    priceChangePercent: '1.25',
    highPrice: String(2100 + index * 10),
    lowPrice: String(1900 + index * 10),
    quoteVolume: '100000'
  }));
}
function coinGeckoPayload() {
  return {
    'pax-gold': { usd: 2000, usd_24h_change: 1.1 },
    bitcoin: { usd: 90000, usd_24h_change: 1.2 },
    ethereum: { usd: 3000, usd_24h_change: 1.3 },
    binancecoin: { usd: 600, usd_24h_change: 1.4 },
    solana: { usd: 150, usd_24h_change: 1.5 },
    ripple: { usd: 2, usd_24h_change: 1.6 }
  };
}

test('market ticker prefers Kraken and returns all ShariaEarn reference assets', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    calls.push(String(url));
    if (String(url).includes('api.kraken.com')) return response(krakenPayload());
    throw new Error('Unexpected provider call: ' + url);
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assert.equal(snapshot.source, 'Kraken');
    assert.equal(snapshot.isLive, true);
    assert.equal(snapshot.stale, false);
    assert.equal(snapshot.markets.length, 7);
    for (const symbol of ['PAXG','BTC','ETH','BNB','SOL','XRP','USDT']) {
      assert.ok(snapshot.markets.some(row => row.base === symbol), 'missing ' + symbol);
    }
    assert.equal(calls.length, 1);
  } finally { globalThis.fetch = originalFetch; }
});

test('market ticker falls back from Kraken to Binance data-api before api.binance.com', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    const value = String(url);
    calls.push(value);
    if (value.includes('api.kraken.com')) return response({ error: ['temporarily unavailable'] }, 503);
    if (value.startsWith('https://data-api.binance.vision/')) return response(binancePayload());
    throw new Error('Unexpected provider call: ' + value);
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assert.equal(snapshot.source, 'Binance');
    assert.equal(snapshot.isLive, true);
    assert.ok(calls[0].includes('api.kraken.com'));
    assert.ok(calls[1].startsWith('https://data-api.binance.vision/'));
  } finally { globalThis.fetch = originalFetch; }
});

test('market ticker falls back to CoinGecko when Kraken and both Binance hosts fail', async () => {
  resetCache();
  const calls = [];
  globalThis.fetch = async url => {
    const value = String(url);
    calls.push(value);
    if (value.includes('coingecko.com')) return response(coinGeckoPayload());
    throw new Error('source offline');
  };
  try {
    const snapshot = await getLiveMarketSnapshot();
    assert.equal(snapshot.source, 'CoinGecko');
    assert.equal(snapshot.isLive, true);
    assert.equal(snapshot.markets.length, 7);
    assert.equal(calls.length, 4);
  } finally { globalThis.fetch = originalFetch; }
});

test('market ticker serves the last validated snapshot for at most 60 seconds', async () => {
  resetCache();
  globalThis.fetch = async url => {
    if (String(url).includes('api.kraken.com')) return response(krakenPayload());
    throw new Error('provider offline');
  };
  let snapshot;
  try {
    snapshot = await getLiveMarketSnapshot();
  } finally { globalThis.fetch = originalFetch; }
  cache.cachedAt = Date.now() - 30000;
  globalThis.fetch = async () => { throw new Error('all public providers offline'); };
  try {
    const stale = await getLiveMarketSnapshot();
    assert.equal(stale.source, snapshot.source);
    assert.equal(stale.stale, true);
    assert.equal(stale.markets.length, 7);
    cache.cachedAt = Date.now() - 61000;
    await assert.rejects(() => getLiveMarketSnapshot(), error => error.code === 'MARKET_DATA_UNAVAILABLE');
  } finally { globalThis.fetch = originalFetch; resetCache(); }
});
