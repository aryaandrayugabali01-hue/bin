import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/index.js';

test('market endpoint remains a valid response when all quote providers are offline', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.__binerKoinMarketSnapshot.cachedAt = 0;
  globalThis.__binerKoinMarketSnapshot.data = null;
  globalThis.fetch = async () => { throw new Error('offline market fixture'); };
  try {
    const env = { DB: { prepare: () => ({ first: async () => ({ is_paused: 0 }) }) } };
    const response = await app.fetch(new Request('https://biner.web.id/api/market'), env, {});
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.ok, true);
    assert.equal(body.marketAvailable, false);
    assert.equal(body.isLive, false);
    assert.equal(body.conversionAvailable, false);
    assert.equal(body.markets.length, 12);
    assert.deepEqual(
      body.markets.map(row => row.symbol),
      ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
        'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']
    );
    assert.ok(body.markets.every(row => row.price === null && row.isLive === false));
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.__binerKoinMarketSnapshot.cachedAt = 0;
    globalThis.__binerKoinMarketSnapshot.data = null;
  }
});
