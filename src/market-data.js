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
const MARKET_TICKER_TTL_MS = 5000;
const MARKET_TICKER_MAX_STALE_MS = 60000;
const MARKET_TICKER_CACHE = globalThis.__binerMarketTickerSnapshot ||
  (globalThis.__binerMarketTickerSnapshot = { cachedAt: 0, data: null });
const MARKET_NAMES = Object.freeze({
  PAXG: 'PAX Gold', BTC: 'Bitcoin', ETH: 'Ethereum', BNB: 'BNB',
  SOL: 'Solana', XRP: 'XRP', USDT: 'Tether'
});
const REQUIRED_MARKET_BASES = ['PAXG', 'BTC', 'ETH', 'BNB', 'SOL', 'XRP'];

async function requestTickerJson(url, source) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(5000)
  });
  if (!response.ok) throw new Error(source + ' HTTP ' + response.status);
  return response.json();
}

function mapLiveMarketPrices(prices, source, fetchedAt) {
  const markets = REQUIRED_MARKET_BASES.map(base => {
    const item = prices.get(base);
    if (!item) throw new Error(source + ' ticker is missing ' + base);
    const previous = item.price / (1 + item.change / 100);
    return {
      symbol: base + 'USDT', base, quote: 'USDT', name: MARKET_NAMES[base],
      price: item.price, change24h: item.change,
      high24h: item.high24h || item.price, low24h: item.low24h || item.price,
      volume24h: item.volume24h || 0,
      prevPrice: Number.isFinite(previous) && previous > 0 ? previous : item.price,
      source, updatedAt: new Date(fetchedAt).toISOString()
    };
  });
  markets.push({
    symbol: 'USDT', base: 'USDT', quote: 'USD', name: MARKET_NAMES.USDT,
    price: 1, change24h: 0, high24h: 1, low24h: 1, volume24h: 0,
    prevPrice: 1, source, updatedAt: new Date(fetchedAt).toISOString()
  });
  return markets;
}

async function getKrakenTickerPrices() {
  const payload = await requestTickerJson(
    'https://api.kraken.com/0/public/Ticker?pair=PAXGUSD,XBTUSD,ETHUSD,BNBUSD,SOLUSD,XRPUSD',
    'Kraken'
  );
  if (payload.error && payload.error.length) throw new Error(payload.error.join(', '));
  if (!payload.result || typeof payload.result !== 'object') throw new Error('Kraken ticker response is invalid');
  const prices = new Map();
  for (const [pair, ticker] of Object.entries(payload.result)) {
    const symbol = pair.includes('PAXG') ? 'PAXG' :
      pair.includes('XBT') || pair.includes('BTC') ? 'BTC' :
      pair.includes('ETH') ? 'ETH' : pair.includes('BNB') ? 'BNB' :
      pair.includes('SOL') ? 'SOL' : pair.includes('XRP') ? 'XRP' : null;
    if (!symbol) continue;
    const price = Number(ticker && ticker.c && ticker.c[0]);
    const open = Number(ticker && ticker.o);
    const change = open > 0 ? ((price - open) / open) * 100 : Number.NaN;
    const high24h = Number(ticker && ticker.h && (ticker.h[1] ?? ticker.h[0]));
    const low24h = Number(ticker && ticker.l && (ticker.l[1] ?? ticker.l[0]));
    const volume24h = Number(ticker && ticker.v && (ticker.v[1] ?? ticker.v[0])) * price;
    if ([price, change, high24h, low24h, volume24h].every(Number.isFinite) &&
        price > 0 && high24h > 0 && low24h > 0 && volume24h >= 0) {
      prices.set(symbol, { price, change, high24h, low24h, volume24h });
    }
  }
  if (REQUIRED_MARKET_BASES.some(symbol => !prices.has(symbol))) {
    throw new Error('Kraken ticker response is incomplete');
  }
  return prices;
}

async function getBinanceTickerPrices() {
  const symbols = encodeURIComponent(JSON.stringify(['PAXGUSDT','BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT','XRPUSDT']));
  const hosts = ['https://data-api.binance.vision', 'https://api.binance.com'];
  let lastError = null;
  for (const host of hosts) {
    try {
      const payload = await requestTickerJson(host + '/api/v3/ticker/24hr?symbols=' + symbols, 'Binance');
      if (!Array.isArray(payload)) throw new Error('Binance ticker response is invalid');
      const names = { PAXGUSDT:'PAXG', BTCUSDT:'BTC', ETHUSDT:'ETH', BNBUSDT:'BNB', SOLUSDT:'SOL', XRPUSDT:'XRP' };
      const prices = new Map();
      for (const row of payload) {
        const symbol = names[row && row.symbol];
        const price = Number(row && row.lastPrice);
        const change = Number(row && row.priceChangePercent);
        const high24h = Number(row && row.highPrice);
        const low24h = Number(row && row.lowPrice);
        const volume24h = Number(row && row.quoteVolume);
        if (symbol && [price, change, high24h, low24h, volume24h].every(Number.isFinite) &&
            price > 0 && high24h > 0 && low24h > 0 && volume24h >= 0) {
          prices.set(symbol, { price, change, high24h, low24h, volume24h });
        }
      }
      if (REQUIRED_MARKET_BASES.some(symbol => !prices.has(symbol))) {
        throw new Error('Binance ticker response is incomplete');
      }
      return prices;
    } catch (error) { lastError = error; }
  }
  throw lastError || new Error('Binance ticker is unavailable');
}

