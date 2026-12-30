import { appendFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const BASE_URL = 'https://biquote.io';
const REQUIRED_SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'XAUUSD', 'EURUSD'];
const REQUIRED_INTERVALS = ['1m', '5m', '15m', '30m', '1h'];
const DIAGNOSTIC_SYMBOLS = ['BTCUSD', 'ETHUSD'];
const TIMEOUT_MS = 15000;
const CONCURRENCY = 5;

async function requestJson(path) {
  const url = new URL(path, BASE_URL);
  try {
    const response = await fetch(url, {
      headers: {
        accept: 'application/json',
        'user-agent': 'BINER-Gate0-Market-Reference-Probe/1.0',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const raw = await response.text();
    let body = null;
    try {
      body = raw ? JSON.parse(raw) : null;
    } catch {
      body = { parseError: 'response was not JSON', preview: raw.slice(0, 240) };
    }
    return {
      path,
      status: response.status,
      retryAfter: response.headers.get('retry-after'),
      body,
    };
  } catch (error) {
    return {
      path,
      status: null,
      networkError: error?.name || 'FetchError',
      message: String(error?.message || error).slice(0, 240),
    };
  }
}

async function requestText(url) {
  try {
    const response = await fetch(url, {
      headers: {
        accept: 'text/html,application/xhtml+xml',
        'user-agent': 'BINER-Gate0-Market-Reference-Probe/1.0',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const text = await response.text();
    return {
      url,
      status: response.status,
      retryAfter: response.headers.get('retry-after'),
      text,
    };
  } catch (error) {
    return {
      url,
      status: null,
      networkError: error?.name || 'FetchError',
      message: String(error?.message || error).slice(0, 240),
      text: '',
    };
  }
}

async function mapLimit(items, limit, worker) {
  const output = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= items.length) return;
      output[index] = await worker(items[index]);
    }
  });
  await Promise.all(runners);
  return output;
}

function listFrom(body) {
  if (Array.isArray(body)) return body;
  for (const key of ['symbols', 'items', 'data', 'results']) {
    if (Array.isArray(body?.[key])) return body[key];
  }
  return [];
}

function symbolMeta(item) {
  return {
    name: item?.name ?? item?.symbol ?? null,
    description: item?.description ?? null,
    type: item?.type ?? null,
    exchange: item?.exchange ?? null,
    source: item?.source ?? null,
    isActive: item?.isActive ?? null,
  };
}

function tickResult(result, expectedSymbol) {
  const body = result.body;
  return {
    expectedSymbol,
    path: result.path,
    status: result.status,
    retryAfter: result.retryAfter ?? null,
    networkError: result.networkError ?? null,
    responseSymbol: body?.symbol ?? null,
    timestamp: body?.timestamp ?? null,
    source: body?.source ?? null,
    marketState: body?.marketState ?? null,
    stale: body?.stale ?? null,
    quoteAgeSeconds: body?.quoteAgeSeconds ?? null,
    accepted: result.status === 200
      && String(body?.symbol || '').toUpperCase() === expectedSymbol
      && body?.stale === false
      && typeof body?.timestamp === 'string',
  };
}

function ohlcResult(result, expectedSymbol, interval) {
  const body = result.body;
  const bars = Array.isArray(body?.bars) ? body.bars : [];
  return {
    expectedSymbol,
    expectedInterval: interval,
    path: result.path,
    status: result.status,
    retryAfter: result.retryAfter ?? null,
    networkError: result.networkError ?? null,
    responseSymbol: body?.symbol ?? null,
    responseInterval: body?.interval ?? null,
    barCount: bars.length,
    firstOpenTime: bars[0]?.openTime ?? null,
    firstIsOpen: bars[0]?.isOpen ?? null,
    backfilledBars: bars.filter((bar) => bar?.backfilled === true).length,
    accepted: result.status === 200
      && String(body?.symbol || '').toUpperCase() === expectedSymbol
      && String(body?.interval || '').toLowerCase() === interval
      && bars.length > 0
      && typeof bars[0]?.openTime === 'string',
  };
}

const catalogPaths = [
  '/api/active',
  '/api/symbols?type=Crypto',
  ...REQUIRED_SYMBOLS.map((symbol) => `/api/symbols/${symbol}`),
];
const tickPaths = [
  ...REQUIRED_SYMBOLS.map((symbol) => ({ symbol, path: `/api/${symbol}?allowStale=false` })),
  ...DIAGNOSTIC_SYMBOLS.map((symbol) => ({ symbol, path: `/api/${symbol}?allowStale=false` })),
];
const ohlcPaths = REQUIRED_SYMBOLS.flatMap((symbol) =>
  REQUIRED_INTERVALS.map((interval) => ({
    symbol,
    interval,
    path: `/api/${symbol}/ohlc?interval=${encodeURIComponent(interval)}&limit=2`,
  })),
);

const termsTargets = [
  { provider: 'biquote', url: 'https://api.biquote.io/terms.html' },
  { provider: 'arwen-prime', url: 'https://arwenprime.com/en/legal/' },
];
const termsResults = await mapLimit(termsTargets, 2, async (target) => {
  const result = await requestText(target.url);
  const html = String(result.text || '');
  const plain = html.replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#160;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').toLowerCase();
  const contains = (pattern) => pattern.test(plain);
  const checks = target.provider === 'biquote'
    ? {
        productUse: contains(/use the data in your product/i),
        authenticatedDisplay: contains(/authenticated users/i),
        rightsLimitedToWhatBiquoteCanGrant: contains(/only to the extent we are able to grant/i),
        originalSourceTermsMayApply: contains(/terms of the original sources/i),
        rawFeedRedistributionProhibited: contains(/resell or redistribute the raw feed/i),
        noFreeServiceSla: contains(/no sla/i) && contains(/no uptime guarantee/i),
        sourceCanChangeWithoutNotice: contains(/without notice/i),
      }
    : {
        pricesDerivedFromLiquidityProviders: contains(/prices are derived from quotes provided by our liquidity providers/i),
        explicitExternalMarketDataDisplayGrantFound: contains(/market data (licen[cs]e|redistribution)|redistribut(e|ion).*market data|third.party display rights/i),
      };
  return {
    provider: target.provider,
    url: target.url,
    status: result.status,
    retryAfter: result.retryAfter ?? null,
    networkError: result.networkError ?? null,
    sha256: createHash('sha256').update(html).digest('hex'),
    responseBytes: Buffer.byteLength(html, 'utf8'),
    checks,
  };
});

const catalogResults = await mapLimit(catalogPaths, 3, (path) => requestJson(path));
const tickRaw = await mapLimit(tickPaths, CONCURRENCY, (item) => requestJson(item.path));
const ohlcRaw = await mapLimit(ohlcPaths, CONCURRENCY, (item) => requestJson(item.path));

const activeBody = catalogResults[0]?.body;
const cryptoBody = catalogResults[1]?.body;
const activeSymbols = listFrom(activeBody)
  .filter((item) => /BTC|ETH|XAU|EUR/i.test(String(item?.name || item?.symbol || '')))
  .map(symbolMeta);
const cryptoSymbols = listFrom(cryptoBody)
  .filter((item) => /BTC|ETH/i.test(String(item?.name || item?.symbol || '')))
  .map(symbolMeta);
const symbolMetadata = REQUIRED_SYMBOLS.map((symbol, index) => {
  const result = catalogResults[index + 2];
  const body = result?.body;
  const item = body?.symbol && typeof body.symbol === 'object' ? body.symbol : body;
  const responseSymbol = item?.name ?? item?.symbol ?? (typeof body?.symbol === 'string' ? body.symbol : null);
  return {
    expectedSymbol: symbol,
    status: result?.status ?? null,
    responseSymbol,
    type: item?.type ?? null,
    source: item?.source ?? null,
    accepted: result?.status === 200
      && String(responseSymbol || '').toUpperCase() === symbol,
  };
});
const cryptoCatalogueNames = new Set(cryptoSymbols
  .map((item) => String(item.name || '').toUpperCase()));
const requiredCryptoCataloguePassCount = ['BTCUSDT', 'ETHUSDT']
  .filter((symbol) => cryptoCatalogueNames.has(symbol)).length;

const ticks = tickRaw.map((result, index) => tickResult(result, tickPaths[index].symbol));
const ohlc = ohlcRaw.map((result, index) =>
  ohlcResult(result, ohlcPaths[index].symbol, ohlcPaths[index].interval));

const networkErrors = [...catalogResults, ...tickRaw, ...ohlcRaw, ...termsResults]
  .filter((result) => result.networkError);
const termsHttpFailures = termsResults.filter((result) => result.status !== 200).length;
const report = {
  checkedAt: new Date().toISOString(),
  baseUrl: BASE_URL,
  docsUrl: 'https://biquote.io/docs/',
  termsUrl: 'https://biquote.io/terms.html',
  requestCount: catalogResults.length + tickRaw.length + ohlcRaw.length + termsResults.length,
  terms: termsResults,
  catalog: catalogResults.map((result) => ({
    path: result.path,
    status: result.status,
    retryAfter: result.retryAfter ?? null,
    networkError: result.networkError ?? null,
    message: result.body?.message ?? result.body?.error ?? null,
  })),
  activeSymbols,
  cryptoSymbols,
  symbolMetadata,
  requiredCataloguePassCount: symbolMetadata.filter((item) => item.accepted).length,
  requiredCryptoCataloguePassCount,
  ticks,
  diagnosticUsdTicks: ticks.filter((item) => DIAGNOSTIC_SYMBOLS.includes(item.expectedSymbol)),
  requiredTickPassCount: ticks.filter((item) => REQUIRED_SYMBOLS.includes(item.expectedSymbol) && item.accepted).length,
  requiredOhlcPassCount: ohlc.filter((item) => item.accepted).length,
  requiredOhlcTotal: ohlc.length,
  ohlc,
  networkErrorCount: networkErrors.length,
  networkErrors,
};

await writeFile('market-reference-probe.json', `${JSON.stringify(report, null, 2)}\n`);
const summary = [
  '# BINER Gate 0 market-reference probe',
  '',
  `- Checked at: ${report.checkedAt}`,
  `- Base URL: ${BASE_URL}`,
  `- Requests: ${report.requestCount}`,
  `- Required symbol metadata accepted: ${report.requiredCataloguePassCount}/4`,
  `- BTCUSDT/ETHUSDT crypto catalogue entries: ${report.requiredCryptoCataloguePassCount}/2`,
  `- Required strict ticks accepted: ${report.requiredTickPassCount}/4`,
  `- Required OHLC accepted: ${report.requiredOhlcPassCount}/20`,
  `- Network errors: ${report.networkErrorCount}`,
  ...termsResults.map((item) => `- Terms ${item.provider}: HTTP ${item.status ?? 'network error'} · SHA-256 ${item.sha256} · ${JSON.stringify(item.checks)}`),
  '',
  '| Symbol | Strict tick | OHLC accepted |',
  '|---|---:|---:|',
  ...REQUIRED_SYMBOLS.map((symbol) => {
    const tick = ticks.find((item) => item.expectedSymbol === symbol);
    const bars = ohlc.filter((item) => item.expectedSymbol === symbol && item.accepted).length;
    return `| ${symbol} | ${tick?.status ?? 'network error'} | ${bars}/5 |`;
  }),
  '',
  'Prices are intentionally omitted; this probe records only endpoint, source, timestamp, freshness and response-shape metadata.',
  'A successful HTTP response does not establish upstream redistribution rights or production acceptance.',
].join('\n');

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${summary}\n`);
}
console.log(JSON.stringify(report, null, 2));
if (networkErrors.length > 0
  || termsHttpFailures > 0
  || report.requiredCataloguePassCount !== REQUIRED_SYMBOLS.length
  || report.requiredTickPassCount !== REQUIRED_SYMBOLS.length
  || report.requiredOhlcPassCount !== ohlc.length) {
  process.exitCode = 1;
}
