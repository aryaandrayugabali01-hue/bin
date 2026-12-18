import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { getLiveKoinMarketData } from '../src/market-data.js';
import { handleKoinRequest } from '../src/koin-engine.js';

const originalFetch = globalThis.fetch;
const migration = await readFile(new URL('../migrations/0034_koin_market_shared_cache.sql', import.meta.url), 'utf8');

class SqliteD1Statement {
  constructor(database, sql) {
    this.database = database;
    this.sql = sql;
    this.values = [];
  }
  bind(...values) {
    this.values = values;
    return this;
  }
  async first() {
    return this.database.prepare(this.sql).get(...this.values) || null;
  }
  async run() {
    const result = this.database.prepare(this.sql).run(...this.values);
    return { meta: { changes: Number(result.changes || 0) } };
  }
}
class SqliteD1 {
  constructor(database) {
    this.database = database;
  }
  prepare(sql) {
    return new SqliteD1Statement(this.database, sql);
  }
}
function createDatabase() {
  const database = new DatabaseSync(':memory:');
  database.exec(migration);
  return database;
}
function environment(database, overrides = {}) {
  return {
    DB: new SqliteD1(database),
    TWELVE_DATA_API_KEY: 'test-only-key',
    ...overrides
  };
}
function response(payload, status = 200, headers = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
}
function dateTime(milliseconds) {
  return new Date(milliseconds).toISOString().replace('T', ' ').slice(0, 19);
}
function series(symbol = 'XAU/USD', interval = '30min', last = dateTime(Date.now() - 30_000), first = dateTime(Date.now() - 30 * 60_000)) {
  return {
    meta: { symbol, interval, currency_base: 'USD', currency_quote: 'USD' },
    values: [
      { datetime: last, open: '2010', high: '2020', low: '2005', close: '2015', volume: '0' },
      { datetime: first, open: '2000', high: '2012', low: '1998', close: '2010', volume: '0' }
    ]
  };
}
function resetFetch() {
  globalThis.fetch = originalFetch;
}

test('XAU/USD 30-minute reference candles are validated and returned in ascending UTC order', async () => {
  const database = createDatabase();
  let requestUrl = '';
  let authorization = '';
  globalThis.fetch = async (url, options = {}) => {
    requestUrl = String(url);
    authorization = options.headers?.Authorization || '';
    return response(series('XAU/USD', '30min'));
  };
  try {
    const data = await getLiveKoinMarketData(environment(database), 'XAU/USD', '30min');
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
    assert.equal(database.prepare('SELECT COUNT(*) AS n FROM koin_market_cache').get().n, 1);
    assert.equal(database.prepare('SELECT credits FROM koin_market_usage_daily').get().credits, 1);
  } finally {
    resetFetch();
    database.close();
  }
});

test('EUR/USD and crypto reference symbols are validated using the configured interval', async () => {
  const database = createDatabase();
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const parsed = new URL(String(url));
    const symbol = parsed.searchParams.get('symbol');
    const interval = parsed.searchParams.get('interval');
    calls.push({ url: String(url), authorization: options.headers?.Authorization });
    return response(series(symbol, interval));
  };
  try {
    for (const symbol of ['EUR/USD', 'BTC/USDT', 'ETH/USDT']) {
      const data = await getLiveKoinMarketData(environment(database), symbol, '15min');
      assert.equal(data.symbol, symbol);
      assert.equal(data.interval, '15min');
      assert.equal(data.candles.length, 2);
    }
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => call.authorization === 'apikey test-only-key'));
    assert.ok(calls.every(call => new URL(call.url).searchParams.get('interval') === '15min'));
  } finally {
    resetFetch();
    database.close();
  }
});

test('unsupported symbols and invalid intervals fail before contacting D1 or the provider', async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return response(series());
  };
  try {
    await assert.rejects(
      () => getLiveKoinMarketData({}, 'XAUUSD.vxc', '30min'),
      error => error.code === 'UNSUPPORTED_KOIN_MARKET_SYMBOL' && error.status === 400
    );
    await assert.rejects(
      () => getLiveKoinMarketData({}, 'XAU/USD', '30m'),
      error => error.code === 'INVALID_KOIN_MARKET_INTERVAL' && error.status === 400
    );
    assert.equal(calls, 0);
  } finally {
    resetFetch();
  }
});

