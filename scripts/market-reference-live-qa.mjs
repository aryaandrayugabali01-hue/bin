import assert from 'node:assert/strict';
import { mkdir, writeFile, appendFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {
  MEMBER_MARKET_MASTER,
  SUPPORTED_KOIN_SYMBOLS,
  getMemberInstrumentCatalog,
  getMemberInstrumentCandles
} from '../src/member-market.js';

const now = Date.now();
const iso = new Date(now).toISOString();
const outputDir = 'artifacts/market-reference-live-qa';
await mkdir(outputDir, { recursive: true });

function positive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0;
}
function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}
function safeError(error) {
  return String(error?.message || error || 'Unknown error').replace(/[\r\n]+/g, ' ').slice(0, 220);
}
async function probeBiquoteSymbol(symbol) {
  const endpoint = 'https://biquote.io/api/' + encodeURIComponent(symbol);
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(7000)
    });
    const contentType = response.headers.get('content-type') || '';
    const raw = await response.text();
    let body = null;
    let parseError = null;
    try {
      body = raw ? JSON.parse(raw) : null;
    } catch (error) {
      parseError = safeError(error);
    }
    const payload = body?.result && typeof body.result === 'object'
      ? (body.result[symbol] || body.result)
      : body;
    const returnedSymbol = String(payload?.symbol || payload?.name || '').trim().toUpperCase() || null;
    const timestampValue = payload?.timestamp ?? null;
    const timestampMs = typeof timestampValue === 'number'
      ? (timestampValue < 100000000000 ? timestampValue * 1000 : timestampValue)
      : Date.parse(String(timestampValue || ''));
    const timestampValid = Number.isFinite(timestampMs) && timestampMs > 0 && timestampMs <= Date.now() + 5000;
    const fields = {
      bid: positive(payload?.bid),
      ask: positive(payload?.ask),
      mid: positive(payload?.mid),
      timestamp: timestampValid
    };
    let reason = 'RESPONSE_INSPECTED';
    if (response.status === 404) reason = 'HTTP_404_UNKNOWN_SYMBOL_OR_NO_QUOTE_WITHIN_PROVIDER_RETENTION';
    else if (!response.ok) reason = 'HTTP_ERROR';
    else if (parseError) reason = 'INVALID_JSON';
    else if (returnedSymbol && returnedSymbol !== symbol) reason = 'SYMBOL_MISMATCH';
    else if (!returnedSymbol) reason = 'SYMBOL_FIELD_MISSING';
    else if (!fields.bid || !fields.ask || !fields.mid || !fields.timestamp) reason = 'QUOTE_FIELDS_MISSING_OR_INVALID';
    return {
      endpoint: '/api/' + symbol,
      http_status: response.status,
      ok: response.ok,
      content_type: contentType,
      body_type: Array.isArray(body) ? 'array' : body === null ? 'null' : typeof body,
      body_keys: body && typeof body === 'object' ? Object.keys(body).slice(0, 20) : [],
      payload_keys: payload && typeof payload === 'object' ? Object.keys(payload).slice(0, 20) : [],
      returned_symbol: returnedSymbol,
      quote_fields_present: fields,
      timestamp: timestampValid ? new Date(timestampMs).toISOString() : null,
      quote_age_seconds: timestampValid ? Math.max(0, Math.floor((Date.now() - timestampMs) / 1000)) : null,
      market_state: payload?.marketState || null,
      reason,
      provider_message: safeError(body?.message || body?.error || parseError || '')
    };
  } catch (error) {
    return {
      endpoint: '/api/' + symbol,
      http_status: null,
      ok: false,
      reason: 'REQUEST_FAILED',
      request_error_class: String(error?.name || 'Error'),
      request_error: safeError(error)
    };
  }
}

