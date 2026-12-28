import { mkdir, writeFile, appendFile } from 'node:fs/promises';

const BASE = 'https://biquote.io';
const TIMEFRAMES = ['1m', '5m', '15m', '30m', '1h'];
const MAX_PROVIDER_FRESH_AGE_SECONDS = 300;
const SYMBOLS = [
  { memberSymbol: 'BTC/USDT', provider: 'Biquote', apiSymbol: 'BTCUSDT' },
  { memberSymbol: 'ETH/USDT', provider: 'Biquote', apiSymbol: 'ETHUSDT' },
  { memberSymbol: 'XAU/USD', provider: 'Biquote', apiSymbol: 'XAUUSD' },
  { memberSymbol: 'EUR/USD', provider: 'Biquote', apiSymbol: 'EURUSD' }
];

function asObject(body) {
  return body?.result && typeof body.result === 'object' ? body.result : body;
}

function parseTime(value) {
  const parsed = Date.parse(String(value ?? ''));
  return Number.isFinite(parsed) ? parsed : null;
}

async function getJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(12000),
    cache: 'no-store'
  });
  let body = null;
  try { body = await response.json(); } catch {}
  return { status: response.status, ok: response.ok, body: asObject(body) };
}

async function probeQuote(item, now) {
  const url = new URL('/api/' + encodeURIComponent(item.apiSymbol), BASE);
  url.searchParams.set('allowStale', 'true');
  try {
    const response = await getJson(url);
    const body = response.body && typeof response.body === 'object' ? response.body : {};
    const returnedSymbol = String(body.symbol || body.name || '').trim().toUpperCase();
    const marketState = String(body.marketState || '').trim().toLowerCase() || 'unknown';
    const stale = body.stale === true;
    const timestamp = body.timestamp || body.lastQuoteAt || null;
    const timestampMs = parseTime(timestamp);
    const computedAgeSeconds = timestampMs === null ? null : Math.max(0, Math.floor((now - timestampMs) / 1000));
    const declaredAge = Number(body.quoteAgeSeconds);
    const quoteAgeSeconds = Number.isFinite(declaredAge) && declaredAge >= 0
      ? Math.max(computedAgeSeconds ?? 0, declaredAge)
      : computedAgeSeconds;
    const exactSymbol = returnedSymbol === item.apiSymbol;
    const fresh = response.ok
      && exactSymbol
      && marketState === 'open'
      && stale === false
      && timestampMs !== null
      && timestampMs <= now + 5000
      && quoteAgeSeconds !== null
      && quoteAgeSeconds <= MAX_PROVIDER_FRESH_AGE_SECONDS;
    return {
      httpStatus: response.status,
      returnedSymbol: returnedSymbol || null,
      exactSymbol,
      marketState,
      stale,
      timestamp,
      quoteAgeSeconds,
      source: String(body.source || '') || null,
      fresh,
      error: response.ok ? null : String(body.message || body.error || 'HTTP ' + response.status).slice(0, 180)
    };
  } catch (error) {
    return {
      httpStatus: null,
      returnedSymbol: null,
      exactSymbol: false,
      marketState: 'unknown',
      stale: true,
      timestamp: null,
      quoteAgeSeconds: null,
      source: null,
      fresh: false,
      error: String(error?.message || error).slice(0, 180)
    };
  }
}

async function probeTimeframe(item, interval) {
  const url = new URL('/api/' + encodeURIComponent(item.apiSymbol) + '/ohlc', BASE);
  url.searchParams.set('interval', interval);
  url.searchParams.set('limit', '5');
  try {
    const response = await getJson(url);
    const body = response.body && typeof response.body === 'object' ? response.body : {};
    const returnedSymbol = String(body.symbol || '').trim().toUpperCase();
    const returnedInterval = String(body.interval || '').trim().toLowerCase();
    const bars = Array.isArray(body.bars) ? body.bars : [];
    const latest = bars.length ? bars[bars.length - 1] : null;
    return {
      httpStatus: response.status,
      returnedSymbol: returnedSymbol || null,
      exactSymbol: returnedSymbol === item.apiSymbol,
      returnedInterval: returnedInterval || null,
      exactInterval: returnedInterval === interval,
      barsReturned: bars.length,
      latestBarOpenTime: latest?.openTime || null,
      latestBarIsOpen: typeof latest?.isOpen === 'boolean' ? latest.isOpen : null,
      available: response.ok && returnedSymbol === item.apiSymbol
        && returnedInterval === interval && bars.length > 0,
      error: response.ok ? null : String(body.message || body.error || 'HTTP ' + response.status).slice(0, 180)
    };
  } catch (error) {
    return {
      httpStatus: null,
      returnedSymbol: null,
      exactSymbol: false,
      returnedInterval: null,
      exactInterval: false,
      barsReturned: 0,
      latestBarOpenTime: null,
      latestBarIsOpen: null,
      available: false,
      error: String(error?.message || error).slice(0, 180)
    };
  }
}

