import assert from 'node:assert/strict';
import test from 'node:test';
import { BINER_MARKET_ASSETS } from '../src/market-assets.js';
import { getLiveMarketSnapshot } from '../src/market-data.js';

const originalFetch = globalThis.fetch;
const marketCache = globalThis.__binerKoinMarketSnapshot;
const fxCache = globalThis.__binerKoinFxRateCache;
function resetCache() {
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
function krakenTicker() {
  return {
    error: [],
    result: Object.fromEntries(['BCHUSD','XBTEUR','XBTUSD','XDGUSD','ETHUSD','LTCUSD'].map(key => [
      key, {
        a:['101','1','1'], b:['100','1','1'], c:['100.5','1'],
        o:'95', h:['110','110'], l:['90','90']
      }
    ]))
  };
}
test('Kraken fallback exposes only symbols it actually returned as fresh prices', async () => {
  resetCache();
  globalThis.fetch = async url => {
    const parsed = new URL(String(url));
    if (parsed.hostname === 'biquote.io') return response({ data: [] });
    if (parsed.hostname === 'api.kraken.com') return response(krakenTicker());
    if (parsed.hostname === 'api.frankfurter.dev') {
      const currency = parsed.pathname.split('/').slice(-2)[0].toUpperCase();
      return response({ date:'2026-12-19', rate:currency==='EUR'?18000:16000 });
    }
    throw new Error('Unexpected source ' + parsed.hostname);
  };
  try {
    const snapshot = await getLiveMarketSnapshot({ force:true });
    assert.equal(snapshot.markets.length, BINER_MARKET_ASSETS.length);
    for (const symbol of ['BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']) {
      const row=snapshot.markets.find(item=>item.symbol===symbol);
      assert.ok(row && row.price>0);
      assert.equal(row.source,'Kraken Public Market Data');
    }
    for (const symbol of ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD']) {
      const row=snapshot.markets.find(item=>item.symbol===symbol);
      assert.equal(row.price,null);
      assert.equal(row.isLive,false);
    }
    assert.equal(snapshot.marketAvailable,false);
  } finally {
    globalThis.fetch=originalFetch;
    resetCache();
  }
});