test('Market Reference fails closed when the provider secret has not been configured and no shared cache exists', async () => {
  const database = createDatabase();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return response(series());
  };
  try {
    await assert.rejects(
      () => getLiveKoinMarketData(environment(database, { TWELVE_DATA_API_KEY: '' }), 'EUR/USD', '30min'),
      error => error.code === 'MARKET_DATA_PROVIDER_NOT_CONFIGURED' && error.status === 503
    );
    assert.equal(calls, 0);
  } finally {
    resetFetch();
    database.close();
  }
});

test('invalid or malformed provider candles are never exposed as market prices', async () => {
  const database = createDatabase();
  globalThis.fetch = async () => response({
    meta: { symbol: 'ETH/USDT', interval: '1h' },
    values: [
      { datetime: 'invalid-date', open: '10', high: '11', low: '9', close: '10' },
      { datetime: '2026-12-18 12:00:00', open: '10', high: '8', low: '9', close: '10' }
    ]
  });
  try {
    await assert.rejects(
      () => getLiveKoinMarketData(environment(database), 'ETH/USDT', '1h'),
      error => error.code === 'MARKET_DATA_UNAVAILABLE' && error.status === 503
    );
    assert.equal(database.prepare('SELECT COUNT(*) AS n FROM koin_market_cache WHERE payload_json IS NOT NULL').get().n, 0);
  } finally {
    resetFetch();
    database.close();
  }
});

test('provider responses for a different symbol or interval are rejected before cache storage', async () => {
  const database = createDatabase();
  globalThis.fetch = async () => response(series('BTC/USD', '30min'));
  try {
    await assert.rejects(
      () => getLiveKoinMarketData(environment(database), 'BTC/USDT', '30min'),
      error => error.code === 'MARKET_DATA_UNAVAILABLE' && error.status === 503
    );
    assert.equal(database.prepare('SELECT COUNT(*) AS n FROM koin_market_cache WHERE payload_json IS NOT NULL').get().n, 0);
  } finally {
    resetFetch();
    database.close();
  }
});

