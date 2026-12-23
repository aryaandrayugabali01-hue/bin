// BINER v1.1 Market Reference only. This module is not a round-resolution feed.
export const MARKET_REFERENCE_CATALOG = Object.freeze([
  Object.freeze({ symbol:'XAGUSD', name:'Silver vs US Dollar', base:'XAG', quote:'USD', category:'METALS', provider:'Biquote', providerSymbol:'XAGUSD', priceType:'MID' }),
  Object.freeze({ symbol:'XAUUSD', name:'Gold vs US Dollar', base:'XAU', quote:'USD', category:'METALS', provider:'Biquote', providerSymbol:'XAUUSD', priceType:'MID' }),
  Object.freeze({ symbol:'AUDUSD', name:'Australian Dollar vs US Dollar', base:'AUD', quote:'USD', category:'FOREX', provider:'Biquote', providerSymbol:'AUDUSD', priceType:'MID' }),
  Object.freeze({ symbol:'EURUSD', name:'Euro vs US Dollar', base:'EUR', quote:'USD', category:'FOREX', provider:'Biquote', providerSymbol:'EURUSD', priceType:'MID' }),
  Object.freeze({ symbol:'GBPUSD', name:'Great Britain Pound vs US Dollar', base:'GBP', quote:'USD', category:'FOREX', provider:'Biquote', providerSymbol:'GBPUSD', priceType:'MID' }),
  Object.freeze({ symbol:'NZDUSD', name:'New Zealand Dollar vs US Dollar', base:'NZD', quote:'USD', category:'FOREX', provider:'Biquote', providerSymbol:'NZDUSD', priceType:'MID' }),
  Object.freeze({ symbol:'BCHUSD', name:'Bitcoin Cash vs US Dollar', base:'BCH', quote:'USD', category:'CRYPTO', provider:'Biquote', providerSymbol:'BCHUSD', priceType:'MID' }),
  Object.freeze({ symbol:'BTCEUR', name:'Bitcoin vs Euro', base:'BTC', quote:'EUR', category:'CRYPTO', provider:'Kraken', providerSymbol:'XBT/EUR', priceType:'LAST_TRADE' }),
  Object.freeze({ symbol:'BTCUSD', name:'Bitcoin vs US Dollar', base:'BTC', quote:'USD', category:'CRYPTO', provider:'Biquote', providerSymbol:'BTCUSD', priceType:'MID' }),
  Object.freeze({ symbol:'DOGEUSD', name:'Dogecoin vs US Dollar', base:'DOGE', quote:'USD', category:'CRYPTO', provider:'Biquote', providerSymbol:'DOGEUSD', priceType:'MID' }),
  Object.freeze({ symbol:'ETHUSD', name:'Ethereum vs US Dollar', base:'ETH', quote:'USD', category:'CRYPTO', provider:'Biquote', providerSymbol:'ETHUSD', priceType:'MID' }),
  Object.freeze({ symbol:'LTCUSD', name:'Litecoin vs US Dollar', base:'LTC', quote:'USD', category:'CRYPTO', provider:'Biquote', providerSymbol:'LTCUSD', priceType:'MID' })
]);

const BIQUOTE_SYMBOLS = Object.freeze(MARKET_REFERENCE_CATALOG.filter(item => item.provider === 'Biquote').map(item => item.providerSymbol));
const QUOTE_CACHE_TTL_MS = 2500;
const QUOTE_CACHE_MAX_STALE_MS = 30000;
const FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const FX_MAX_AGE_MS = 72 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 7000;
const CHART_INTERVALS = Object.freeze({
  M1: { biquote:'1m', kraken:1, ms:60000 },
  M5: { biquote:'5m', kraken:5, ms:300000 },
  M15: { biquote:'15m', kraken:15, ms:900000 },
  M30: { biquote:'30m', kraken:30, ms:1800000 },
  H1: { biquote:'1h', kraken:60, ms:3600000 },
  H4: { biquote:'4h', kraken:240, ms:14400000 }
});

const quoteCache = globalThis.__binerKoinMarketReferenceCache ||
  (globalThis.__binerKoinMarketReferenceCache = { fetchedAt:0, data:null });
const fxCache = globalThis.__binerKoinMarketFxCache ||
  (globalThis.__binerKoinMarketFxCache = new Map());
const krakenPairCache = globalThis.__binerKoinKrakenPairCache ||
  (globalThis.__binerKoinKrakenPairCache = { fetchedAt:0, pair:null });

