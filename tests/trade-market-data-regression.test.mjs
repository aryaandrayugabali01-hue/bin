import assert from 'node:assert/strict';
import test from 'node:test';
import { getLiveTradeMarketData } from '../src/market-data.js';

const originalFetch = globalThis.fetch;
const cache = globalThis.__binerLiveTradeMarketCache;
function resetCache() {
  cache.clear();
}
function response(payload) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
function mockBinance(symbol) {
  return async url => {
    const value = String(url);
    if (value.includes('/klines?')) {
      const now = Date.now();
      return response(Array.from({ length: 30 }, (_, index) => {
        const price = 90000 + index * 10;
        return [now - (29 - index) * 60000, String(price), String(price + 100),
          String(price - 100), String(price + 50), '1.23456789', now, '123456'];
      }));
    }
    if (value.includes('/depth?')) {
      return response({
        asks: [['90100.12', '0.00001234'], ['90100.13', '0.00005678']],
        bids: [['90099.98', '0.00002345'], ['90099.97', '0.00006789']]
      });
    }
    if (value.includes('/ticker/24hr?')) {
      assert.ok(value.includes('symbol=' + symbol));
      return response({
        lastPrice: '90050.00', priceChangePercent: '1.25',
        highPrice: '91000.00', lowPrice: '89000.00', quoteVolume: '123456'
      });
    }
    throw new Error('Unexpected Binance URL: ' + value);
  };
}

test('Trade order book keeps BTC quantities smaller than 0.0001 visible', async () => {
  resetCache();
  globalThis.fetch = mockBinance('BTCUSDT');
  try {
    const market = await getLiveTradeMarketData('BTC', '1m');
    assert.equal(market.asks[0].qty, '0.00001234');
    assert.equal(market.bids[0].qty, '0.00002345');
    assert.equal(market.asks[0].price, '90100.1200');
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('GOLD Trade feed explicitly identifies its PAXG proxy mapping', async () => {
  resetCache();
  globalThis.fetch = mockBinance('PAXGUSDT');
  try {
    const market = await getLiveTradeMarketData('GOLD', '1m');
    assert.equal(market.symbol, 'GOLD');
    assert.equal(market.source, 'Binance Spot · PAXG proxy');
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});

test('Kraken 1M fallback aggregates daily candles into calendar-month candles', async () => {
  resetCache();
  const dailyRows = Array.from({ length: 65 }, (_, index) => {
    const timestamp = Date.UTC(2026, 0, 1 + index) / 1000;
    const open = 100 + index;
    return [timestamp, String(open), String(open + 10), String(open - 5),
      String(open + 2), String(open + 1), '1.0', '100'];
  });
  globalThis.fetch = async url => {
    const value = String(url);
    if (value.includes('binance')) return new Response('{}', { status: 503 });
    if (value.includes('/OHLC?')) {
      assert.ok(value.includes('interval=1440'));
      return response({ error: [], result: { XBTUSD: dailyRows, last: 0 } });
    }
    if (value.includes('/Depth?')) {
      return response({ error: [], result: { XXBTZUSD: {
        asks: [['133.0000', '0.5'], ['134.0000', '0.4']],
        bids: [['132.0000', '0.6'], ['131.0000', '0.3']]
      } } });
    }
    if (value.includes('/Ticker?')) {
      return response({ error: [], result: { XXBTZUSD: {
        c: ['132.0000', '1'], o: '100.0000', h: ['140.0000', '140.0000'],
        l: ['95.0000', '95.0000'], v: ['65.0', '65.0']
      } } });
    }
    throw new Error('Unexpected market URL: ' + value);
  };
  try {
    const market = await getLiveTradeMarketData('BTC', '1M');
    assert.equal(market.source, 'Kraken');
    assert.equal(market.candles.length, 3);
    assert.deepEqual(market.candles.map(candle => candle.t), [
      Date.UTC(2026, 0, 1), Date.UTC(2026, 1, 1), Date.UTC(2026, 2, 1)
    ]);
    assert.equal(market.candles[0].open, 100);
    assert.equal(market.candles[0].close, 132);
    assert.equal(market.candles[0].high, 140);
    assert.equal(market.candles[0].low, 95);
    assert.equal(market.candles[0].volume, 31);
  } finally {
    globalThis.fetch = originalFetch;
    resetCache();
  }
});


test('BNB, SOL and XRP are supported by live Trade market data', async () => {
  for (const symbol of ['BNB', 'SOL', 'XRP']) {
    resetCache();
    globalThis.fetch = mockBinance(symbol + 'USDT');
    try {
      const market = await getLiveTradeMarketData(symbol, '1m');
      assert.equal(market.symbol, symbol);
      assert.equal(market.source, 'Binance Spot');
      assert.equal(market.stale, false);
      assert.ok(market.candles.length >= 2);
      assert.ok(market.asks.length > 0 && market.bids.length > 0);
    } finally {
      globalThis.fetch = originalFetch;
      resetCache();
    }
  }
});
