const CACHE_TTL_MS = 5000;
const MAX_FRESH_QUOTE_AGE_MS = 5000;
const MAX_VISUAL_QUOTE_AGE_MS = 60000;

export const MEMBER_MARKET_MASTER = Object.freeze([
  Object.freeze({ symbol: 'XAGUSD', name: 'Silver vs US Dollar', category: 'METALS', provider: 'Biquote', providerSymbol: 'XAGUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'XAUUSD', name: 'Gold vs US Dollar', category: 'METALS', provider: 'Biquote', providerSymbol: 'XAUUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'AUDUSD', name: 'Australian Dollar vs US Dollar', category: 'FOREX', provider: 'Biquote', providerSymbol: 'AUDUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'EURUSD', name: 'Euro vs US Dollar', category: 'FOREX', provider: 'Biquote', providerSymbol: 'EURUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'GBPUSD', name: 'Great Britain Pound vs US Dollar', category: 'FOREX', provider: 'Biquote', providerSymbol: 'GBPUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'NZDUSD', name: 'New Zealand Dollar vs US Dollar', category: 'FOREX', provider: 'Biquote', providerSymbol: 'NZDUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'BCHUSD', name: 'Bitcoin Cash vs US Dollar', category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'BCHUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'BTCEUR', name: 'Bitcoin vs Euro', category: 'CRYPTO', provider: 'Kraken', providerSymbol: 'XBT/EUR', quoteCurrency: 'EUR' }),
  Object.freeze({ symbol: 'BTCUSD', name: 'Bitcoin vs US Dollar', category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'BTCUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'DOGEUSD', name: 'Dogecoin vs US Dollar', category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'DOGEUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'ETHUSD', name: 'Ethereum vs US Dollar', category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'ETHUSD', quoteCurrency: 'USD' }),
  Object.freeze({ symbol: 'LTCUSD', name: 'Litecoin vs US Dollar', category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'LTCUSD', quoteCurrency: 'USD' })
]);

const BIQUOTE_SYMBOLS = Object.freeze(MEMBER_MARKET_MASTER
  .filter(item => item.provider === 'Biquote')
  .map(item => item.providerSymbol));

let marketCache = { fetchedAt: 0, data: null };
let krakenPairCache = { fetchedAt: 0, pairKey: null, metadata: null };
let candleCache = new Map();
const DISPLAY_FX_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
let displayFxCache = new Map();
let displayFxPending = new Map();
let timeframeAvailabilityCache = new Map();
const TIMEFRAME_AVAILABILITY_TTL_MS = 60 * 1000;

export const MEMBER_MARKET_TIMEFRAMES = Object.freeze([
 Object.freeze({id:'M1',biquote:'1m',kraken:1,minutes:1}),
 Object.freeze({id:'M5',biquote:'5m',kraken:5,minutes:5}),
 Object.freeze({id:'M15',biquote:'15m',kraken:15,minutes:15}),
 Object.freeze({id:'M30',biquote:'30m',kraken:30,minutes:30}),
 Object.freeze({id:'H1',biquote:'1h',kraken:60,minutes:60}),
 Object.freeze({id:'H4',biquote:'4h',kraken:240,minutes:240})
]);

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(7000)
  });
  if (!response.ok) throw new Error('Provider HTTP ' + response.status);
  return { body: await response.json(), headers: response.headers };
}