async function getCoinGeckoTickerPrices() {
  const payload = await requestTickerJson(
    'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,bitcoin,ethereum,binancecoin,solana,ripple&vs_currencies=usd&include_24hr_change=true',
    'CoinGecko'
  );
  const mapping = { 'pax-gold':'PAXG', bitcoin:'BTC', ethereum:'ETH', binancecoin:'BNB', solana:'SOL', ripple:'XRP' };
  const prices = new Map();
  for (const [id, symbol] of Object.entries(mapping)) {
    const price = Number(payload && payload[id] && payload[id].usd);
    const change = Number(payload && payload[id] && payload[id].usd_24h_change);
    if (Number.isFinite(price) && price > 0 && Number.isFinite(change)) {
      prices.set(symbol, { price, change, high24h: price, low24h: price, volume24h: 0 });
    }
  }
  if (REQUIRED_MARKET_BASES.some(symbol => !prices.has(symbol))) {
    throw new Error('CoinGecko ticker response is incomplete');
  }
  return prices;
}

export async function getLiveMarketSnapshot() {
  const now = Date.now();
  const cached = MARKET_TICKER_CACHE.data;
  if (cached && now - MARKET_TICKER_CACHE.cachedAt < MARKET_TICKER_TTL_MS) {
    return { ...cached, stale: now - MARKET_TICKER_CACHE.cachedAt > MARKET_TICKER_TTL_MS * 2 };
  }
  const providers = [
    ['Kraken', getKrakenTickerPrices],
    ['Binance', getBinanceTickerPrices],
    ['CoinGecko', getCoinGeckoTickerPrices]
  ];
  const failures = {};
  for (const [source, load] of providers) {
    try {
      const prices = await load();
      const fetchedAt = Date.now();
      const data = {
        source, isLive: true, stale: false,
        updatedAt: new Date(fetchedAt).toISOString(),
        markets: mapLiveMarketPrices(prices, source, fetchedAt)
      };
      MARKET_TICKER_CACHE.cachedAt = fetchedAt;
      MARKET_TICKER_CACHE.data = data;
      return data;
    } catch (error) {
      failures[source] = error instanceof Error ? error.message : 'provider unavailable';
    }
  }
  if (cached && now - MARKET_TICKER_CACHE.cachedAt <= MARKET_TICKER_MAX_STALE_MS) {
    return { ...cached, isLive: true, stale: true };
  }
  throw Object.assign(new Error('Semua sumber market publik belum dapat diakses: ' +
    Object.entries(failures).map(([name, message]) => name + ': ' + message).join('; ')),
    { status: 503, code: 'MARKET_DATA_UNAVAILABLE' });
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


const KOIN_MARKET_SYMBOLS = new Set(['BTC/USDT', 'ETH/USDT', 'XAU/USD', 'EUR/USD']);
const KOIN_MARKET_INTERVALS = new Set(['1min', '5min', '15min', '30min', '1h']);
const koinMarketCache = new Map();
const KOIN_MARKET_CACHE_TTL_MS = 15000;
const KOIN_MARKET_MAX_STALE_MS = 60000;
const KOIN_MARKET_FRESHNESS_MS = { '1min': 3*60*1000, '5min': 15*60*1000, '15min': 35*60*1000, '30min': 65*60*1000, '1h': 150*60*1000 };

function isKoinMarketSourceStale(candles, interval, now = Date.now()) {
  const latest = Number(candles && candles[candles.length - 1] && candles[candles.length - 1].t);
  const maxAge = Number(KOIN_MARKET_FRESHNESS_MS[interval] || 0);
  return !Number.isFinite(latest) || !maxAge || latest > now + 5*60*1000 || now - latest > maxAge;
}

function parseTwelveDataDatetime(value) {
  const raw = String(value || '').trim();
  if (!raw) return Number.NaN;
  const normalized = raw.includes('T') ? raw : raw.replace(' ', 'T');
  const timestamp = Date.parse(/[zZ]|[+-]\d{2}:?\d{2}$/.test(normalized) ? normalized : normalized + 'Z');
  return Number.isFinite(timestamp) ? timestamp : Number.NaN;
}

function validateTwelveDataCandles(values) {
  if (!Array.isArray(values)) throw new Error('Twelve Data returned invalid time series');
  const candles = values.map(row => ({
    t: parseTwelveDataDatetime(row && row.datetime),
    open: Number(row && row.open),
    high: Number(row && row.high),
    low: Number(row && row.low),
    close: Number(row && row.close),
    volume: Number(row && row.volume || 0)
  })).filter(row =>
    Number.isFinite(row.t) &&
    [row.open, row.high, row.low, row.close, row.volume].every(Number.isFinite) &&
    row.open > 0 && row.high > 0 && row.low > 0 && row.close > 0 && row.volume >= 0 &&
    row.high >= Math.max(row.open, row.close, row.low) &&
    row.low <= Math.min(row.open, row.close, row.high)
  ).sort((a, b) => a.t - b.t);
  if (candles.length < 2) throw new Error('Twelve Data returned insufficient valid candles');
  return candles.slice(-60);
}

export async function getLiveKoinMarketData(env, rawSymbol, rawInterval = '30min') {
  const symbol = String(rawSymbol || '').trim().toUpperCase();
  const interval = String(rawInterval || '30min').trim();
  if (!KOIN_MARKET_SYMBOLS.has(symbol)) {
    throw Object.assign(new Error('Simbol Market Reference tidak didukung.'), {
      status: 400, code: 'UNSUPPORTED_KOIN_MARKET_SYMBOL'
    });
  }
  if (!KOIN_MARKET_INTERVALS.has(interval)) {
    throw Object.assign(new Error('Interval Market Reference tidak didukung.'), {
      status: 400, code: 'INVALID_KOIN_MARKET_INTERVAL'
    });
  }
  const apiKey = String(env && env.TWELVE_DATA_API_KEY || '').trim();
  if (!apiKey) {
    throw Object.assign(new Error('Market Reference belum dikonfigurasi oleh pengelola.'), {
      status: 503, code: 'MARKET_DATA_PROVIDER_NOT_CONFIGURED'
    });
  }

  const cacheKey = symbol + ':' + interval;
  const now = Date.now();
  const cached = koinMarketCache.get(cacheKey);
  if (cached && now - cached.fetchedAt < KOIN_MARKET_CACHE_TTL_MS) {
    return { ...cached.data, stale: isKoinMarketSourceStale(cached.data.candles, interval, now) };
  }

  try {
    const url = new URL('https://api.twelvedata.com/time_series');
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('interval', interval);
    url.searchParams.set('outputsize', '60');
    url.searchParams.set('timezone', 'UTC');
    const response = await fetch(url.toString(), {
      headers: { Accept: 'application/json', Authorization: 'apikey ' + apiKey },
      cache: 'no-store',
      signal: AbortSignal.timeout(7000)
    });
    if (response.status === 429) {
      const rawRetryAfter = String(response.headers.get('Retry-After') || '').trim();
      const retryDate = Date.parse(rawRetryAfter);
      const parsedRetry = /^\\d+$/.test(rawRetryAfter)
        ? Number(rawRetryAfter)
        : Number.isFinite(retryDate) ? Math.ceil((retryDate - Date.now()) / 1000) : 30;
      const retryAfterSeconds = Math.max(1, Math.min(3600, Number.isFinite(parsedRetry) ? parsedRetry : 30));
      throw Object.assign(new Error('Market Reference dibatasi oleh kuota penyedia data.'), {
        status: 503, code: 'MARKET_DATA_RATE_LIMITED', retryAfterSeconds
      });
    }
    if (!response.ok) throw new Error('Twelve Data HTTP ' + response.status);
    const payload = await response.json();
    if (!payload || payload.status === 'error' || payload.code || payload.message && !Array.isArray(payload.values)) {
      throw new Error('Twelve Data rejected the market request');
    }
    const candles = validateTwelveDataCandles(payload.values);
    const first = candles[0];
    const last = candles[candles.length - 1];
    const change = first.close > 0 ? (last.close - first.close) / first.close * 100 : 0;
    const data = {
      ok: true,
      symbol,
      interval,
      price: last.close,
      change,
      high: Math.max(...candles.map(row => row.high)),
      low: Math.min(...candles.map(row => row.low)),
      source: 'Twelve Data',
      updatedAt: new Date(last.t).toISOString(),
      fetchedAt: new Date(now).toISOString(),
      stale: isKoinMarketSourceStale(candles, interval, Date.now()),
      candles
    };
    koinMarketCache.set(cacheKey, { fetchedAt: Date.now(), data });
    if (koinMarketCache.size > 48) koinMarketCache.delete(koinMarketCache.keys().next().value);
    return data;
  } catch (error) {
    if (cached && now - cached.fetchedAt <= KOIN_MARKET_MAX_STALE_MS) {
      return { ...cached.data, stale: true };
    }
    if (error && (error.status === 400 || error.status === 503)) throw error;
    throw Object.assign(new Error('Market Reference belum dapat diambil dari penyedia data.'), {
      status: 503, code: 'MARKET_DATA_UNAVAILABLE'
    });
  }
}
