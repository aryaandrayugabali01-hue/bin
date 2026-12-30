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