function decimalParts(value) {
  const input = String(value ?? '').trim().toLowerCase();
  const match = input.match(/^([+]?)(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/);
  if (!match) throw new TypeError('Invalid positive decimal.');
  let coefficient = BigInt(match[2] + (match[3] || ''));
  let scale = (match[3] || '').length - Number(match[4] || 0);
  if (scale < 0) {
    coefficient *= 10n ** BigInt(-scale);
    scale = 0;
  }
  if (coefficient <= 0n) throw new TypeError('Value must be positive.');
  return { coefficient, scale };
}

function ceilPositiveRatio(numerator, denominator) {
  if (numerator <= 0n || denominator <= 0n) throw new RangeError('Positive ratio required.');
  return (numerator + denominator - 1n) / denominator;
}

function formatCentiKoin(cents) {
  return (cents / 100n).toString() + '.' + (cents % 100n).toString().padStart(2, '0');
}

// ROUND_UP_2(price * FX / 100). The centi-Koin result is ceil(price * FX).
export function roundKoinReferencePrice(sourcePrice, fxQuoteIdr) {
  const price = decimalParts(sourcePrice);
  const fx = decimalParts(fxQuoteIdr);
  const product = price.coefficient * fx.coefficient;
  const denominator = 10n ** BigInt(price.scale + fx.scale);
  return formatCentiKoin(ceilPositiveRatio(product, denominator));
}

function validTimestamp(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value > 100000000000 ? value : value * 1000;
    return Number.isFinite(ms) ? ms : null;
  }
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function asFinitePositive(value) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
}

