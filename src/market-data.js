import { BINER_MARKET_ASSETS, BINER_KOIN_REFERENCE_SYMBOLS } from './market-assets.js';

const TRADE_INTERVALS = Object.freeze({
  '1m': '1m', '5m': '5m', '15m': '15m', '1H': '1h', '4H': '4h',
  '1D': '1d', '1W': '1w', '1M': '1M'
});
const marketCache = globalThis.__binerLiveTradeMarketCache || (globalThis.__binerLiveTradeMarketCache = new Map());
const MAX_CACHE_ITEMS = 48;

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : Number.NaN;
}
function validCandleRows(rows, source) {
  if (!Array.isArray(rows)) throw new Error(source + ' returned invalid candles');
  const candles = rows.map(row => ({
    t: toNumber(row[0]),
    open: toNumber(row[1]),
    high: toNumber(row[2]),
    low: toNumber(row[3]),
    close: toNumber(row[4]),
    volume: toNumber(source === 'Kraken' ? row[6] : row[5])
  })).filter(row =>
    Number.isFinite(row.t) &&
    [row.open, row.high, row.low, row.close, row.volume].every(Number.isFinite) &&
    row.open > 0 && row.high > 0 && row.low > 0 && row.close > 0 && row.volume >= 0
  );
  if (candles.length < 2) throw new Error(source + ' returned insufficient candles');
  return candles.slice(-60);
}
function validOrderRows(rows, source, reverse = false) {
  if (!Array.isArray(rows) || !rows.length) throw new Error(source + ' returned an empty order book');
  const selected = rows.slice(0, 6).map(row => ({
    price: toNumber(row[0]),
    qty: toNumber(row[1])
  }));
  if (selected.some(row => !Number.isFinite(row.price) || row.price <= 0 || !Number.isFinite(row.qty) || row.qty <= 0)) {
    throw new Error(source + ' returned invalid order book values');
  }
  const maxQty = Math.max(...selected.map(row => row.qty));
  const mapped = selected.map(row => ({
    price: row.price.toFixed(4),
    qty: row.qty.toFixed(8),
    pct: maxQty > 0 ? row.qty / maxQty * 100 : 0
  }));
  return reverse ? mapped.reverse() : mapped;
}
async function requestJson(url, source) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(7000)
  });
  if (!response.ok) throw new Error(source + ' HTTP ' + response.status);
  return response.json();
}
async function getBinanceSnapshot(symbol, interval) {
  const marketSymbol = symbol === 'GOLD' || symbol === 'PAXG' ? 'PAXGUSDT' : symbol + 'USDT';
  const hosts = ['https://data-api.binance.vision/api/v3', 'https://api.binance.com/api/v3'];
  let lastError = null;
  for (const host of hosts) {
    try {
      const query = 'symbol=' + encodeURIComponent(marketSymbol);
      const [rawKlines, depth, ticker] = await Promise.all([
        requestJson(host + '/klines?' + query + '&interval=' + encodeURIComponent(interval) + '&limit=60', 'Binance candles'),
        requestJson(host + '/depth?' + query + '&limit=10', 'Binance order book'),
        requestJson(host + '/ticker/24hr?' + query, 'Binance ticker')
      ]);
      const candles = validCandleRows(rawKlines, 'Binance');
      const price = toNumber(ticker.lastPrice);
      const change = toNumber(ticker.priceChangePercent);
      const high24h = toNumber(ticker.highPrice);
      const low24h = toNumber(ticker.lowPrice);
      const volume24h = toNumber(ticker.quoteVolume);
      if (![price, change, high24h, low24h, volume24h].every(Number.isFinite) ||
          price <= 0 || high24h <= 0 || low24h <= 0 || volume24h < 0) {
        throw new Error('Binance ticker returned invalid market values');
      }
      return {
        symbol, source: symbol === 'GOLD' ? 'Binance Spot · PAXG proxy' : 'Binance Spot', price, change, high24h, low24h, volume24h,
        candles, asks: validOrderRows(depth.asks, 'Binance'),
        bids: validOrderRows(depth.bids, 'Binance'),
        updatedAt: new Date().toISOString(), stale: false
      };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Binance market data unavailable');
}
function aggregateKrakenMonthlyCandles(rows) {
  if (!Array.isArray(rows)) throw new Error('Kraken returned invalid daily candles for monthly aggregation');
  const daily = rows.map(row => ({
    timestamp: toNumber(row && row[0]) * 1000,
    open: toNumber(row && row[1]),
    high: toNumber(row && row[2]),
    low: toNumber(row && row[3]),
    close: toNumber(row && row[4]),
    volume: toNumber(row && row[6])
  })).filter(row =>
    Number.isFinite(row.timestamp) &&
    [row.open, row.high, row.low, row.close, row.volume].every(Number.isFinite) &&
    row.open > 0 && row.high > 0 && row.low > 0 && row.close > 0 && row.volume >= 0
  ).sort((a, b) => a.timestamp - b.timestamp);

  const months = new Map();
  for (const candle of daily) {
    const date = new Date(candle.timestamp);
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();
    const key = year + '-' + month;
    const current = months.get(key);
    if (current) {
      current.high = Math.max(current.high, candle.high);
      current.low = Math.min(current.low, candle.low);
      current.close = candle.close;
      current.volume += candle.volume;
    } else {
      months.set(key, {
        timestamp: Date.UTC(year, month, 1),
        open: candle.open,
        high: candle.high,
        low: candle.low,
        close: candle.close,
        volume: candle.volume
      });
    }
  }
  return [...months.values()].map(candle => [
    candle.timestamp, candle.open, candle.high, candle.low, candle.close, 0, candle.volume
  ]);
}

async function getKrakenSnapshot(symbol, interval) {
  const intervalMinutes = { '1m': 1, '5m': 5, '15m': 15, '1h': 60, '4h': 240, '1d': 1440, '1w': 10080, '1M': 1440 }[interval];
  if (!intervalMinutes) throw new Error('Unsupported Kraken chart interval');
  const pair = ({ BTC: 'XBTUSD', ETH: 'ETHUSD', BNB: 'BNBUSD', SOL: 'SOLUSD', XRP: 'XRPUSD', PAXG: 'PAXGUSD', GOLD: 'PAXGUSD' })[symbol];
  const [ohlc, depth, ticker] = await Promise.all([
    requestJson('https://api.kraken.com/0/public/OHLC?pair=' + pair + '&interval=' + intervalMinutes, 'Kraken candles'),
    requestJson('https://api.kraken.com/0/public/Depth?pair=' + pair + '&count=10', 'Kraken order book'),
    requestJson('https://api.kraken.com/0/public/Ticker?pair=' + pair, 'Kraken ticker')
  ]);
  if (ohlc.error?.length || depth.error?.length || ticker.error?.length) throw new Error('Kraken returned a market error');
  const ohlcKey = Object.keys(ohlc.result || {}).find(key => key !== 'last');
  const depthKey = Object.keys(depth.result || {})[0];
  const tickerKey = Object.keys(ticker.result || {})[0];
  const rawCandles = ohlcKey ? ohlc.result[ohlcKey] : null;
  const book = depthKey ? depth.result[depthKey] : null;
  const quote = tickerKey ? ticker.result[tickerKey] : null;
  if (!Array.isArray(rawCandles) || !book?.asks?.length || !book?.bids?.length || !quote) {
    throw new Error('Kraken response is incomplete');
  }
  const candleRows = interval === '1M'
    ? aggregateKrakenMonthlyCandles(rawCandles)
    : rawCandles.slice(-60).map(row => [
      Number(row[0]) * 1000, row[1], row[2], row[3], row[4], row[5], row[6]
    ]);
  const candles = validCandleRows(candleRows, 'Kraken');
  const price = toNumber(quote.c?.[0]);
  const opening = toNumber(quote.o);
  const change = opening > 0 ? (price - opening) / opening * 100 : Number.NaN;
  const high24h = toNumber(quote.h?.[1] ?? quote.h?.[0]);
  const low24h = toNumber(quote.l?.[1] ?? quote.l?.[0]);
  const volume24h = toNumber(quote.v?.[1] ?? quote.v?.[0]) * price;
  if (![price, change, high24h, low24h, volume24h].every(Number.isFinite) ||
      price <= 0 || high24h <= 0 || low24h <= 0 || volume24h < 0) {
    throw new Error('Kraken ticker returned invalid market values');
  }
  return {
    symbol, source: symbol === 'GOLD' ? 'Kraken · PAXG proxy' : 'Kraken', price, change, high24h, low24h, volume24h,
    candles,
    asks: validOrderRows(book.asks, 'Kraken'),
    bids: validOrderRows(book.bids, 'Kraken'),
    updatedAt: new Date().toISOString(), stale: false
  };
}
const KOIN_MARKET_TTL_MS = 2500;
const KOIN_MARKET_MAX_ENTRY_AGE_SECONDS = 30;
const KOIN_MARKET_CACHE = globalThis.__binerKoinMarketSnapshot ||
  (globalThis.__binerKoinMarketSnapshot = { cachedAt: 0, data: null });
const KOIN_FX_RATE_CACHE = globalThis.__binerKoinFxRateCache ||
  (globalThis.__binerKoinFxRateCache = { cachedAt: 0, data: null });
const KOIN_CRYPTO_SYMBOLS = Object.freeze(['BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD']);

async function requestTickerJson(url, source) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(7000)
  });
  if (!response.ok) throw new Error(source + ' HTTP ' + response.status);
  return response.json();
}

function validPositiveNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : Number.NaN;
}

function normalizeBiQuoteRows(payload) {
  const root = payload && (payload.data || payload.quotes || payload.ticks || payload.result || payload);
  if (Array.isArray(root)) {
    return new Map(root.map(row => [String(row && row.symbol || '').toUpperCase(), row]));
  }
  if (root && typeof root === 'object') {
    return new Map(Object.entries(root).map(([key, row]) => [
      String(row && row.symbol || key).toUpperCase(), row
    ]));
  }
  throw new Error('BiQuote returned an invalid market payload');
}

async function getBiQuotePrices() {
  const url = new URL('https://biquote.io/api/latest');
  for (const symbol of BINER_KOIN_REFERENCE_SYMBOLS) url.searchParams.append('symbols', symbol);
  const payload = await requestTickerJson(url.toString(), 'BiQuote');
  const rows = normalizeBiQuoteRows(payload);
  const now = Date.now();
  const prices = new Map();
  for (const asset of BINER_MARKET_ASSETS) {
    const row = rows.get(asset.symbol);
    if (!row || typeof row !== 'object') continue;
    const bid = validPositiveNumber(row.bid);
    const ask = validPositiveNumber(row.ask);
    const midFromBook = Number.isFinite(bid) && Number.isFinite(ask) ? (bid + ask) / 2 : Number.NaN;
    const price = validPositiveNumber(row.mid) || midFromBook || validPositiveNumber(row.last);
    if (!Number.isFinite(price)) continue;
    const timestampRaw = row.timestamp || row.lastQuoteAt || null;
    const timestampMs = timestampRaw ? Date.parse(timestampRaw) : Number.NaN;
    const suppliedAge = Number(row.quoteAgeSeconds);
    const quoteAgeSeconds = Number.isFinite(suppliedAge) && suppliedAge >= 0
      ? suppliedAge
      : Number.isFinite(timestampMs) ? Math.max(0, (now - timestampMs) / 1000) : Number.POSITIVE_INFINITY;
    const marketState = String(row.marketState || 'unknown').toLowerCase();
    const stale = row.stale === true || quoteAgeSeconds > KOIN_MARKET_MAX_ENTRY_AGE_SECONDS;
    const isLive = marketState === 'open' && !stale && quoteAgeSeconds <= KOIN_MARKET_MAX_ENTRY_AGE_SECONDS;
    prices.set(asset.symbol, {
      symbol: asset.symbol, price, bid: Number.isFinite(bid) ? bid : null,
      ask: Number.isFinite(ask) ? ask : null,
      change24h: Number.isFinite(Number(row.dayDiffPercent)) ? Number(row.dayDiffPercent) : null,
      high24h: validPositiveNumber(row.high) || price,
      low24h: validPositiveNumber(row.low) || price,
      marketState, stale, isLive,
      quoteAgeSeconds: Number.isFinite(quoteAgeSeconds) ? Math.ceil(quoteAgeSeconds) : null,
      timestamp: Number.isFinite(timestampMs) ? new Date(timestampMs).toISOString() : null,
      source: String(row.source || 'BiQuote')
    });
  }
  return prices;
}

