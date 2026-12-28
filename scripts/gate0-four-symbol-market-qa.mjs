import { mkdir, writeFile } from 'node:fs/promises';

const BASE = 'https://biquote.io';
const HEALTH_URL = BASE + '/health';
const INVALID_SYMBOL = 'BINER_GATE0_INVALID_SYMBOL_20261228';
const STRICT_STALE_SECONDS = 300;
const SYMBOLS = [
  { canonical: 'BTC/USDT', api: 'BTCUSDT' },
  { canonical: 'ETH/USDT', api: 'ETHUSDT' },
  { canonical: 'XAU/USD', api: 'XAUUSD' },
  { canonical: 'EUR/USD', api: 'EURUSD' }
];
const INTERVALS = ['1m', '5m', '15m', '30m', '1h'];
const startedAt = new Date().toISOString();
const now = Date.now();

async function getJson(url) {
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000)
    });
    let body = null;
    try { body = await response.json(); } catch { /* captured as invalid JSON */ }
    return {
      status: response.status,
      ok: response.ok,
      body,
      retryAfter: response.headers.get('Retry-After'),
      quoteAgeHeader: response.headers.get('X-Quote-Age-Seconds'),
      quoteStateHeader: response.headers.get('X-Quote-State')
    };
  } catch (error) {
    return { status: 0, ok: false, body: null, error: String(error?.message || error) };
  }
}

function unwrap(payload) {
  if (payload?.result && typeof payload.result === 'object') return payload.result;
  if (payload?.data && typeof payload.data === 'object') return payload.data;
  return payload;
}

function positive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}

function getTick(payload, symbol) {
  const value = unwrap(payload);
  if (Array.isArray(value)) {
    return value.find(item => String(item?.symbol || item?.name || '').toUpperCase() === symbol) || null;
  }
  return value?.[symbol] || value?.[symbol.toLowerCase()] || value || null;
}

function inspectQuote(symbol, response, tick, strictResponse) {
  const returned = String(tick?.symbol || tick?.name || '').toUpperCase();
  const timestamp = Date.parse(String(tick?.timestamp || tick?.lastQuoteAt || ''));
  const timestampValid = Number.isFinite(timestamp) && timestamp > 0 && timestamp <= now + 5000;
  const ageSeconds = tick?.quoteAgeSeconds == null
    ? (timestampValid ? Math.max(0, Math.floor((now - timestamp) / 1000)) : null)
    : Number(tick.quoteAgeSeconds);
  const marketState = String(tick?.marketState || response.quoteStateHeader || '').toLowerCase();
  const stale = tick?.stale === true || (Number.isFinite(ageSeconds) && ageSeconds > 300);
  const fieldsValid = positive(tick?.bid) && positive(tick?.ask) && positive(tick?.mid)
    && Number(tick.ask) >= Number(tick.bid);
  const mappingMatch = returned === symbol.api;
  let freshness = 'UNVERIFIED';
  if (marketState === 'closed' || marketState === 'market_closed' || marketState === 'suspended') freshness = 'CLOSED';
  else if (stale) freshness = 'STALE';
  else if (timestampValid && fieldsValid && response.ok) freshness = 'FRESH';
  return {
    canonical_symbol: symbol.canonical,
    provider_symbol: symbol.api,
    http_status: response.status,
    mapping_matches: mappingMatch,
    returned_symbol: returned || null,
    fields_valid: fieldsValid,
    bid: tick?.bid ?? null,
    ask: tick?.ask ?? null,
    mid: tick?.mid ?? null,
    spread: tick?.spread ?? null,
    source: tick?.source ?? null,
    timestamp_utc: timestampValid ? new Date(timestamp).toISOString() : null,
    quote_age_seconds: Number.isFinite(ageSeconds) ? ageSeconds : null,
    market_state: marketState || null,
    stale_flag: tick?.stale ?? null,
    freshness_status: freshness,
    strict_allow_stale_false_http_status: strictResponse.status,
    strict_freshness_pass: strictResponse.status === 200,
    strict_retry_after: strictResponse.retryAfter || null,
    strict_response_error: strictResponse.error || (strictResponse.body?.message || strictResponse.body?.error || null),
    retry_after: response.retryAfter || null,
    response_error: response.error || (response.body?.message || response.body?.error || null)
  };
}

