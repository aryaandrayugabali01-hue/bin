import assert from 'node:assert/strict';
import test from 'node:test';
import { getLiveKoinMarketData } from '../src/market-data.js';
import { handleKoinRequest } from '../src/koin-engine.js';

const originalFetch = globalThis.fetch;

function response(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function dateTime(milliseconds) {
  return new Date(milliseconds).toISOString().replace('T',' ').slice(0,19);
}

function series(last = dateTime(Date.now()-30_000), first = dateTime(Date.now()-30*60_000)) {
  return {
    meta: { symbol: 'QA', interval: '30min', currency_base: 'USD', currency_quote: 'USD' },
    values: [
      { datetime: last, open: '2010', high: '2020', low: '2005', close: '2015', volume: '0' },
      { datetime: first, open: '2000', high: '2012', low: '1998', close: '2010', volume: '0' }
    ]
  };
}

test('XAU/USD 30-minute reference candles are validated and returned in ascending UTC order', async () => {
  let requestUrl = '';
  let authorization = '';
  globalThis.fetch = async (url, options = {}) => {
    requestUrl = String(url);
    authorization = options.headers?.Authorization || '';
    return response(series());
  };
  try {
    const data = await getLiveKoinMarketData({ TWELVE_DATA_API_KEY: 'test-only-key' }, 'XAU/USD', '30min');
    const parsed = new URL(requestUrl);
    assert.equal(parsed.pathname, '/time_series');
    assert.equal(parsed.searchParams.get('symbol'), 'XAU/USD');
    assert.equal(parsed.searchParams.get('interval'), '30min');
    assert.equal(parsed.searchParams.get('outputsize'), '60');
    assert.equal(parsed.searchParams.get('timezone'), 'UTC');
    assert.equal(parsed.searchParams.has('apikey'), false);
    assert.equal(authorization, 'apikey test-only-key');
    assert.equal(data.symbol, 'XAU/USD');
    assert.equal(data.interval, '30min');
    assert.equal(data.source, 'Twelve Data');
    assert.equal(data.stale, false);
    assert.equal(data.price, 2015);
    assert.equal(data.candles.length, 2);
    assert.ok(data.candles[0].t < data.candles[1].t);
    assert.equal(data.candles[1].close, 2015);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('EUR/USD and crypto reference symbols are validated using the configured interval', async () => {
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), authorization: options.headers?.Authorization });
    return response(series());
  };
  try {
    for (const symbol of ['EUR/USD', 'BTC/USDT', 'ETH/USDT']) {
      const data = await getLiveKoinMarketData({ TWELVE_DATA_API_KEY: 'test-only-key' }, symbol, '15min');
      assert.equal(data.symbol, symbol);
      assert.equal(data.interval, '15min');
      assert.equal(data.candles.length, 2);
    }
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => call.authorization === 'apikey test-only-key'));
    assert.ok(calls.every(call => new URL(call.url).searchParams.get('interval') === '15min'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('unsupported symbols and invalid intervals fail before contacting a provider', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return response(series());
  };
  try {
    await assert.rejects(
      () => getLiveKoinMarketData({ TWELVE_DATA_API_KEY: 'test-only-key' }, 'XAUUSD.vxc', '30min'),
      error => error.code === 'UNSUPPORTED_KOIN_MARKET_SYMBOL' && error.status === 400
    );
    await assert.rejects(
      () => getLiveKoinMarketData({ TWELVE_DATA_API_KEY: 'test-only-key' }, 'XAU/USD', '30m'),
      error => error.code === 'INVALID_KOIN_MARKET_INTERVAL' && error.status === 400
    );
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Market Reference fails closed when the provider secret has not been configured', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return response(series());
  };
  try {
    await assert.rejects(
      () => getLiveKoinMarketData({}, 'EUR/USD', '30min'),
      error => error.code === 'MARKET_DATA_PROVIDER_NOT_CONFIGURED' && error.status === 503
    );
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('invalid or malformed provider candles are never exposed as market prices', async () => {
  globalThis.fetch = async () => response({
    values: [
      { datetime: 'invalid-date', open: '10', high: '11', low: '9', close: '10' },
      { datetime: '2026-12-18 12:00:00', open: '10', high: '8', low: '9', close: '10' }
    ]
  });
  try {
    await assert.rejects(
      () => getLiveKoinMarketData({ TWELVE_DATA_API_KEY: 'test-only-key' }, 'ETH/USDT', '1h'),
      error => error.code === 'MARKET_DATA_UNAVAILABLE' && error.status === 503
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('authenticated Member Koin endpoint returns the server-validated Market Reference payload', async () => {
  globalThis.fetch = async () => response(series());
  try {
    const request = new Request('https://biner.test/api/koin/market?symbol=BTC%2FUSDT&interval=30min');
    const memberResponse = await handleKoinRequest(request, { TWELVE_DATA_API_KEY: 'test-only-key' }, {
      id: 'member-market-test', role: 'user'
    });
    assert.equal(memberResponse.status, 200);
    const body = await memberResponse.json();
    assert.equal(body.ok, true);
    assert.equal(body.market.symbol, 'BTC/USDT');
    assert.equal(body.market.interval, '30min');
    assert.ok(body.market.candles.length >= 2);

    const denied = await handleKoinRequest(request, { TWELVE_DATA_API_KEY: 'test-only-key' }, {
      id: 'admin-market-test', role: 'admin'
    });
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).error.code, 'FORBIDDEN');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('Market Reference flags source candles older than the interval freshness window as stale', async () => {
  const now=Date.now();
  globalThis.fetch=async()=>response(series(
    dateTime(now-6*60*60*1000),
    dateTime(now-6*60*60*1000-30*60*1000)
  ));
  try {
    const data=await getLiveKoinMarketData({TWELVE_DATA_API_KEY:'test-only-key'},'XAU/USD','30min');
    assert.equal(data.stale,true);
  } finally {
    globalThis.fetch=originalFetch;
  }
});

test('Market Reference propagates provider Retry-After when the provider returns HTTP 429', async () => {
  globalThis.fetch=async()=>new Response(JSON.stringify({message:'Too many requests'}),{
    status:429,
    headers:{'Content-Type':'application/json','Retry-After':'17'}
  });
  try {
    const request=new Request('https://biner.test/api/koin/market?symbol=EUR%2FUSD&interval=1h');
    const res=await handleKoinRequest(request,{TWELVE_DATA_API_KEY:'test-only-key'},{id:'member-rate-limit',role:'user'});
    assert.equal(res.status,503);
    assert.equal(res.headers.get('Retry-After'),'17');
    const body=await res.json();
    assert.equal(body.error.code,'MARKET_DATA_RATE_LIMITED');
  } finally {
    globalThis.fetch=originalFetch;
  }
});