async function getKrakenCryptoFallback(missingSymbols) {
  const pairBySymbol = {
    BCHUSD: 'BCHUSD', BTCEUR: 'XBTEUR', BTCUSD: 'XBTUSD',
    DOGEUSD: 'XDGUSD', ETHUSD: 'ETHUSD', LTCUSD: 'LTCUSD'
  };
  const requested = missingSymbols.map(symbol => pairBySymbol[symbol]).filter(Boolean);
  if (!requested.length) return new Map();
  const payload = await requestTickerJson(
    'https://api.kraken.com/0/public/Ticker?pair=' + encodeURIComponent(requested.join(',')),
    'Kraken Public Ticker'
  );
  if (payload.error && payload.error.length) throw new Error(payload.error.join(', '));
  if (!payload.result || typeof payload.result !== 'object') throw new Error('Kraken returned an invalid ticker payload');
  const now = Date.now();
  const prices = new Map();
  const keyMatches = {
    BCHUSD: key => key.includes('BCH') && key.includes('USD'),
    BTCEUR: key => key.includes('XBT') && key.includes('EUR'),
    BTCUSD: key => key.includes('XBT') && key.includes('USD'),
    DOGEUSD: key => (key.includes('XDG') || key.includes('DOGE')) && key.includes('USD'),
    ETHUSD: key => key.includes('ETH') && key.includes('USD'),
    LTCUSD: key => key.includes('LTC') && key.includes('USD')
  };
  for (const symbol of missingSymbols) {
    const found = Object.entries(payload.result).find(([key]) => keyMatches[symbol](key.toUpperCase()));
    if (!found) continue;
    const ticker = found[1] || {};
    const bid = validPositiveNumber(ticker.b && ticker.b[0]);
    const ask = validPositiveNumber(ticker.a && ticker.a[0]);
    const last = validPositiveNumber(ticker.c && ticker.c[0]);
    const price = Number.isFinite(bid) && Number.isFinite(ask) ? (bid + ask) / 2 : last;
    if (!Number.isFinite(price)) continue;
    const open = validPositiveNumber(ticker.o);
    const change24h = Number.isFinite(open) ? ((price - open) / open) * 100 : null;
    prices.set(symbol, {
      symbol, price, bid: Number.isFinite(bid) ? bid : null,
      ask: Number.isFinite(ask) ? ask : null, change24h,
      high24h: validPositiveNumber(ticker.h && (ticker.h[1] || ticker.h[0])) || price,
      low24h: validPositiveNumber(ticker.l && (ticker.l[1] || ticker.l[0])) || price,
      marketState: 'open', stale: false, isLive: true,
      quoteAgeSeconds: 0, timestamp: new Date(now).toISOString(),
      source: 'Kraken Public Market Data'
    });
  }
  return prices;
}