const startedAt = new Date().toISOString();
const now = Date.now();
const results = [];
for (const item of SYMBOLS) {
  const quote = await probeQuote(item, now);
  const timeframes = [];
  for (const interval of TIMEFRAMES) {
    timeframes.push({ interval, ...(await probeTimeframe(item, interval)) });
  }
  results.push({ ...item, quote, timeframes });
}

const allExact = results.every(item => item.quote.exactSymbol
  && item.timeframes.every(frame => frame.exactSymbol && frame.exactInterval));
const allFresh = results.every(item => item.quote.fresh);
const allTimeframes = results.every(item => item.timeframes.every(frame => frame.available));
const acceptance = allExact && allFresh && allTimeframes ? 'GO' : 'NO-GO';
const report = {
  taskId: 'G0-554-PR166-SCOPE-RECONCILIATION-AND-FOUR-SYMBOL-MARKET-REFERENCE-ACCEPTANCE-001',
  provider: 'Biquote',
  baseUrl: BASE,
  startedAt,
  completedAt: new Date().toISOString(),
  freshnessRule: {
    providerDocumentedStrictMode: 'allowStale=false returns 404 after five minutes',
    localProbeMaximumAgeSeconds: MAX_PROVIDER_FRESH_AGE_SECONDS,
    requireMarketStateOpen: true,
    requireStaleFalse: true,
    note: 'Market data is visual-only; this probe does not feed round outcome, payout or Koin valuation.'
  },
  requestedSymbols: SYMBOLS,
  timeframes: TIMEFRAMES,
  summary: {
    symbols: results.length,
    exactSymbolMappings: results.filter(item => item.quote.exactSymbol).length,
    freshQuotes: results.filter(item => item.quote.fresh).length,
    timeframeResponses: results.reduce((sum, item) => sum + item.timeframes.filter(frame => frame.available).length, 0),
    timeframeExpected: SYMBOLS.length * TIMEFRAMES.length,
    acceptance
  },
  results
};

await mkdir('artifacts', { recursive: true });
await writeFile('artifacts/market-reference-four-symbol-probe.json', JSON.stringify(report, null, 2) + '\n');
const lines = [
  '# BINER four-symbol Market Reference probe',
  '',
  '- Task: ' + report.taskId,
  '- Started: ' + startedAt,
  '- Completed: ' + report.completedAt,
  '- Exact symbol mappings: ' + report.summary.exactSymbolMappings + '/' + report.summary.symbols,
  '- Fresh quotes: ' + report.summary.freshQuotes + '/' + report.summary.symbols,
  '- Available timeframe responses: ' + report.summary.timeframeResponses + '/' + report.summary.timeframeExpected,
  '- Acceptance: **' + acceptance + '**',
  '',
  '| Member symbol | Provider symbol | HTTP | Market state | Stale | Age (s) | Fresh | Timeframes available |',
  '|---|---|---:|---|---:|---:|---:|---:|',
  ...results.map(item => {
    const q = item.quote;
    const available = item.timeframes.filter(frame => frame.available).length;
    return '| ' + item.memberSymbol + ' | ' + item.apiSymbol + ' | ' + (q.httpStatus ?? 'ERR')
      + ' | ' + q.marketState + ' | ' + q.stale + ' | ' + (q.quoteAgeSeconds ?? 'unknown')
      + ' | ' + q.fresh + ' | ' + available + '/5 |';
  }),
  '',
  'This is read-only public market-data probing. No BINER Worker, D1, account, Koin, ledger, round, policy or production setting was changed.'
].join('\n');
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, lines + '\n');
console.log(lines);
if (acceptance !== 'GO') process.exitCode = 1;