function decimalParts(value) {
  const match = String(value ?? '').trim().match(/^([+]?)(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
  if (!match) return null;
  let digits = (match[2] + (match[3] || '')).replace(/^0+(?=\d)/, '');
  let scale = (match[3] || '').length - Number(match[4] || 0);
  if (scale < 0) {
    digits += '0'.repeat(-scale);
    scale = 0;
  }
  if (scale > 24) return null;
  return { integer: BigInt(digits || '0'), scale };
}

function ceilKoinAmount(price, fxRate) {
  const p = decimalParts(price);
  const fx = decimalParts(fxRate);
  if (!p || !fx || p.integer <= 0n || fx.integer <= 0n) return null;
  const denominator = 10n ** BigInt(p.scale + fx.scale);
  const numerator = p.integer * fx.integer;
  const cents = (numerator + denominator - 1n) / denominator;
  return (cents / 100n).toString() + '.' + String(cents % 100n).padStart(2, '0');
}

function midpoint(bid, ask) {
  const b = decimalParts(bid);
  const a = decimalParts(ask);
  if (!b || !a || b.integer <= 0n || a.integer < b.integer) return null;
  const scale = Math.max(b.scale, a.scale);
  const bInt = b.integer * (10n ** BigInt(scale - b.scale));
  const aInt = a.integer * (10n ** BigInt(scale - a.scale));
  const outputScale = scale + 1;
  const scaled = (bInt + aInt) * 5n;
  const divisor = 10n ** BigInt(outputScale);
  return (scaled / divisor).toString() + '.' +
    String(scaled % divisor).padStart(outputScale, '0');
}

function positiveDecimal(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? String(value) : null;
}

function parseTimestamp(value) {
  if (value == null || value === '') return null;
  const ms = typeof value === 'number'
    ? (value < 100000000000 ? value * 1000 : value)
    : Date.parse(String(value));
  return Number.isFinite(ms) && ms > 0 ? ms : null;
}

function freshness({ timestamp, now, marketState, stale, quoteAgeSeconds }) {
  const state = String(marketState || '').toLowerCase();
  if (state === 'closed' || state === 'market_closed' || state === 'suspended') return 'UNAVAILABLE';
  if (!Number.isFinite(timestamp)) return 'UNAVAILABLE';
  if (timestamp > now + 5000) return 'INVALID_DATA';
  const age = quoteAgeSeconds == null || quoteAgeSeconds === '' ? Number.NaN : Number(quoteAgeSeconds);
  if (quoteAgeSeconds != null && (!Number.isFinite(age) || age < 0)) return 'INVALID_DATA';
  const eventAgeMs = Math.max(0, now - timestamp);
  const declaredAgeMs = Number.isFinite(age) ? age * 1000 : 0;
  const ageMs = Math.max(eventAgeMs, declaredAgeMs);
  if (stale === true || ageMs > MAX_FRESH_QUOTE_AGE_MS) return 'STALE';
  return 'FRESH';
}

async function getBiquoteTicks() {
  const url = new URL('https://biquote.io/api/latest');
  for (const symbol of BIQUOTE_SYMBOLS) url.searchParams.append('symbols', symbol);
  const { body, headers } = await fetchJson(url.toString());
  const ticks = body?.result && typeof body.result === 'object' ? body.result : body;
  const output = {};
  for (const symbol of BIQUOTE_SYMBOLS) {
    const candidate = Array.isArray(ticks)
      ? ticks.find(item => String(item?.symbol || item?.name || '').toUpperCase() === symbol)
      : ticks?.[symbol];
    if (candidate && typeof candidate === 'object') {
      output[symbol] = {
        ...candidate,
        _quoteAgeSeconds: candidate.quoteAgeSeconds ?? headers.get('X-Quote-Age-Seconds'),
        _quoteState: candidate.marketState ?? headers.get('X-Quote-State')
      };
    }
  }
  return output;
}

async function getKrakenPair() {
  const now = Date.now();
  if (krakenPairCache.pairKey && now - krakenPairCache.fetchedAt < 60 * 60 * 1000) return krakenPairCache;
  const { body } = await fetchJson('https://api.kraken.com/0/public/AssetPairs?pair=XBTEUR');
  if (Array.isArray(body?.error) && body.error.length) throw new Error('Kraken AssetPairs returned an error');
  const matches = Object.entries(body?.result || {}).filter(([, item]) =>
    String(item?.wsname || '').toUpperCase() === 'XBT/EUR' &&
    String(item?.altname || '').toUpperCase() === 'XBTEUR' &&
    String(item?.base || '').toUpperCase() === 'XXBT' &&
    String(item?.quote || '').toUpperCase() === 'ZEUR'
  );
  if (matches.length !== 1) throw new Error('Kraken did not return one exact XBT/EUR Spot pair');
  const pair = matches[0];
  krakenPairCache = {
    fetchedAt: now,
    pairKey: pair[0],
    metadata: {
      pairKey: pair[0],
      altname: pair[1].altname,
      wsname: pair[1].wsname,
      base: pair[1].base,
      quote: pair[1].quote,
      tickSize: pair[1].tick_size ?? null,
      pairDecimals: pair[1].pair_decimals ?? null
    }
  };
  return krakenPairCache;
}

async function getKrakenSpread() {
  const pair = await getKrakenPair();
  const url = 'https://api.kraken.com/0/public/Spread?pair=' + encodeURIComponent(pair.pairKey);
  const { body } = await fetchJson(url);
  if (Array.isArray(body?.error) && body.error.length) throw new Error('Kraken Spread returned an error');
  const rows = body?.result?.[pair.pairKey];
  if (!Array.isArray(rows) || !rows.length) throw new Error('Kraken XBT/EUR spread is unavailable');
  const row = rows[rows.length - 1];
  if (!Array.isArray(row) || row.length < 3) throw new Error('Kraken XBT/EUR spread response is invalid');
  const timestamp = parseTimestamp(Number(row[0]));
  const bid = positiveDecimal(row[1]);
  const ask = positiveDecimal(row[2]);
  const mid = bid && ask ? midpoint(bid, ask) : null;
  if (!timestamp || !bid || !ask || !mid || Number(ask) < Number(bid)) throw new Error('Kraken XBT/EUR quote failed validation');
  return { bid, ask, mid, timestamp, source: 'Kraken Spot', marketState: 'open', pair };
}

export function frankfurterFreshness(date, now = Date.now()) {
  const value = String(date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'INVALID_DATA';
  const observedAt = Date.parse(value + 'T00:00:00.000Z');
  if (!Number.isFinite(observedAt) || new Date(observedAt).toISOString().slice(0, 10) !== value || observedAt > now) return 'INVALID_DATA';
  return now - observedAt > 72 * 60 * 60 * 1000 ? 'STALE' : 'FRESH';
}

async function getFrankfurterRate(base) {
  const url = 'https://api.frankfurter.dev/v2/rates?base=' + encodeURIComponent(base) + '&quotes=IDR';
  const { body } = await fetchJson(url);
  const rows = Array.isArray(body) ? body : Array.isArray(body?.data) ? body.data : [];
  const row = rows.find(item =>
    String(item?.base || '').toUpperCase() === base &&
    String(item?.quote || '').toUpperCase() === 'IDR'
  );
  const rate = positiveDecimal(row?.rate);
  const date = String(row?.date || '');
  const freshness_status = frankfurterFreshness(date);
  if (!rate || freshness_status === 'INVALID_DATA') throw new Error('Frankfurter ' + base + '/IDR rate is unavailable or invalid');
  return { rate, date, freshness_status };
}

function combineQuoteFreshness(sourceStatus, fx) {
  if (sourceStatus === 'INVALID_DATA' || sourceStatus === 'STALE' || sourceStatus === 'UNAVAILABLE') return sourceStatus;
  if (!fx) return 'UNAVAILABLE';
  const fxStatus = String(fx.freshness_status || 'UNAVAILABLE').toUpperCase();
  if (fxStatus === 'INVALID_DATA' || fxStatus === 'STALE' || fxStatus === 'UNAVAILABLE') return fxStatus;
  return 'FRESH';
}

function mapBiquoteQuote(item, tick, fx, now) {
  if (!tick) return null;
  const bid = positiveDecimal(tick.bid);
  const ask = positiveDecimal(tick.ask);
  const mid = positiveDecimal(tick.mid) || (bid && ask ? midpoint(bid, ask) : null);
  if (!mid || (bid && ask && Number(ask) < Number(bid))) return null;
  const timestamp = parseTimestamp(tick.timestamp);
  const sourceStatus = freshness({
    timestamp,
    now,
    marketState: tick._quoteState,
    stale: tick.stale,
    quoteAgeSeconds: tick._quoteAgeSeconds
  });
  const status = combineQuoteFreshness(sourceStatus, fx);
  const age = tick._quoteAgeSeconds == null || tick._quoteAgeSeconds === '' ? Number.NaN : Number(tick._quoteAgeSeconds);
  return {
    provider: 'Biquote',
    provider_symbol: item.providerSymbol,
    source: String(tick.source || 'Biquote'),
    source_bid: bid,
    source_ask: ask,
    source_mid: mid,
    source_event_timestamp: timestamp ? new Date(timestamp).toISOString() : null,
    fetched_at: new Date(now).toISOString(),
    quote_age_seconds: Number.isFinite(age) && age >= 0 ? age : timestamp ? Math.max(0, Math.floor((now - timestamp) / 1000)) : null,
    market_state: tick._quoteState || null,
    freshness_status: status,
    acceptance_status: 'PENDING_RUNTIME_QA',
    fx_rate: fx?.rate || null,
    source_observation_date: fx?.date || null,
    fx_rate_date: fx?.date || null,
    fx_freshness_status: fx?.freshness_status || 'UNAVAILABLE',
    bid_koin: status === 'FRESH' ? ceilKoinAmount(bid, fx.rate) : null,
    ask_koin: status === 'FRESH' ? ceilKoinAmount(ask, fx.rate) : null,
    price_koin: status === 'FRESH' ? ceilKoinAmount(mid, fx.rate) : null,
    conversion_status: status === 'FRESH' ? 'AVAILABLE' : 'UNAVAILABLE'
  };
}

function mapKrakenQuote(item, tick, fx, now) {
  if (!tick) return null;
  const sourceStatus = freshness({ timestamp: tick.timestamp, now, marketState: tick.marketState });
  const status = combineQuoteFreshness(sourceStatus, fx);
  return {
    provider: 'Kraken Spot',
    provider_symbol: 'XBT/EUR',
    provider_pair_key: tick.pair?.pairKey || null,
    source: tick.source,
    source_bid: tick.bid,
    source_ask: tick.ask,
    source_mid: tick.mid,
    source_event_timestamp: new Date(tick.timestamp).toISOString(),
    fetched_at: new Date(now).toISOString(),
    quote_age_seconds: Math.max(0, Math.floor((now - tick.timestamp) / 1000)),
    market_state: tick.marketState,
    freshness_status: status,
    acceptance_status: 'PENDING_RUNTIME_QA',
    fx_rate: fx?.rate || null,
    source_observation_date: fx?.date || null,
    fx_rate_date: fx?.date || null,
    fx_freshness_status: fx?.freshness_status || 'UNAVAILABLE',
    bid_koin: status === 'FRESH' ? ceilKoinAmount(tick.bid, fx.rate) : null,
    ask_koin: status === 'FRESH' ? ceilKoinAmount(tick.ask, fx.rate) : null,
    price_koin: status === 'FRESH' ? ceilKoinAmount(tick.mid, fx.rate) : null,
    conversion_status: status === 'FRESH' ? 'AVAILABLE' : 'UNAVAILABLE',
    pair_metadata: tick.pair?.metadata || null
  };
}

async function loadMarketSnapshot() {
  const now = Date.now();
  const [biquoteResult, krakenResult, usdFxResult, eurFxResult] = await Promise.allSettled([
    getBiquoteTicks(),
    getKrakenSpread(),
    getFrankfurterRate('USD'),
    getFrankfurterRate('EUR')
  ]);
  const biquoteTicks = biquoteResult.status === 'fulfilled' ? biquoteResult.value : {};
  const krakenTick = krakenResult.status === 'fulfilled' ? krakenResult.value : null;
  const usdFx = usdFxResult.status === 'fulfilled' ? usdFxResult.value : null;
  const eurFx = eurFxResult.status === 'fulfilled' ? eurFxResult.value : null;
  const instruments = MEMBER_MARKET_MASTER.map(item => {
    const tick = item.provider === 'Biquote' ? biquoteTicks[item.providerSymbol] : krakenTick;
    const fx = item.quoteCurrency === 'EUR' ? eurFx : usdFx;
    const quote = item.provider === 'Biquote'
      ? mapBiquoteQuote(item, tick, fx, now)
      : mapKrakenQuote(item, tick, fx, now);
    return { ...item, status: quote?.freshness_status || 'UNAVAILABLE', quote };
  });
  return { catalog_version: 'BINER_MARKET_MASTER_V3', acceptance_status: 'PENDING_RUNTIME_QA', fetched_at: new Date(now).toISOString(), instruments };
}

// Member HTTP responses fail closed until provider, timestamp, freshness, FX and fallback runtime QA is accepted.
export function sanitizeMemberMarketCatalog(catalog) {
  const catalogAccepted = String(catalog?.acceptance_status || '').toUpperCase() === 'ACCEPTED';
  const instruments = Array.isArray(catalog?.instruments) ? catalog.instruments.map(instrument => {
    const quote = instrument?.quote || null;
    const accepted = catalogAccepted
      && String(quote?.acceptance_status || '').toUpperCase() === 'ACCEPTED'
      && String(quote?.conversion_status || '').toUpperCase() === 'AVAILABLE'
      && ['FRESH', 'FRESH_FROM_CACHE'].includes(String(quote?.freshness_status || '').toUpperCase());
    return {
      ...instrument,
      status: accepted ? quote.freshness_status : 'UNAVAILABLE',
      quote: accepted ? quote : null
    };
  }) : [];
  return { ...catalog, instruments };
}

export async function getMemberInstrumentCatalog({ force = false } = {}) {
  const now = Date.now();
  if (!force && marketCache.data && now - marketCache.fetchedAt < CACHE_TTL_MS) {
    return {
      ...marketCache.data,
      instruments: marketCache.data.instruments.map(instrument => {
        const quote = instrument.quote;
        if (!quote || quote.freshness_status !== 'FRESH') return instrument;
        const eventTime = parseTimestamp(quote.source_event_timestamp);
        if (!eventTime) return { ...instrument, status: 'UNAVAILABLE', quote: { ...quote, freshness_status: 'UNAVAILABLE' } };
        const ageMs = Math.max(0, now - eventTime);
        const cachedStatus = ageMs > MAX_VISUAL_QUOTE_AGE_MS ? 'STALE' : 'FRESH_FROM_CACHE';
        return {
          ...instrument,
          status: cachedStatus,
          quote: { ...quote, quote_age_seconds: Math.floor(ageMs / 1000), freshness_status: cachedStatus }
        };
      })
    };
  }
  const data = await loadMarketSnapshot();
  marketCache = { fetchedAt: Date.now(), data };
  return data;
}

export async function getMemberInstrumentQuote(symbol) {
  const normalized = String(symbol || '').trim().toUpperCase();
  if (!MEMBER_MARKET_MASTER.some(item => item.symbol === normalized)) return null;
  const catalog = await getMemberInstrumentCatalog();
  return catalog.instruments.find(item => item.symbol === normalized) || null;
}


function normalizeCandle(raw, expectedOpenTime) {
 const openTime=parseTimestamp(expectedOpenTime);
 const open=positiveDecimal(raw?.open),high=positiveDecimal(raw?.high),low=positiveDecimal(raw?.low),close=positiveDecimal(raw?.close);
 if(!openTime||!open||!high||!low||!close)return null;
 const o=Number(open),h=Number(high),l=Number(low),c=Number(close);
 if(![o,h,l,c].every(Number.isFinite)||h<Math.max(o,c)||l>Math.min(o,c)||h<l)return null;
 const volume=raw?.volume==null?0:Number(raw.volume);
 const tickVolume=raw?.tickVolume==null?Number(raw?.count||0):Number(raw.tickVolume);
 if(!Number.isFinite(volume)||volume<0||!Number.isFinite(tickVolume)||tickVolume<0)return null;
 return {openTime,open,high,low,close,volume,tickVolume};
}
function validateOrderedCandles(rows,direction){
 if(!Array.isArray(rows)||rows.length<2)return {valid:false};
 const timestamps=rows.map(row=>parseTimestamp(row?.openTime));
 if(timestamps.some(value=>!value))return {valid:false};
 for(let i=1;i<timestamps.length;i++){
  if(direction==='DESC'?timestamps[i]>=timestamps[i-1]:timestamps[i]<=timestamps[i-1])return {valid:false};
 }
 return {valid:true};
}
async function getBiquoteOhlc(item,timeframe){
 const url=new URL('https://biquote.io/api/'+encodeURIComponent(item.providerSymbol)+'/ohlc');
 url.searchParams.set('interval',timeframe.biquote);url.searchParams.set('limit','180');
 const {body}=await fetchJson(url.toString());
 if(String(body?.symbol||'').toUpperCase()!==item.providerSymbol||String(body?.interval||'').toLowerCase()!==timeframe.biquote||!Array.isArray(body?.bars))throw new Error('INVALID_PROVIDER_RESPONSE');
 if(!validateOrderedCandles(body.bars,'DESC').valid)throw new Error('INVALID_PROVIDER_ORDER');
 const bars=[];
 for(const raw of body.bars){
  if(raw?.isOpen===true||raw?.backfilled===true)continue;
  const bar=normalizeCandle(raw,raw?.openTime);
  if(!bar)throw new Error('INVALID_PROVIDER_CANDLE');
  bars.push(bar);
 }
 return bars.sort((a,b)=>a.openTime-b.openTime);
}
async function getKrakenOhlc(item,timeframe){
 const pair=await getKrakenPair(),url=new URL('https://api.kraken.com/0/public/OHLC');
 url.searchParams.set('pair',pair.pairKey);url.searchParams.set('interval',String(timeframe.kraken));
 const {body}=await fetchJson(url.toString());
 if(Array.isArray(body?.error)&&body.error.length)throw new Error('KRAKEN_OHLC_ERROR');
 const rows=body?.result?.[pair.pairKey];
 if(!Array.isArray(rows)||rows.length<3)throw new Error('KRAKEN_OHLC_UNAVAILABLE');
 // Kraken's final row is the current, uncommitted timeframe.
 const closedRows=rows.slice(0,-1).map(row=>Array.isArray(row)&&row.length>=8?{
  openTime:Number(row[0]),open:row[1],high:row[2],low:row[3],close:row[4],volume:row[6],count:row[7]
 }:null);
 if(closedRows.some(row=>!row)||!validateOrderedCandles(closedRows,'ASC').valid)throw new Error('INVALID_PROVIDER_ORDER');
 const bars=closedRows.map(row=>normalizeCandle(row,row.openTime));
 if(bars.some(bar=>!bar))throw new Error('INVALID_PROVIDER_CANDLE');
 return bars;
}
async function getDisplayFxRate(base){
 const now=Date.now(),cached=displayFxCache.get(base);
 if(cached&&now-cached.fetchedAt<DISPLAY_FX_CACHE_TTL_MS)return cached.value;
 const pending=displayFxPending.get(base);
 if(pending)return pending;
 const task=getFrankfurterRate(base).then(value=>{
  displayFxCache.set(base,{fetchedAt:Date.now(),value});
  return value;
 }).finally(()=>displayFxPending.delete(base));
 displayFxPending.set(base,task);
 return task;
}
function mapDisplayCandles(bars,fx,timeframe,now){
 if(!Array.isArray(bars)||bars.length<2||!fx||fx.freshness_status!=='FRESH')return {candles:[],freshness_status:fx?.freshness_status==='STALE'?'STALE':'UNAVAILABLE'};
 const candles=[];
 for(const bar of bars){
  const open=ceilKoinAmount(bar.open,fx.rate),high=ceilKoinAmount(bar.high,fx.rate),low=ceilKoinAmount(bar.low,fx.rate),close=ceilKoinAmount(bar.close,fx.rate);
  if(!open||!high||!low||!close)return {candles:[],freshness_status:'INVALID_DATA'};
  candles.push({open_time:new Date(bar.openTime).toISOString(),open_koin:open,high_koin:high,low_koin:low,close_koin:close,tick_volume:bar.tickVolume});
 }
 const latest=bars[bars.length-1],intervalMs=timeframe.minutes*60000,ageMs=now-(latest.openTime+intervalMs);
 if(!Number.isFinite(ageMs)||ageMs< -5000)return {candles:[],freshness_status:'INVALID_DATA'};
 return {candles,freshness_status:ageMs>Math.max(60000,intervalMs*2)?'STALE':'FRESH'};
}
export async function getMemberInstrumentCandles(symbol,interval,{force=false}={}){
 const normalizedSymbol=String(symbol||'').trim().toUpperCase(),item=MEMBER_MARKET_MASTER.find(row=>row.symbol===normalizedSymbol);
 if(!item)return null;
 const normalizedInterval=String(interval||'').trim().toUpperCase(),timeframe=MEMBER_MARKET_TIMEFRAMES.find(row=>row.id===normalizedInterval);
 if(!timeframe)return {ok:false,code:'UNSUPPORTED_INTERVAL',available_timeframes:MEMBER_MARKET_TIMEFRAMES.map(row=>row.id)};
 const now=Date.now(),cacheKey=normalizedSymbol+':'+normalizedInterval,cached=candleCache.get(cacheKey);
 if(!force&&cached&&now-cached.fetchedAt<CACHE_TTL_MS){
  const copy=structuredClone(cached.value);
  if(copy.freshness_status==='FRESH')copy.freshness_status='FRESH_FROM_CACHE';
  return copy;
 }
 const [marketResult,fxResult]=await Promise.allSettled([
  item.provider==='Biquote'?getBiquoteOhlc(item,timeframe):getKrakenOhlc(item,timeframe),
  getDisplayFxRate(item.quoteCurrency)
 ]);
 const bars=marketResult.status==='fulfilled'?marketResult.value:null,fx=fxResult.status==='fulfilled'?fxResult.value:null;
 const mapped=marketResult.status==='fulfilled'?mapDisplayCandles(bars,fx,timeframe,now):{candles:[],freshness_status:'UNAVAILABLE'};
 const result={
  ok:true,symbol:item.symbol,display_name:item.name,category:item.category,
  provider:item.provider==='Kraken'?'Kraken Spot':'Biquote',interval:normalizedInterval,source_currency:item.quoteCurrency,
  fx_rate_date:fx?.date||null,fetched_at:new Date(now).toISOString(),
  freshness_status:mapped.freshness_status,acceptance_status:'PENDING_RUNTIME_QA',
  available_timeframes:mapped.candles.length>=2?[normalizedInterval]:[],candle_count:mapped.candles.length,candles:mapped.candles
 };
 if(result.freshness_status==='FRESH'&&result.candle_count>=2)candleCache.set(cacheKey,{fetchedAt:now,value:result});
 return result;
}


export async function getMemberInstrumentCandleSet(symbol,interval,{force=false}={}) {
 const normalizedSymbol=String(symbol||'').trim().toUpperCase();
 const item=MEMBER_MARKET_MASTER.find(row=>row.symbol===normalizedSymbol);
 if(!item)return null;
 const normalizedInterval=String(interval||'').trim().toUpperCase();
 const selectedIndex=MEMBER_MARKET_TIMEFRAMES.findIndex(row=>row.id===normalizedInterval);
 if(selectedIndex<0)return {
  ok:false,code:'UNSUPPORTED_INTERVAL',
  available_timeframes:MEMBER_MARKET_TIMEFRAMES.map(row=>row.id)
 };
 const now=Date.now();
 let available=timeframeAvailabilityCache.get(normalizedSymbol);
 if(force||!available||now-available.fetchedAt>=TIMEFRAME_AVAILABILITY_TTL_MS){
  const checks=await Promise.allSettled(MEMBER_MARKET_TIMEFRAMES.map(frame=>
   getMemberInstrumentCandles(normalizedSymbol,frame.id,{force})
  ));
  const availableTimeframes=checks.reduce((list,result,index)=>{
   if(result.status!=='fulfilled')return list;
   const chart=result.value;
   if(chart?.ok===true&&chart.candle_count>=2&&
      ['FRESH','FRESH_FROM_CACHE'].includes(String(chart.freshness_status||'').toUpperCase())){
    list.push(MEMBER_MARKET_TIMEFRAMES[index].id);
   }
   return list;
  },[]);
  available={fetchedAt:Date.now(),timeframes:availableTimeframes};
  timeframeAvailabilityCache.set(normalizedSymbol,available);
  const selected=checks[selectedIndex];
  const chart=selected?.status==='fulfilled'?selected.value:
   await getMemberInstrumentCandles(normalizedSymbol,normalizedInterval,{force:false});
  if(!chart)return null;
  return {...chart,available_timeframes:[...available.timeframes]};
 }
 const chart=await getMemberInstrumentCandles(normalizedSymbol,normalizedInterval,{force});
 if(!chart)return null;
 return {...chart,available_timeframes:[...available.timeframes]};
}

export function resetMemberMarketCacheForTests() {
  marketCache = { fetchedAt: 0, data: null };
  krakenPairCache = { fetchedAt: 0, pairKey: null, metadata: null };
  candleCache = new Map();
  displayFxCache = new Map();
  displayFxPending = new Map();
  timeframeAvailabilityCache = new Map();
}

export { ceilKoinAmount, BIQUOTE_SYMBOLS };