function quoteEvidence(instrument) {
  const quote = instrument?.quote || null;
  const timestamp = quote?.source_event_timestamp ? Date.parse(quote.source_event_timestamp) : NaN;
  const quoteAge = quote?.quote_age_seconds == null ? null : Number(quote.quote_age_seconds);
  const state = String(quote?.market_state || '').toLowerCase();
  const fieldsValid = Boolean(quote && positive(quote.source_bid) && positive(quote.source_ask)
    && positive(quote.source_mid) && Number(quote.source_ask) >= Number(quote.source_bid)
    && Number(quote.source_mid) >= Number(quote.source_bid)
    && Number(quote.source_mid) <= Number(quote.source_ask));
  const timestampValid = Number.isFinite(timestamp) && timestamp <= now + 5000;
  const ageValid = quoteAge === null || (Number.isFinite(quoteAge) && quoteAge >= 0);
  const freshness = String(quote?.freshness_status || instrument?.status || 'UNAVAILABLE').toUpperCase();
  return {
    fields_valid: fieldsValid,
    timestamp_valid: timestampValid,
    quote_age_seconds: quoteAge,
    market_state: state || null,
    freshness_status: freshness,
    source_event_timestamp: Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : null,
    fx_rate_date: quote?.fx_rate_date || null,
    fx_freshness_status: quote?.fx_freshness_status || 'UNAVAILABLE',
    conversion_status: quote?.conversion_status || 'UNAVAILABLE',
    visual_quote_data_ready: fieldsValid && timestampValid && ageValid
      && ['FRESH', 'FRESH_FROM_CACHE'].includes(freshness)
      && quote?.conversion_status === 'AVAILABLE'
      && positive(quote?.price_koin)
  };
}
function candleEvidence(result) {
  const candles = Array.isArray(result?.candles) ? result.candles : [];
  const times = candles.map(item => Date.parse(item.open_time));
  const ordered = times.length >= 2 && times.every(Number.isFinite)
    && times.every((value, index) => index === 0 || value > times[index - 1]);
  const pricesValid = candles.every(item => {
    const open = Number(item.open_koin), high = Number(item.high_koin);
    const low = Number(item.low_koin), close = Number(item.close_koin);
    return [open, high, low, close].every(value => Number.isFinite(value) && value > 0)
      && high >= Math.max(open, close) && low <= Math.min(open, close) && high >= low;
  });
  return {
    interval: result?.interval || 'M15',
    provider: result?.provider || null,
    freshness_status: String(result?.freshness_status || 'UNAVAILABLE').toUpperCase(),
    acceptance_status: String(result?.acceptance_status || 'PENDING_RUNTIME_QA').toUpperCase(),
    fx_rate_date: result?.fx_rate_date || null,
    candle_count: candles.length,
    order_valid: ordered,
    ohlc_valid: pricesValid,
    latest_closed_candle: candles.length ? candles[candles.length - 1].open_time : null,
    visual_ohlc_data_ready: ordered && pricesValid && candles.length >= 2
      && ['FRESH', 'FRESH_FROM_CACHE'].includes(String(result?.freshness_status || '').toUpperCase())
  };
}

const report = {
  schema: 'BINER_MARKET_REFERENCE_LIVE_QA_V1',
  generated_at: iso,
  candidate_symbols: SUPPORTED_KOIN_SYMBOLS,
  provider_sources: ['Biquote public REST', 'Kraken Spot public REST', 'Frankfurter reference FX'],
  snapshot_acceptance_status: 'PENDING_RUNTIME_QA',
  overall_data_status: 'NO_GO',
  manual_acceptance_required: true,
  market_reference_is_outcome_input: false,
  five_minute_hybrid: {
    enabled: false,
    required_threshold_pips: '2.00',
    note: 'P0/P1 resolution, pip size, spread limit and per-symbol acceptance remain separate release gates.'
  },
  symbols: []
};

let snapshot;
try {
  snapshot = await getMemberInstrumentCatalog({ force: true });
  assert.equal(snapshot.catalog_version, 'BINER_MARKET_MASTER_V3');
  assert.deepEqual(snapshot.instruments.map(item => item.symbol), SUPPORTED_KOIN_SYMBOLS);
} catch (error) {
  report.snapshot_error = safeError(error);
  report.generated_at = new Date().toISOString();
  const json = JSON.stringify(report, null, 2) + '\n';
  await writeFile(outputDir + '/report.json', json);
  process.exitCode = 0;
  console.log('MARKET_REFERENCE_LIVE_QA: NO_GO');
  console.log(report.snapshot_error);
  process.exit();
}

report.provider_diagnostics = {
  DOGEUSD_exact_endpoint: await probeBiquoteSymbol('DOGEUSD')
};