async function getKoinFxRates() {
  const now = Date.now();
  const cached = KOIN_FX_RATE_CACHE.data;
  if (cached && now - KOIN_FX_RATE_CACHE.cachedAt < 6 * 60 * 60 * 1000) return cached;
  const [usdPayload, eurPayload] = await Promise.all([
    requestTickerJson('https://api.frankfurter.dev/v2/rate/usd/idr', 'Frankfurter USD/IDR'),
    requestTickerJson('https://api.frankfurter.dev/v2/rate/eur/idr', 'Frankfurter EUR/IDR')
  ]);
  const readRate = payload => {
    const row = Array.isArray(payload) ? payload[0] : payload;
    const rate = validPositiveNumber(row && row.rate);
    const date = String(row && row.date || '');
    if (!Number.isFinite(rate) || !/^\\d{4}-\\d{2}-\\d{2}$/.test(date)) {
      throw new Error('Frankfurter returned an invalid currency rate');
    }
    return { rate, date };
  };
  const data = {
    USD: readRate(usdPayload),
    EUR: readRate(eurPayload),
    source: 'Frankfurter'
  };
  KOIN_FX_RATE_CACHE.cachedAt = now;
  KOIN_FX_RATE_CACHE.data = data;
  return data;
}

function koinFromMarketPrice(price, fxToIdr) {
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(fxToIdr) || fxToIdr <= 0) return null;
  const rupiah = price * fxToIdr;
  if (!Number.isFinite(rupiah) || rupiah <= 0) return null;
  return Math.ceil((rupiah - Number.EPSILON * Math.max(1, rupiah)) / 100);
}