function inspectCandles(symbol, interval, response) {
  const payload = unwrap(response.body);
  const bars = Array.isArray(payload?.bars) ? payload.bars : [];
  const rows = bars.map(bar => ({
    open_time: Date.parse(String(bar?.openTime || '')),
    open: Number(bar?.open),
    high: Number(bar?.high),
    low: Number(bar?.low),
    close: Number(bar?.close),
    is_open: bar?.isOpen === true
  }));
  const validRows = rows.filter(row =>
    Number.isFinite(row.open_time) && row.open_time > 0
    && [row.open, row.high, row.low, row.close].every(Number.isFinite)
    && row.high >= Math.max(row.open, row.close, row.low)
    && row.low <= Math.min(row.open, row.close, row.high)
  );
  const times = validRows.map(row => row.open_time);
  const ascending = times.length > 1 && times.every((value, index) => index === 0 || value >= times[index - 1]);
  const descending = times.length > 1 && times.every((value, index) => index === 0 || value <= times[index - 1]);
  const latest = times.length ? Math.max(...times) : null;
  return {
    canonical_symbol: symbol.canonical,
    provider_symbol: symbol.api,
    interval,
    http_status: response.status,
    returned_symbol: String(payload?.symbol || '').toUpperCase() || null,
    returned_interval: String(payload?.interval || '').toLowerCase() || null,
    candle_count: bars.length,
    valid_candle_count: validRows.length,
    order: ascending ? 'ASCENDING' : descending ? 'DESCENDING' : times.length < 2 ? 'INSUFFICIENT' : 'MIXED',
    latest_open_time_utc: latest ? new Date(latest).toISOString() : null,
    latest_bar_age_seconds: latest ? Math.max(0, Math.floor((now - latest) / 1000)) : null,
    has_open_bar: rows.some(row => row.is_open),
    response_error: response.error || (response.body?.message || response.body?.error || null)
  };
}