test('authenticated Member Koin endpoint returns the server-validated Market Reference payload', async () => {
  const database = createDatabase();
  globalThis.fetch = async () => response(series('BTC/USDT', '30min'));
  try {
    const request = new Request('https://biner.test/api/koin/market?symbol=BTC%2FUSDT&interval=30min');
    const memberResponse = await handleKoinRequest(request, environment(database), {
      id: 'member-market-test', role: 'user'
    });
    assert.equal(memberResponse.status, 200);
    const body = await memberResponse.json();
    assert.equal(body.ok, true);
    assert.equal(body.market.symbol, 'BTC/USDT');
    assert.equal(body.market.interval, '30min');
    assert.ok(body.market.candles.length >= 2);

    const denied = await handleKoinRequest(request, environment(database), {
      id: 'admin-market-test', role: 'admin'
    });
    assert.equal(denied.status, 403);
    assert.equal((await denied.json()).error.code, 'FORBIDDEN');
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference flags source candles older than the interval freshness window as stale', async () => {
  const database = createDatabase();
  const now = Date.now();
  globalThis.fetch = async () => response(series(
    'XAU/USD',
    '1h',
    dateTime(now - 6 * 60 * 60 * 1000),
    dateTime(now - 6 * 60 * 60 * 1000 - 30 * 60 * 1000)
  ));
  try {
    const data = await getLiveKoinMarketData(environment(database), 'XAU/USD', '1h');
    assert.equal(data.stale, true);
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference propagates provider Retry-After when the provider returns HTTP 429', async () => {
  const database = createDatabase();
  globalThis.fetch = async () => new Response(JSON.stringify({ message: 'Too many requests' }), {
    status: 429,
    headers: { 'Content-Type': 'application/json', 'Retry-After': '17' }
  });
  try {
    const request = new Request('https://biner.test/api/koin/market?symbol=EUR%2FUSD&interval=1h');
    const res = await handleKoinRequest(request, environment(database), {
      id: 'member-rate-limit', role: 'user'
    });
    assert.equal(res.status, 503);
    assert.equal(res.headers.get('Retry-After'), '17');
    const body = await res.json();
    assert.equal(body.error.code, 'MARKET_DATA_RATE_LIMITED');
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference shares cached payload across Worker-isolate database adapters without another provider credit', async () => {
  const database = createDatabase();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return response(series('XAU/USD', '30min'));
  };
  try {
    const first = await getLiveKoinMarketData(environment(database), 'XAU/USD', '30min');
    const second = await getLiveKoinMarketData(environment(database), 'XAU/USD', '30min');
    assert.equal(calls, 1);
    assert.equal(first.price, second.price);
    assert.equal(second.stale, false);
    assert.equal(database.prepare('SELECT credits FROM koin_market_usage_daily').get().credits, 1);
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference permits only one concurrent shared-cache refresh for a symbol and interval', async () => {
  const database = createDatabase();
  let calls = 0;
  let releaseFetch;
  let signalFetchStarted;
  const fetchStarted = new Promise(resolve => { signalFetchStarted = resolve; });
  const fetchGate = new Promise(resolve => { releaseFetch = resolve; });
  globalThis.fetch = async () => {
    calls++;
    signalFetchStarted();
    await fetchGate;
    return response(series('XAU/USD', '30min'));
  };
  try {
    const firstPromise = getLiveKoinMarketData(environment(database), 'XAU/USD', '30min');
    await fetchStarted;
    await assert.rejects(
      () => getLiveKoinMarketData(environment(database), 'XAU/USD', '30min'),
      error => error.code === 'MARKET_DATA_REFRESH_IN_PROGRESS' && error.status === 503
    );
    releaseFetch();
    const first = await firstPromise;
    assert.equal(first.symbol, 'XAU/USD');
    assert.equal(calls, 1);
    assert.equal(database.prepare('SELECT credits FROM koin_market_usage_daily').get().credits, 1);
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference enforces the shared UTC daily credit ceiling across all four symbols', async () => {
  const database = createDatabase();
  let calls = 0;
  globalThis.fetch = async url => {
    calls++;
    const parsed = new URL(String(url));
    return response(series(parsed.searchParams.get('symbol'), parsed.searchParams.get('interval')));
  };
  try {
    const env = environment(database, { TWELVE_DATA_DAILY_CREDIT_LIMIT: '1' });
    const first = await getLiveKoinMarketData(env, 'XAU/USD', '30min');
    assert.equal(first.symbol, 'XAU/USD');
    await assert.rejects(
      () => getLiveKoinMarketData(env, 'EUR/USD', '30min'),
      error => error.code === 'MARKET_DATA_CREDIT_BUDGET_EXHAUSTED' && error.status === 503 &&
        Number(error.retryAfterSeconds) > 0
    );
    assert.equal(calls, 1);
    assert.equal(database.prepare('SELECT credits FROM koin_market_usage_daily').get().credits, 1);
  } finally {
    resetFetch();
    database.close();
  }
});

test('Market Reference falls back to the shared stale cache after provider outage without marking it fresh', async () => {
  const database = createDatabase();
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    if (calls === 1) return response(series('EUR/USD', '30min'));
    throw new Error('synthetic provider outage');
  };
  try {
    const env = environment(database);
    const first = await getLiveKoinMarketData(env, 'EUR/USD', '30min');
    database.prepare("UPDATE koin_market_cache SET fetched_at=? WHERE symbol='EUR/USD' AND interval='30min'")
      .run(new Date(Date.now() - 30 * 60 * 1000).toISOString());
    const stale = await getLiveKoinMarketData(env, 'EUR/USD', '30min');
    assert.equal(calls, 2);
    assert.equal(stale.price, first.price);
    assert.equal(stale.stale, true);
  } finally {
    resetFetch();
    database.close();
  }
});

test('Daily market-credit rows and cache rows remain separate from Koin rounds and settlement source', async () => {
  const database = createDatabase();
  try {
    const tableRows = database.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name IN ('koin_market_cache','koin_market_usage_daily','koin_rounds') ORDER BY name"
    ).all().map(row => row.name);
    assert.deepEqual(tableRows, ['koin_market_cache', 'koin_market_usage_daily', 'koin_rounds']);
    const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
    const start = engine.slice(engine.indexOf('async function startRound('), engine.indexOf('async function memberHandler('));
    assert.equal(start.includes('getLiveKoinMarketData'), false);
    assert.equal(start.includes('market.price'), false);
    assert.equal(start.includes('market.close'), false);
  } finally {
    database.close();
  }
});