async function fetchJson(url, provider) {
  const response = await fetch(url, {
    headers: { Accept:'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });
  if (!response.ok) {
    const error = new Error(provider + ' HTTP ' + response.status);
    error.status = response.status;
    error.retryAfter = response.headers.get('Retry-After');
    throw error;
  }
  return response.json();
}

function extractBiquoteTicks(payload) {
  const candidates = [
    payload && payload.ticks,
    payload && payload.quotes,
    payload && payload.items,
    payload && payload.data,
    payload && payload.result,
    payload
  ];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.map(item => [String(item?.symbol || item?.name || '').toUpperCase(), item]);
    }
    if (candidate && typeof candidate === 'object' &&
        (candidate.symbol || candidate.name) && ('bid' in candidate || 'mid' in candidate)) {
      return [[String(candidate.symbol || candidate.name).toUpperCase(), candidate]];
    }
    if (candidate && typeof candidate === 'object') {
      const entries = Object.entries(candidate).filter(([, value]) => value && typeof value === 'object' && !Array.isArray(value));
      if (entries.length) return entries.map(([key, value]) => [String(value.symbol || value.name || key).toUpperCase(), value]);
    }
  }
  return [];
}

async function fetchBiquoteBatch() {
  const url = new URL('https://biquote.io/api/latest');
  for (const symbol of BIQUOTE_SYMBOLS) url.searchParams.append('symbols', symbol);
  const payload = await fetchJson(url.toString(), 'Biquote');
  const result = new Map(extractBiquoteTicks(payload));
  return result;
}

async function fetchFxRate(currency) {
  const code = String(currency || '').toUpperCase();
  if (!['USD','EUR'].includes(code)) return null;
  const cached = fxCache.get(code);
  const now = Date.now();
  if (cached && now - cached.fetchedAt < FX_CACHE_TTL_MS) return cached.value;
  try {
    const payload = await fetchJson('https://api.frankfurter.dev/v2/rate/' + code.toLowerCase() + '/idr', 'Frankfurter');
    const row = Array.isArray(payload) ? payload[0] : payload;
    const rate = asFinitePositive(row && row.rate);
    const date = String(row && row.date || '');
    if (!rate || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        String(row.base || '').toUpperCase() !== code ||
        String(row.quote || '').toUpperCase() !== 'IDR') {
      throw new Error('Frankfurter returned an invalid ' + code + '/IDR reference rate.');
    }
    const observationMs = Date.parse(date + 'T00:00:00Z');
    const ageMs = now - observationMs;
    const value = {
      rate:String(row.rate),
      date,
      status:ageMs >= 0 && ageMs <= FX_MAX_AGE_MS ? 'FRESH' : 'STALE'
    };
    fxCache.set(code, { fetchedAt:now, value });
    return value;
  } catch (error) {
    if (cached && Date.now() - cached.fetchedAt <= FX_MAX_AGE_MS) {
      return { ...cached.value, status:cached.value.status==='FRESH'?'FRESH_FROM_CACHE':'STALE', error:'FX_PROVIDER_UNAVAILABLE' };
    }
    return null;
  }
}

function makeUnavailable(item, reason='NO_VALID_PROVIDER_QUOTE') {
  return {
    symbol:item.symbol, name:item.name, category:item.category, base:item.base, quote:item.quote,
    provider:item.provider, providerSymbol:item.providerSymbol, priceType:item.priceType,
    source:null, sourcePrice:null, sourceBid:null, sourceAsk:null, sourceMid:null,
    referencePriceKoin:null, bidKoin:null, askKoin:null,
    sourceEventTimestamp:null, sourceObservationDate:null, fxRateDate:null, fetchedAt:new Date().toISOString(),
    freshnessStatus:'UNAVAILABLE', marketState:'unknown', unavailableReason:reason,
    attribution:item.provider === 'Biquote' ? 'Market data by biquote' : 'Kraken Spot public market data'
  };
}

function quoteFreshness(timestampMs, now, marketState='unknown', providerStale=false) {
  if (!timestampMs || timestampMs > now + 30000) return 'INVALID_DATA';
  const ageMs = now - timestampMs;
  if (providerStale || marketState !== 'open' || ageMs < 0 || ageMs > 5000) return 'STALE';
  return 'FRESH';
}

function mapBiquoteQuote(item, tick, fx, now) {
  if (!tick) return makeUnavailable(item, 'NO_PROVIDER_TICK');
  const bid = asFinitePositive(tick.bid);
  const ask = asFinitePositive(tick.ask);
  const mid = asFinitePositive(tick.mid);
  const timestampMs = validTimestamp(tick.timestamp || tick.lastQuoteAt);
  const source = String(tick.source || '').trim();
  const marketState = String(tick.marketState || 'unknown').toLowerCase();
  if (!bid || !ask || ask < bid || !mid || !timestampMs || !source ||
      !Number.isFinite(Number(tick.spread)) || Number(tick.spread) < 0) {
    return { ...makeUnavailable(item, 'INVALID_PROVIDER_PAYLOAD'), freshnessStatus:'INVALID_DATA' };
  }
  const expectedMid = (bid + ask) / 2;
  if (Math.abs(expectedMid - mid) > Math.max(1e-10, Math.abs(expectedMid) * 1e-8)) {
    return { ...makeUnavailable(item, 'MID_BID_ASK_MISMATCH'), freshnessStatus:'INVALID_DATA' };
  }
  const freshnessStatus = quoteFreshness(timestampMs, now, marketState, Boolean(tick.stale));
  const fxUsable = Boolean(fx && ['FRESH','FRESH_FROM_CACHE'].includes(fx.status));
  let referencePriceKoin=null, bidKoin=null, askKoin=null;
  if (fxUsable) {
    try {
      referencePriceKoin = roundKoinReferencePrice(tick.mid, fx.rate);
      bidKoin = roundKoinReferencePrice(bid, fx.rate);
      askKoin = roundKoinReferencePrice(ask, fx.rate);
    } catch {
      return { ...makeUnavailable(item, 'INVALID_PRICE_OR_FX'), freshnessStatus:'INVALID_DATA' };
    }
  }
  return {
    symbol:item.symbol, name:item.name, category:item.category, base:item.base, quote:item.quote,
    provider:'Biquote', providerSymbol:item.providerSymbol, priceType:'MID', source,
    sourcePrice:String(tick.mid), sourceBid:String(tick.bid), sourceAsk:String(tick.ask), sourceMid:String(tick.mid),
    referencePriceKoin, bidKoin, askKoin,
    sourceEventTimestamp:new Date(timestampMs).toISOString(), sourceObservationDate:null,
    fetchedAt:new Date(now).toISOString(), fxRateDate:fx?.date || null,
    freshnessStatus:fxUsable ? (fx.status==='FRESH_FROM_CACHE'&&freshnessStatus==='FRESH'?'FRESH_FROM_CACHE':freshnessStatus) : 'UNAVAILABLE',
    marketState, unavailableReason:fxUsable ? null : 'FX_RATE_UNAVAILABLE_OR_STALE',
    attribution:'Market data by biquote'
  };
}

async function fetchKrakenPair() {
  const now = Date.now();
  if (krakenPairCache.pair && now - krakenPairCache.fetchedAt < 24 * 60 * 60 * 1000) return krakenPairCache.pair;
  const payload = await fetchJson('https://api.kraken.com/0/public/AssetPairs?pair=XBTEUR', 'Kraken AssetPairs');
  if (payload.error?.length) throw new Error('Kraken AssetPairs returned an error.');
  const entries = Object.entries(payload.result || {});
  const exact = entries.filter(([, pair]) => String(pair && pair.wsname || '').toUpperCase() === 'XBT/EUR');
  if (exact.length !== 1) throw new Error('Kraken exact XBT/EUR spot pair is not uniquely verified.');
  const [pairKey, pairData] = exact[0];
  const pair = {
    key:pairKey, wsname:String(pairData.wsname), altname:String(pairData.altname || ''),
    base:String(pairData.base || ''), quote:String(pairData.quote || ''),
    tickSize:String(pairData.tick_size || pairData.pair_decimals || '')
  };
  krakenPairCache.fetchedAt=now;
  krakenPairCache.pair=pair;
  return pair;
}

async function fetchKrakenLastTrade(pair) {
  const url = new URL('https://api.kraken.com/0/public/Trades');
  url.searchParams.set('pair', pair.key);
  const payload = await fetchJson(url.toString(), 'Kraken Trades');
  if (payload.error?.length) throw new Error('Kraken Trades returned an error.');
  const entry = Object.entries(payload.result || {}).find(([key, value]) => key !== 'last' && Array.isArray(value));
  if (!entry || !entry[1].length) throw new Error('Kraken XBT/EUR has no recent trade record.');
  const latest = entry[1].map(row => ({
    price:asFinitePositive(row && row[0]),
    timestampMs:validTimestamp(row && row[2])
  })).filter(row => row.price && row.timestampMs).sort((a,b)=>a.timestampMs-b.timestampMs).at(-1);
  if (!latest) throw new Error('Kraken XBT/EUR latest trade is invalid.');
  return { ...latest, source:pair.key, providerSymbol:pair.wsname };
}

function mapKrakenQuote(item, trade, fx, now) {
  if (!trade) return makeUnavailable(item, 'KRAKEN_PAIR_OR_TRADE_UNAVAILABLE');
  const freshnessStatus=quoteFreshness(trade.timestampMs,now,'open',false);
  const fxUsable=Boolean(fx && ['FRESH','FRESH_FROM_CACHE'].includes(fx.status));
  let referencePriceKoin=null;
  if (fxUsable) {
    try { referencePriceKoin=roundKoinReferencePrice(trade.price,fx.rate); }
    catch { return { ...makeUnavailable(item,'INVALID_KRAKEN_PRICE_OR_FX'),freshnessStatus:'INVALID_DATA' }; }
  }
  return {
    symbol:item.symbol,name:item.name,category:item.category,base:item.base,quote:item.quote,
    provider:'Kraken',providerSymbol:trade.providerSymbol,priceType:'LAST_TRADE',source:trade.source,
    sourcePrice:String(trade.price),sourceBid:null,sourceAsk:null,sourceMid:null,
    referencePriceKoin,bidKoin:null,askKoin:null,
    sourceEventTimestamp:new Date(trade.timestampMs).toISOString(),sourceObservationDate:null,
    fetchedAt:new Date(now).toISOString(),fxRateDate:fx?.date||null,
    freshnessStatus:fxUsable?(fx.status==='FRESH_FROM_CACHE'&&freshnessStatus==='FRESH'?'FRESH_FROM_CACHE':freshnessStatus):'UNAVAILABLE',
    marketState:'unknown',unavailableReason:fxUsable?null:'FX_RATE_UNAVAILABLE_OR_STALE',
    attribution:'Kraken Spot public market data'
  };
}

async function buildQuoteSnapshot() {
  const now=Date.now();
  const [biquoteResult,krakenResult,usdFxResult,eurFxResult]=await Promise.allSettled([
    fetchBiquoteBatch(),fetchKrakenPair().then(fetchKrakenLastTrade),
    fetchFxRate('USD'),fetchFxRate('EUR')
  ]);
  const biquoteTicks=biquoteResult.status==='fulfilled'?biquoteResult.value:new Map();
  const krakenTrade=krakenResult.status==='fulfilled'?krakenResult.value:null;
  const usdFx=usdFxResult.status==='fulfilled'?usdFxResult.value:null;
  const eurFx=eurFxResult.status==='fulfilled'?eurFxResult.value:null;
  const quotes=MARKET_REFERENCE_CATALOG.map(item => {
    const fx=item.quote==='EUR'?eurFx:usdFx;
    if (item.provider==='Kraken') return mapKrakenQuote(item,krakenTrade,fx,now);
    return mapBiquoteQuote(item,biquoteTicks.get(item.providerSymbol),fx,now);
  });
  return {
    ok:true, catalog:MARKET_REFERENCE_CATALOG.map(item=>({...item})),
    quotes, fetchedAt:new Date(now).toISOString(),
    displayOnly:true, resolverEligible:false,
    disclosure:'Market Reference visual. Harga indikatif; bukan sumber outcome ronde 15s/30s/45s/60s atau feed resolver 5m.',
    providers:{
      biquote:biquoteResult.status==='fulfilled'?'RESPON_TERIMA':'UNAVAILABLE',
      kraken:krakenResult.status==='fulfilled'?'RESPON_TERIMA':'UNAVAILABLE',
      frankfurter:{ USD:usdFx?.status||'UNAVAILABLE', EUR:eurFx?.status||'UNAVAILABLE' }
    }
  };
}

export async function getKoinMarketReferenceSnapshot(force=false) {
  const now=Date.now();
  if (!force && quoteCache.data && now-quoteCache.fetchedAt<QUOTE_CACHE_TTL_MS) {
    const cached={...quoteCache.data,quotes:quoteCache.data.quotes.map(quote=>
      quote.freshnessStatus==='FRESH' ? {...quote,freshnessStatus:'FRESH_FROM_CACHE'} : quote
    ),cache:'MEMORY_CACHE'};
    return cached;
  }
  try {
    const data=await buildQuoteSnapshot();
    quoteCache.fetchedAt=Date.now();
    quoteCache.data=data;
    return {...data,cache:'UPSTREAM_FETCH'};
  } catch (error) {
    if (quoteCache.data && now-quoteCache.fetchedAt<=QUOTE_CACHE_MAX_STALE_MS) {
      return {
        ...quoteCache.data,
        quotes:quoteCache.data.quotes.map(quote=>({
          ...quote,
          freshnessStatus:quote.freshnessStatus==='UNAVAILABLE'?'UNAVAILABLE':'STALE',
          unavailableReason:quote.unavailableReason || 'UPSTREAM_PROVIDER_UNAVAILABLE'
        })),
        cache:'STALE_MEMORY_FALLBACK'
      };
    }
    throw Object.assign(new Error('Market Reference belum tersedia dari provider publik.'),{
      status:503,code:'MARKET_REFERENCE_UNAVAILABLE'
    });
  }
}

function normalizeBiquoteBars(payload) {
  const bars=Array.isArray(payload?.bars)?payload.bars:[];
  return bars.map(bar=>({
    timestampMs:validTimestamp(bar.openTime),
    open:asFinitePositive(bar.open),high:asFinitePositive(bar.high),
    low:asFinitePositive(bar.low),close:asFinitePositive(bar.close),
    isOpen:Boolean(bar.isOpen),backfilled:Boolean(bar.backfilled)
  })).filter(bar=>bar.timestampMs && bar.open && bar.high && bar.low && bar.close &&
    bar.high>=Math.max(bar.open,bar.close,bar.low) && bar.low<=Math.min(bar.open,bar.close,bar.high))
    .sort((a,b)=>a.timestampMs-b.timestampMs).slice(-100);
}

function normalizeKrakenBars(payload) {
  if (payload.error?.length) throw new Error('Kraken OHLC returned an error.');
  const entry=Object.entries(payload.result||{}).find(([key,value])=>key!=='last'&&Array.isArray(value));
  if (!entry) return [];
  return entry[1].map(row=>({
    timestampMs:validTimestamp(row && row[0]),
    open:asFinitePositive(row && row[1]),high:asFinitePositive(row && row[2]),
    low:asFinitePositive(row && row[3]),close:asFinitePositive(row && row[4]),
    isOpen:false,backfilled:false
  })).filter(bar=>bar.timestampMs&&bar.open&&bar.high&&bar.low&&bar.close&&
    bar.high>=Math.max(bar.open,bar.close,bar.low)&&bar.low<=Math.min(bar.open,bar.close,bar.high))
    .sort((a,b)=>a.timestampMs-b.timestampMs).slice(-100);
}

async function fetchFxSeries(currency, startDate, endDate) {
  const url=new URL('https://api.frankfurter.dev/v2/rates');
  const from=new Date(Date.parse(startDate+'T00:00:00Z')-14*24*60*60*1000).toISOString().slice(0,10);
  url.searchParams.set('from',from);
  url.searchParams.set('to',endDate);
  url.searchParams.set('base',currency.toLowerCase());
  url.searchParams.set('quotes','idr');
  const payload=await fetchJson(url.toString(),'Frankfurter historical FX');
  const rows=Array.isArray(payload)?payload:[];
  return rows.map(row=>({
    date:String(row.date||''),
    rate:asFinitePositive(row.rate)
  })).filter(row=>/^\d{4}-\d{2}-\d{2}$/.test(row.date)&&row.rate)
    .sort((a,b)=>a.date.localeCompare(b.date));
}

function historicalFxForDate(rows,date) {
  let selected=null;
  for (const row of rows) {
    if (row.date<=date) selected=row;
    else break;
  }
  return selected;
}

export async function getKoinMarketReferenceCandles(symbol,interval='M15') {
  const item=MARKET_REFERENCE_CATALOG.find(entry=>entry.symbol===String(symbol||'').toUpperCase());
  if (!item) throw Object.assign(new Error('Simbol Market Reference tidak dikenal.'),{status:400,code:'INVALID_MARKET_SYMBOL'});
  const timeframe=CHART_INTERVALS[String(interval||'M15').toUpperCase()];
  if (!timeframe) throw Object.assign(new Error('Timeframe chart tidak didukung.'),{status:400,code:'INVALID_MARKET_INTERVAL'});

  let bars=[],source='',providerSymbol=item.providerSymbol;
  if (item.provider==='Biquote') {
    const url='https://biquote.io/api/'+encodeURIComponent(item.providerSymbol)+'/ohlc?interval='+
      encodeURIComponent(timeframe.biquote)+'&limit=100';
    const payload=await fetchJson(url,'Biquote OHLC');
    bars=normalizeBiquoteBars(payload);
    source=String(payload.source||'Biquote');
    providerSymbol=String(payload.symbol||item.providerSymbol);
  } else {
    const pair=await fetchKrakenPair();
    const url=new URL('https://api.kraken.com/0/public/OHLC');
    url.searchParams.set('pair',pair.key);
    url.searchParams.set('interval',String(timeframe.kraken));
    const payload=await fetchJson(url.toString(),'Kraken OHLC');
    bars=normalizeKrakenBars(payload);
    source='Kraken Spot';
    providerSymbol=pair.wsname;
  }
  if (!bars.length) {
    return {ok:true,symbol:item.symbol,interval:String(interval).toUpperCase(),provider:item.provider,
      providerSymbol,source,candles:[],freshnessStatus:'UNAVAILABLE',displayOnly:true};
  }

  const startDate=new Date(bars[0].timestampMs).toISOString().slice(0,10);
  const endDate=new Date(bars[bars.length-1].timestampMs).toISOString().slice(0,10);
  const fxRows=await fetchFxSeries(item.quote,startDate,endDate);
  const candles=bars.map(bar=>{
    const date=new Date(bar.timestampMs).toISOString().slice(0,10);
    const fx=historicalFxForDate(fxRows,date);
    if (!fx) return null;
    try {
      return {
        time:new Date(bar.timestampMs).toISOString(),
        openKoin:roundKoinReferencePrice(bar.open,fx.rate),
        highKoin:roundKoinReferencePrice(bar.high,fx.rate),
        lowKoin:roundKoinReferencePrice(bar.low,fx.rate),
        closeKoin:roundKoinReferencePrice(bar.close,fx.rate),
        fxRateDate:fx.date,isOpen:bar.isOpen,backfilled:bar.backfilled
      };
    } catch { return null; }
  }).filter(Boolean);

  return {
    ok:true,symbol:item.symbol,interval:String(interval).toUpperCase(),provider:item.provider,
    providerSymbol,source,sourceCurrency:item.quote,candles,
    fetchedAt:new Date().toISOString(),freshnessStatus:candles.length?'FRESH':'UNAVAILABLE',
    displayOnly:true,resolverEligible:false
  };
}

export async function getKoinMarketReference(requestUrl) {
  const url=new URL(requestUrl);
  const symbol=String(url.searchParams.get('symbol')||'').trim().toUpperCase();
  const interval=String(url.searchParams.get('interval')||'M15').trim().toUpperCase();
  if (symbol) return getKoinMarketReferenceCandles(symbol,interval);
  return getKoinMarketReferenceSnapshot();
}