async function main() {
  const health = await getJson(HEALTH_URL);
  const invalidSymbol = await getJson(BASE + '/api/' + encodeURIComponent(INVALID_SYMBOL) + '?allowStale=false');
  const healthPass = health.status === 200 && health.body?.status === 'healthy' && health.body?.redis?.connected === true;
  const invalidSymbolPass = invalidSymbol.status === 404;
  const batchUrl = new URL('/api/latest', BASE);
  for (const symbol of SYMBOLS) batchUrl.searchParams.append('symbols', symbol.api);
  const batch = await getJson(batchUrl.toString());

  const quotes = [];
  for (const symbol of SYMBOLS) {
    let response = batch;
    let tick = getTick(batch.body, symbol.api);
    if (!tick || !batch.ok) {
      response = await getJson(BASE + '/api/' + encodeURIComponent(symbol.api) + '?allowStale=true');
      tick = getTick(response.body, symbol.api);
    }
    const strict = await getJson(BASE + '/api/' + encodeURIComponent(symbol.api) + '?allowStale=false');
    quotes.push(inspectQuote(symbol, response, tick, strict));
  }

  const candles = [];
  for (const symbol of SYMBOLS) {
    for (const interval of INTERVALS) {
      const url = new URL('/api/' + encodeURIComponent(symbol.api) + '/ohlc', BASE);
      url.searchParams.set('interval', interval);
      url.searchParams.set('limit', '20');
      const response = await getJson(url.toString());
      candles.push(inspectCandles(symbol, interval, response));
    }
  }

  const mappingPass = quotes.every(item => item.http_status === 200 && item.mapping_matches && item.fields_valid);
  const candlePass = candles.every(item => item.http_status === 200 && item.candle_count >= 2 && item.valid_candle_count >= 2
    && item.returned_symbol === item.provider_symbol && item.returned_interval === item.interval);
  const allFresh = quotes.every(item => item.freshness_status === 'FRESH' && item.strict_freshness_pass);
  const runtimePass = healthPass && invalidSymbolPass && mappingPass && candlePass && allFresh;
  const report = {
    task_id: 'G0-573-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FAILURE-MODE-AUDIT-001',
    provider: 'Biquote',
    base_url: BASE,
    started_at_utc: startedAt,
    checked_at_utc: new Date().toISOString(),
    canonical_symbols: SYMBOLS,
    intervals: INTERVALS,
    provider_health: {
      http_status: health.status,
      provider_status: health.body?.status || null,
      redis_connected: health.body?.redis?.connected ?? null,
      signalr_connection_count: health.body?.signalR?.connectionCount ?? null,
      provider_timestamp_utc: health.body?.timestamp || null,
      pass: healthPass,
      error: health.error || health.body?.message || null
    },
    invalid_symbol_probe: {
      symbol: INVALID_SYMBOL,
      http_status: invalidSymbol.status,
      expected_http_status: 404,
      pass: invalidSymbolPass,
      error: invalidSymbol.error || invalidSymbol.body?.message || invalidSymbol.body?.error || null
    },
    batch_http_status: batch.status,
    mapping_pass: mappingPass,
    candle_pass: candlePass,
    all_quotes_fresh: allFresh,
    strict_stale_threshold_seconds: STRICT_STALE_SECONDS,
    runtime_pass: runtimePass,
    overall_status: runtimePass ? 'RUNTIME_PASS' : 'NO_GO',
    provider_terms: {
      in_product_display_and_cache_allowed: true,
      raw_feed_redistribution_allowed: false,
      upstream_source_rights_verified: false,
      service_level_agreement: false,
      status: 'PARTIAL_RELEASE_BLOCKER'
    },
    quotes,
    candles,
    constraints: [
      'Market Reference is visual only and must never determine round outcome, payout, or Koin value.',
      'No IDR/USDT conversion is performed by this QA.',
      'Closed/stale quotes are recorded, never silently substituted.',
      'Provider terms and upstream source rights require separate review.'
    ]
  };

  const out = 'artifacts/gate0-four-symbol-market-qa';
  await mkdir(out, { recursive: true });
  await writeFile(out + '/report.json', JSON.stringify(report, null, 2) + '\n');
  const lines = [
    '# BINER Gate 0 — Four-Symbol Market Reference QA',
    '',
    '- Task: ' + report.task_id,
    '- Provider: Biquote',
    '- Checked: ' + report.checked_at_utc,
    '- Provider health: HTTP ' + health.status + ' / ' + (healthPass ? 'PASS' : 'FAIL'),
    '- Invalid-symbol 404 contract: ' + (invalidSymbolPass ? 'PASS' : 'FAIL') + ' (HTTP ' + invalidSymbol.status + ')',
    '- Batch HTTP: ' + report.batch_http_status,
    '- Mapping: ' + (mappingPass ? 'PASS' : 'FAIL'),
    '- OHLC: ' + (candlePass ? 'PASS' : 'FAIL'),
    '- All quotes fresh: ' + (allFresh ? 'PASS' : 'NO-GO'),
    '- Provider terms: in-product display/cache allowed; raw-feed redistribution prohibited; upstream source rights unverified.',
    '- Overall runtime: **' + report.overall_status + '**',
    '',
    '| Canonical | API symbol | HTTP | Mapping | Freshness | Age (s) | Source | Strict fresh HTTP |',
    '|---|---|---:|---|---|---:|---|---:|',
    ...quotes.map(q => '| ' + q.canonical_symbol + ' | ' + q.provider_symbol + ' | ' + q.http_status
      + ' | ' + (q.mapping_matches ? 'PASS' : 'FAIL') + ' | ' + q.freshness_status + ' | '
      + (q.quote_age_seconds ?? 'unknown') + ' | ' + (q.source || 'unknown') + ' | ' + q.strict_allow_stale_false_http_status + ' |'),
    '',
    '| Symbol | Interval | HTTP | Bars | Valid | Order | Latest bar age (s) |',
    '|---|---|---:|---:|---:|---|---:|',
    ...candles.map(c => '| ' + c.provider_symbol + ' | ' + c.interval + ' | ' + c.http_status
      + ' | ' + c.candle_count + ' | ' + c.valid_candle_count + ' | ' + c.order + ' | '
      + (c.latest_bar_age_seconds ?? 'unknown') + ' |'),
    '',
    'No Koin, policy, outcome, payout, production D1, Worker, secret, or public-page mutation is performed by this workflow.',
    ''
  ].join('\n');
  await writeFile(out + '/report.md', lines);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const { appendFile } = await import('node:fs/promises');
    await appendFile(process.env.GITHUB_STEP_SUMMARY, lines);
  }
  console.log(lines);
  if (!runtimePass) process.exitCode = 1;
}

await main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