for (const master of MEMBER_MARKET_MASTER) {
  const instrument = snapshot.instruments.find(item => item.symbol === master.symbol);
  let candles = null;
  let candleError = null;
  try {
    candles = await getMemberInstrumentCandles(master.symbol, 'M15', { force: true });
  } catch (error) {
    candleError = safeError(error);
  }
  const quote = quoteEvidence(instrument);
  const ohlc = candleEvidence(candles);
  const mappingMatches = Boolean(instrument
    && instrument.provider === master.provider
    && instrument.name === master.name
    && instrument.category === master.category
    && instrument.quote
    && String(instrument.quote.provider_symbol || '') === String(master.providerSymbol || '')
    && (master.provider !== 'Kraken Spot'
      || (instrument.quote.provider_pair_key && instrument.quote.pair_metadata?.wsname === master.providerSymbol)));
  const status = quote.visual_quote_data_ready && ohlc.visual_ohlc_data_ready && mappingMatches
    ? 'RAW_RUNTIME_DATA_PASS_PENDING_REVIEW'
    : 'UNAVAILABLE_OR_PENDING';
  report.symbols.push({
    symbol: master.symbol,
    category: master.category,
    provider: master.provider,
    provider_symbol: master.providerSymbol || null,
    provider_mapping_status: master.providerSymbolStatus,
    mapping_matches: mappingMatches,
    quote,
    candles: ohlc,
    candle_error: candleError,
    five_minute_hybrid_enabled: master.is5mEnabled === true,
    per_symbol_runtime_status: status
  });
}

const rawRuntimePassCount = report.symbols.filter(item => item.per_symbol_runtime_status === 'RAW_RUNTIME_DATA_PASS_PENDING_REVIEW').length;
const mappingCount = report.symbols.filter(item => item.mapping_matches).length;
const quoteReadyCount = report.symbols.filter(item => item.quote.visual_quote_data_ready).length;
const candleReadyCount = report.symbols.filter(item => item.candles.visual_ohlc_data_ready).length;
report.summary = {
  expected_symbols: SUPPORTED_KOIN_SYMBOLS.length,
  observed_symbols: report.symbols.length,
  mapping_matches: mappingCount,
  quote_ready: quoteReadyCount,
  m15_ohlc_ready: candleReadyCount,
  raw_runtime_data_pass: rawRuntimePassCount,
  all_provider_mappings_accepted: report.symbols.every(item => item.provider_mapping_status === 'ACCEPTED'),
  manual_review_required: true
};
report.overall_data_status = rawRuntimePassCount === 12 ? 'RAW_RUNTIME_DATA_PASS_PENDING_MANUAL_REVIEW' : 'NO_GO';
report.generated_at = new Date().toISOString();
const json = JSON.stringify(report, null, 2) + '\n';
await writeFile(outputDir + '/report.json', json);

const markdown = [
  '# BINER Market Reference Live QA',
  '',
  '- Generated: ' + report.generated_at,
  '- Status: **' + report.overall_data_status + '**',
  '- Live quote-ready: ' + quoteReadyCount + '/12',
  '- M15 OHLC-ready: ' + candleReadyCount + '/12',
  '- Mapping matches: ' + mappingCount + '/12',
  '- Raw runtime pass: ' + rawRuntimePassCount + '/12',
  '- Manual acceptance: REQUIRED',
  '- 5-minute Hybrid: DISABLED',
  '- Market Reference used as round outcome input: NO',
  '',
  '| Symbol | Provider | Quote | FX | M15 OHLC | Mapping | 5m |',
  '|---|---|---|---|---:|---|---|',
  ...report.symbols.map(item => '| ' + item.symbol + ' | ' + item.provider + ' | ' + item.quote.freshness_status
    + ' | ' + item.quote.fx_freshness_status + ' | ' + item.candles.candle_count
    + ' | ' + (item.mapping_matches ? 'OK' : 'FAIL')
    + ' | DISABLED |'),
  '',
  'Provider status values are runtime observations only. They do not update canonical Market Master acceptance flags or enable five-minute Hybrid.'
].join('\n') + '\n';
await writeFile(outputDir + '/report.md', markdown);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, markdown);
console.log('MARKET_REFERENCE_LIVE_QA: ' + report.overall_data_status);
console.log('MARKET_REFERENCE_LIVE_QA_REPORT_SHA256: ' + sha256(json));
console.log('QUOTE_READY: ' + quoteReadyCount + '/12');
console.log('M15_OHLC_READY: ' + candleReadyCount + '/12');
console.log('MAPPING_MATCHES: ' + mappingCount + '/12');