export async function getLiveMarketSnapshot(options = {}) {
  const force = options === true || Boolean(options && options.force);
  const now = Date.now();
  const cached = KOIN_MARKET_CACHE.data;
  if (!force && cached && now - KOIN_MARKET_CACHE.cachedAt < KOIN_MARKET_TTL_MS) {
    return { ...cached, stale: false };
  }

  let prices;
  let biQuoteError = null;
  try {
    prices = await getBiQuotePrices();
  } catch (error) {
    biQuoteError = error instanceof Error ? error.message : 'BiQuote unavailable';
    prices = new Map();
  }

  const missingCrypto = KOIN_CRYPTO_SYMBOLS.filter(symbol => {
    const row = prices.get(symbol);
    return !row || !row.isLive || row.stale || row.marketState !== 'open';
  });
  let krakenError = null;
  if (missingCrypto.length) {
    try {
      const fallback = await getKrakenCryptoFallback(missingCrypto);
      for (const [symbol, row] of fallback) prices.set(symbol, row);
    } catch (error) {
      krakenError = error instanceof Error ? error.message : 'Kraken fallback unavailable';
    }
  }

  let fxRates = null;
  let fxError = null;
  try {
    fxRates = await getKoinFxRates();
  } catch (error) {
    fxError = error instanceof Error ? error.message : 'Frankfurter rates unavailable';
  }

  const fetchedAt = Date.now();
  const markets = BINER_MARKET_ASSETS.map(asset => {
    const quote = prices.get(asset.symbol);
    if (!quote) {
      return {
        ...asset, price: null, priceKoin: null, change24h: null, source: 'UNAVAILABLE',
        marketState: 'unavailable', stale: true, isLive: false,
        quoteAgeSeconds: null, timestamp: null, fxToIdr: null,
        fxRateDate: null, fxSource: null
      };
    }
    const fx = fxRates && fxRates[asset.quote];
    const priceKoin = fx ? koinFromMarketPrice(quote.price, fx.rate) : null;
    return {
      ...asset, price: quote.price, priceKoin,
      change24h: quote.change24h, bid: quote.bid, ask: quote.ask,
      high24h: quote.high24h, low24h: quote.low24h,
      marketState: quote.marketState, stale: quote.stale,
      isLive: quote.isLive, quoteAgeSeconds: quote.quoteAgeSeconds,
      timestamp: quote.timestamp || new Date(fetchedAt).toISOString(),
      source: quote.source,
      fxToIdr: fx ? fx.rate : null,
      fxRateDate: fx ? fx.date : null,
      fxSource: fx ? 'Frankfurter' : null
    };
  });

  const complete = markets.every(row => Number.isFinite(Number(row.price)) && Number(row.price) > 0);
  const conversionComplete = markets.every(row => Number.isFinite(Number(row.priceKoin)) && Number(row.priceKoin) >= 1);
  const data = {
    source: 'BiQuote / Kraken',
    isLive: markets.some(row => row.isLive),
    stale: markets.some(row => row.stale),
    marketAvailable: complete,
    conversionAvailable: conversionComplete,
    conversionSource: fxRates ? 'Frankfurter' : 'UNAVAILABLE',
    conversionRateDates: fxRates ? { USD: fxRates.USD.date, EUR: fxRates.EUR.date } : null,
    updatedAt: new Date(fetchedAt).toISOString(),
    marketMessage: [biQuoteError, krakenError, fxError].filter(Boolean).join('; ') || null,
    markets
  };
  KOIN_MARKET_CACHE.cachedAt = fetchedAt;
  KOIN_MARKET_CACHE.data = data;
  return data;
}

export async function getKoinMarketEntrySnapshot(symbol) {
  const normalized = String(symbol || '').trim().toUpperCase();
  if (!BINER_KOIN_REFERENCE_SYMBOLS.includes(normalized)) {
    throw Object.assign(new Error('Simbol market BINER tidak dikenal.'), { status: 400, code: 'INVALID_SYMBOL' });
  }
  const snapshot = await getLiveMarketSnapshot({ force: true });
  const market = snapshot.markets.find(row => row.symbol === normalized);
  if (!market || !Number.isFinite(Number(market.price)) || Number(market.price) <= 0) {
    throw Object.assign(new Error('Harga market untuk ' + normalized + ' belum tersedia.'), { status: 503, code: 'MARKET_PRICE_UNAVAILABLE' });
  }
  if (market.marketState !== 'open' || market.stale || !market.isLive ||
      !Number.isFinite(Number(market.quoteAgeSeconds)) ||
      Number(market.quoteAgeSeconds) > KOIN_MARKET_MAX_ENTRY_AGE_SECONDS) {
    throw Object.assign(new Error('Harga ' + normalized + ' tidak live atau pasar sedang tutup. Ronde belum dapat dimulai.'), { status: 503, code: 'MARKET_PRICE_NOT_LIVE' });
  }
  if (!Number.isFinite(Number(market.priceKoin)) || Number(market.priceKoin) < 1 ||
      !Number.isFinite(Number(market.fxToIdr)) || Number(market.fxToIdr) <= 0 ||
      !market.fxRateDate || !market.fxSource) {
    throw Object.assign(new Error('Kurs Rupiah untuk konversi Koin belum tersedia.'), { status: 503, code: 'KOIN_CONVERSION_RATE_UNAVAILABLE' });
  }
  return {
    price: Number(market.price),
    currency: market.quote,
    priceKoin: Number(market.priceKoin),
    fxToIdr: Number(market.fxToIdr),
    fxRateDate: market.fxRateDate,
    fxSource: market.fxSource,
    source: market.source,
    priceAt: market.timestamp || snapshot.updatedAt,
    quoteAgeSeconds: Number(market.quoteAgeSeconds)
  };
}

export async function getLiveTradeMarketData(symbol, intervalKey = '1m') {
  const normalized = String(symbol || '').trim().toUpperCase();
  const interval = TRADE_INTERVALS[intervalKey];
  if (!interval) throw Object.assign(new Error('Interval chart tidak valid.'), { status: 400, code: 'INVALID_MARKET_INTERVAL' });
  if (!['PAXG', 'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'GOLD'].includes(normalized)) {
    throw Object.assign(new Error('Data pasar live belum tersedia untuk simbol ini.'), { status: 400, code: 'UNSUPPORTED_MARKET_SYMBOL' });
  }
  const cacheKey = normalized + ':' + interval;
  const now = Date.now();
  const cached = marketCache.get(cacheKey);
  if (cached && now - cached.fetchedAt < 5000) return cached.data;
  let binanceError = null;
  try {
    const data = await getBinanceSnapshot(normalized, interval);
    if (marketCache.size >= MAX_CACHE_ITEMS) marketCache.delete(marketCache.keys().next().value);
    marketCache.set(cacheKey, { fetchedAt: Date.now(), data });
    return data;
  } catch (error) {
    binanceError = error;
  }
  try {
    const data = await getKrakenSnapshot(normalized, interval);
    if (marketCache.size >= MAX_CACHE_ITEMS) marketCache.delete(marketCache.keys().next().value);
    marketCache.set(cacheKey, { fetchedAt: Date.now(), data });
    return data;
  } catch (krakenError) {
    if (cached && now - cached.fetchedAt <= 60000) return { ...cached.data, stale: true };
    const message = 'Data pasar publik tidak tersedia. Binance: ' +
      (binanceError instanceof Error ? binanceError.message : 'gagal') + '; Kraken: ' +
      (krakenError instanceof Error ? krakenError.message : 'gagal');
    throw Object.assign(new Error(message), { status: 503, code: 'MARKET_DATA_UNAVAILABLE' });
  }
}
