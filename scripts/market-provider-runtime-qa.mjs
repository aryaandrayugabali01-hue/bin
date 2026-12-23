import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const BIQUOTE_SYMBOLS = Object.freeze([
  'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
  'BCHUSD','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
]);
export const CANONICAL_SYMBOLS = Object.freeze([
  'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
  'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
]);
export const CHART_INTERVALS = Object.freeze({
  M1:'1m', M5:'5m', M15:'15m', M30:'30m', H1:'1h', H4:'4h'
});

function positive(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}
function asIso(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const ms = value < 1e12 ? value * 1000 : value;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value !== 'string' || !value.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}
function unwrap(value) {
  return value?.result && typeof value.result === 'object' ? value.result
    : value?.data && typeof value.data === 'object' ? value.data
    : value;
}
async function fetchJson(url, timeoutMs = 10000) {
  const response = await fetch(url, {
    headers: { accept: 'application/json', 'user-agent': 'BINER-Market-Reference-QA/1.0' },
    signal: AbortSignal.timeout(timeoutMs)
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error('HTTP ' + response.status + ' from ' + new URL(url).hostname);
    error.status = response.status;
    error.retryAfter = response.headers.get('Retry-After');
    throw error;
  }
  if (!body || typeof body !== 'object') throw new Error('Provider returned a non-JSON response');
  return { body, headers: response.headers };
}
export function validateTick(tick, expectedSymbol, now = Date.now()) {
  const row = unwrap(tick);
  const symbol = String(row?.symbol || row?.name || '').toUpperCase();
  const bid = positive(row?.bid);
  const ask = positive(row?.ask);
  const mid = positive(row?.mid);
  const eventAt = asIso(row?.timestamp);
  const source = String(row?.source || '').trim();
  const marketState = String(row?.marketState || row?.market_state || '').trim().toLowerCase();
  if (symbol !== expectedSymbol) return { status:'INVALID_DATA', reason:'SYMBOL_MISMATCH', symbol: symbol || null };
  if (!bid || !ask || ask <= bid || !mid) return { status:'INVALID_DATA', reason:'BID_ASK_MID_INVALID' };
  const calculatedMid = (bid + ask) / 2;
  const tolerance = Math.max(1e-10, Math.abs(calculatedMid) * 1e-8);
  if (Math.abs(mid - calculatedMid) > tolerance) return { status:'INVALID_DATA', reason:'MID_NOT_REPRODUCIBLE' };
  if (!eventAt) return { status:'INVALID_DATA', reason:'EVENT_TIMESTAMP_MISSING' };
  const ageMs = now - eventAt.getTime();
  if (ageMs < -5000) return { status:'INVALID_DATA', reason:'EVENT_TIMESTAMP_IN_FUTURE' };
  if (!source) return { status:'UNAVAILABLE', reason:'SOURCE_MISSING' };
  if (!marketState) return { status:'UNAVAILABLE', reason:'MARKET_STATE_MISSING' };
  if (marketState !== 'open') return { status:'UNAVAILABLE', reason:'MARKET_NOT_OPEN' };
  if (ageMs > 5000) return { status:'STALE', reason:'TICK_OLDER_THAN_5_SECONDS', age_ms:ageMs };
  return {
    status:'FRESH', symbol, bid:String(row.bid), ask:String(row.ask), mid:String(row.mid),
    source, market_state:marketState, event_timestamp:eventAt.toISOString(), age_ms:Math.max(0,ageMs)
  };
}
export function validateBiquoteCandles(payload, expectedSymbol, expectedInterval, now = Date.now()) {
  const body = unwrap(payload);
  const symbol = String(body?.symbol || '').toUpperCase();
  const interval = String(body?.interval || '').toLowerCase();
  const bars = Array.isArray(body?.bars) ? body.bars : [];
  if (!bars.length || (expectedSymbol && symbol !== expectedSymbol) ||
      (expectedInterval && interval !== expectedInterval)) {
    return { status:'INVALID_DATA', reason:'SYMBOL_INTERVAL_OR_BARS_MISMATCH', symbol:symbol||null, interval:interval||null, returned:bars.length, valid_closed_non_backfilled:0 };
  }
  const timestamps = bars.map(bar => asIso(bar?.openTime));
  if (timestamps.some(value => !value) || timestamps.some((value,index) => index>0 && value.getTime()>=timestamps[index-1].getTime())) {
    return { status:'INVALID_DATA', reason:'TIMESTAMP_MISSING_OR_OUT_OF_ORDER', returned:bars.length, valid_closed_non_backfilled:0 };
  }
  if (timestamps.some(value => value.getTime()>now+5000)) {
    return { status:'INVALID_DATA', reason:'CANDLE_TIMESTAMP_IN_FUTURE', returned:bars.length, valid_closed_non_backfilled:0 };
  }
  const closed = bars.filter(bar => bar && bar.isOpen !== true && bar.backfilled !== true);
  const valid = closed.filter(bar => {
    const o = positive(bar.open), h = positive(bar.high), l = positive(bar.low), c = positive(bar.close);
    return Boolean(o && h && l && c && h >= Math.max(o,c,l) && l <= Math.min(o,c,h));
  });
  return { status:valid.length>=2?'AVAILABLE':'UNAVAILABLE', returned:bars.length, valid_closed_non_backfilled:valid.length };
}
export function frankfurterStatus(date, now = Date.now()) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return 'INVALID_DATA';
  const observed = new Date(date + 'T00:00:00.000Z');
  if (Number.isNaN(observed.getTime()) || observed.toISOString().slice(0,10) !== date || observed.getTime() > now) return 'INVALID_DATA';
  return now - observed.getTime() > 72 * 60 * 60 * 1000 ? 'STALE' : 'FRESH';
}
async function auditBiquoteSymbol(symbol, now) {
  const result = {
    symbol, provider:'Biquote', quote_status:'UNAVAILABLE',
    ohlc_status:'UNAVAILABLE', min_tick:'BELUM_DIKETAHUI',
    available_timeframes:[], ohlc_by_timeframe:{}
  };
  const requests = await Promise.allSettled([
    fetchJson('https://biquote.io/api/' + encodeURIComponent(symbol)),
    fetchJson('https://biquote.io/api/symbols/' + encodeURIComponent(symbol)),
    ...Object.entries(CHART_INTERVALS).map(([,providerInterval]) =>
      fetchJson('https://biquote.io/api/' + encodeURIComponent(symbol) + '/ohlc?interval=' + encodeURIComponent(providerInterval) + '&limit=20')
    )
  ]);
  const tickResult=requests[0];
  if(tickResult.status==='fulfilled'){
    const tick=validateTick(tickResult.value.body,symbol,now);
    result.quote_status=tick.status;
    result.quote_reason=tick.reason||null;
    result.event_timestamp=tick.event_timestamp||null;
    result.quote_age_ms=tick.age_ms??null;
    result.source=tick.source||null;
    result.market_state=tick.market_state||null;
  }else{
    result.quote_error=String(tickResult.reason?.message||tickResult.reason);
    result.quote_http_status=tickResult.reason?.status||null;
  }
  const metadataResult=requests[1];
  if(metadataResult.status==='fulfilled'){
    const meta=unwrap(metadataResult.value.body);
    const minTick=positive(meta?.tickSize??meta?.tick_size??meta?.minimumTick??meta?.minTick);
    result.min_tick=minTick?String(minTick):'BELUM_DIKETAHUI';
    result.mapping_status='METADATA_ENDPOINT_RESPONDED';
  }else{
    result.metadata_error=String(metadataResult.reason?.message||metadataResult.reason);
  }
  const intervalEntries=Object.entries(CHART_INTERVALS);
  for(let index=0;index<intervalEntries.length;index++){
    const [timeframe,providerInterval]=intervalEntries[index];
    const response=requests[index+2];
    if(response.status!=='fulfilled'){
      result.ohlc_by_timeframe[timeframe]={
        status:'UNAVAILABLE',provider_interval:providerInterval,
        error:String(response.reason?.message||response.reason),
        http_status:response.reason?.status||null
      };
      continue;
    }
    const candles=validateBiquoteCandles(response.value.body,symbol,providerInterval,now);
    result.ohlc_by_timeframe[timeframe]={...candles,provider_interval:providerInterval};
    if(candles.status==='AVAILABLE')result.available_timeframes.push(timeframe);
  }
  result.ohlc_status=result.available_timeframes.length===intervalEntries.length?'AVAILABLE'
    :result.available_timeframes.length?'PARTIAL':'UNAVAILABLE';
  result.ohlc_intervals_available=result.available_timeframes.length;
  result.ohlc_intervals_total=intervalEntries.length;
  result.all_six_timeframes_available=result.available_timeframes.length===intervalEntries.length;
  result.ohlc_returned=Object.values(result.ohlc_by_timeframe).reduce((total,item)=>total+Number(item.returned||0),0);
  result.ohlc_valid_closed_non_backfilled=Object.values(result.ohlc_by_timeframe).reduce((total,item)=>total+Number(item.valid_closed_non_backfilled||0),0);
  return result;
}
function auditKrakenOhlcRows(rows, now = Date.now()) {
  if (!Array.isArray(rows) || rows.length < 3) return { status:'UNAVAILABLE', valid_closed:0, returned:Array.isArray(rows)?rows.length:0 };
  const closed = rows.slice(0,-1);
  const timestamps=closed.map(row=>Array.isArray(row)&&row.length?asIso(Number(row[0])):null);
  if(timestamps.some(value=>!value) ||
     timestamps.some((value,index)=>index>0&&value.getTime()<=timestamps[index-1].getTime()) ||
     timestamps.some(value=>value.getTime()>now+5000)){
    return {status:'INVALID_DATA',reason:'TIMESTAMP_MISSING_DUPLICATE_OUT_OF_ORDER_OR_FUTURE',valid_closed:0,returned:rows.length};
  }
  const valid = closed.filter(row => Array.isArray(row) && row.length >= 8
    && positive(row[1]) && positive(row[2]) && positive(row[3]) && positive(row[4])
    && Number(row[2]) >= Math.max(Number(row[1]),Number(row[4]),Number(row[3]))
    && Number(row[3]) <= Math.min(Number(row[1]),Number(row[4]),Number(row[2])));
  return {status:valid.length>=2?'AVAILABLE':'UNAVAILABLE',valid_closed:valid.length,returned:rows.length};
}
async function auditKraken(now) {
  const result = {
    symbol:'BTCEUR', provider:'Kraken Spot', quote_status:'UNAVAILABLE',
    ohlc_status:'UNAVAILABLE', min_tick:'BELUM_DIKETAHUI',
    available_timeframes:[], ohlc_by_timeframe:{}
  };
  try {
    const { body:pairBody } = await fetchJson('https://api.kraken.com/0/public/AssetPairs?pair=XBTEUR');
    if (Array.isArray(pairBody.error) && pairBody.error.length) throw new Error('Kraken AssetPairs returned an error');
    const matches = Object.entries(pairBody.result || {}).filter(([,p]) =>
      String(p.wsname || '').toUpperCase()==='XBT/EUR'
      && String(p.altname || '').toUpperCase()==='XBTEUR'
      && String(p.base || '').toUpperCase()==='XXBT'
      && String(p.quote || '').toUpperCase()==='ZEUR');
    if (matches.length !== 1) throw new Error('No unique exact Kraken Spot XBT/EUR pair');
    const [pairKey,meta] = matches[0];
    result.provider_pair_key=pairKey;
    result.provider_symbol=meta.wsname;
    result.min_tick=positive(meta.tick_size)?String(meta.tick_size):'BELUM_DIKETAHUI';
    result.mapping_status='EXACT_PAIR_VERIFIED';
    const [spreadResult,...ohlcResults]=await Promise.allSettled([
      fetchJson('https://api.kraken.com/0/public/Spread?pair='+encodeURIComponent(pairKey)),
      ...Object.entries(CHART_INTERVALS).map(([,providerInterval])=>{
        const minutes=providerInterval==='1m'?1:providerInterval==='5m'?5:providerInterval==='15m'?15:
          providerInterval==='30m'?30:providerInterval==='1h'?60:240;
        return fetchJson('https://api.kraken.com/0/public/OHLC?pair='+encodeURIComponent(pairKey)+'&interval='+minutes);
      })
    ]);
    if(spreadResult.status==='fulfilled'){
      const spreadBody=spreadResult.value.body;
      if(Array.isArray(spreadBody.error)&&spreadBody.error.length){
        result.quote_error='Kraken Spread returned an error';
      }else{
        const rows=spreadBody.result?.[pairKey]||[];
        const tick=Array.isArray(rows)&&rows.length?rows[rows.length-1]:null;
        if(Array.isArray(tick)&&tick.length>=3){
          const bid=positive(tick[1]),ask=positive(tick[2]),timestamp=asIso(Number(tick[0]));
          if(bid&&ask&&ask>bid&&timestamp){
            const age=now-timestamp.getTime();
            result.quote_status=age>=-5000&&age<=5000?'FRESH':age>5000?'STALE':'INVALID_DATA';
            result.quote_age_ms=Math.max(0,age);
            result.event_timestamp=timestamp.toISOString();
            result.source='Kraken Spot';
            result.bid=String(bid);
            result.ask=String(ask);
            result.mid=String((bid+ask)/2);
          }else result.quote_reason='BID_ASK_TIMESTAMP_INVALID';
        }
      }
    }else{
      result.quote_error=String(spreadResult.reason?.message||spreadResult.reason);
    }
    const entries=Object.entries(CHART_INTERVALS);
    for(let index=0;index<entries.length;index++){
      const [timeframe,providerInterval]=entries[index];
      const response=ohlcResults[index];
      if(response.status!=='fulfilled'){
        result.ohlc_by_timeframe[timeframe]={
          status:'UNAVAILABLE',provider_interval:providerInterval,
          error:String(response.reason?.message||response.reason),
          http_status:response.reason?.status||null
        };
        continue;
      }
      const body=response.value.body;
      if(Array.isArray(body.error)&&body.error.length){
        result.ohlc_by_timeframe[timeframe]={status:'UNAVAILABLE',provider_interval:providerInterval,error:'KRAKEN_OHLC_ERROR'};
        continue;
      }
      const rows=body.result?.[pairKey]||[];
      const audited=auditKrakenOhlcRows(rows,now);
      result.ohlc_by_timeframe[timeframe]={...audited,provider_interval:providerInterval};
      if(audited.status==='AVAILABLE')result.available_timeframes.push(timeframe);
    }
    result.ohlc_status=result.available_timeframes.length===entries.length?'AVAILABLE'
      :result.available_timeframes.length?'PARTIAL':'UNAVAILABLE';
    result.ohlc_intervals_available=result.available_timeframes.length;
    result.ohlc_intervals_total=entries.length;
    result.all_six_timeframes_available=result.available_timeframes.length===entries.length;
    result.ohlc_returned=Object.values(result.ohlc_by_timeframe).reduce((total,item)=>total+Number(item.returned||0),0);
    result.ohlc_valid_closed=Object.values(result.ohlc_by_timeframe).reduce((total,item)=>total+Number(item.valid_closed||0),0);
  } catch(error) {
    result.error=String(error?.message||error);
  }
  return result;
}
async function auditFrankfurter(base, now) {
  const result={base,quote:'IDR',status:'UNAVAILABLE',date:null};
  try {
    const {body}=await fetchJson('https://api.frankfurter.dev/v2/rates?base='+base+'&quotes=IDR');
    const rows=Array.isArray(body)?body:Array.isArray(body.data)?body.data:[];
    const row=rows.find(item=>String(item.base||'').toUpperCase()===base&&String(item.quote||'').toUpperCase()==='IDR');
    if(!positive(row?.rate)) throw new Error('Frankfurter rate missing or invalid');
    result.date=String(row.date||'');
    result.status=frankfurterStatus(result.date,now);
    result.rate_present=true;
  } catch(error) {
    result.error=String(error?.message||error);
  }
  return result;
}
export async function runMarketProviderRuntimeAudit(now = Date.now()) {
  const [biquote,kraken,usdFx,eurFx]=await Promise.all([
    Promise.all(BIQUOTE_SYMBOLS.map(symbol=>auditBiquoteSymbol(symbol,now))),
    auditKraken(now),
    auditFrankfurter('USD',now),
    auditFrankfurter('EUR',now)
  ]);
  const instruments=[...biquote,kraken];
  const allTwelveFresh=instruments.every(item=>item.quote_status==='FRESH');
  const allTwelveHaveClosedOhlc=instruments.every(item=>item.available_timeframes?.length>0);
  const allTwelveHaveAllSixTimeframes=instruments.every(item=>item.all_six_timeframes_available===true);
  const allTwelveHaveVerifiedMinTick=instruments.every(item=>item.min_tick!=='BELUM_DIKETAHUI');
  const bothFxFresh=usdFx.status==='FRESH'&&eurFx.status==='FRESH';
  const marketDisplayAccepted=allTwelveFresh&&allTwelveHaveAllSixTimeframes&&allTwelveHaveVerifiedMinTick&&bothFxFresh;
  return {
    generated_at:new Date(now).toISOString(),
    catalog_symbols:CANONICAL_SYMBOLS,
    chart_intervals:CHART_INTERVALS,
    providers:{biquote,kraken,frankfurter:{USD_IDR:usdFx,EUR_IDR:eurFx}},
    instruments,
    acceptance:{
      market_display:marketDisplayAccepted?'ACCEPTED':'PARTIAL_RUNTIME_EVIDENCE',
      all_twelve_fresh:allTwelveFresh,
      all_twelve_have_closed_ohlc:allTwelveHaveClosedOhlc,
      all_twelve_have_all_six_chart_timeframes:allTwelveHaveAllSixTimeframes,
      all_twelve_have_verified_min_tick:allTwelveHaveVerifiedMinTick,
      both_frankfurter_rates_fresh:bothFxFresh,
      five_minute:'NO_GO',
      five_minute_reason:'Pip size and max spread are not pinned and verified for every symbol; same-source tick-stream continuity, reconnect, expiry P1 capture and immutable Resolution Feed snapshots have not all passed.',
      overall:'NOT_ACCEPTED'
    }
  };
}
async function main() {
  const report=await runMarketProviderRuntimeAudit();
  const output=resolve('artifacts/market-provider-runtime-qa.json');
  await mkdir('artifacts',{recursive:true});
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({
    report:output,
    generated_at:report.generated_at,
    symbols:report.instruments.map(x=>({symbol:x.symbol,provider:x.provider,quote_status:x.quote_status,available_timeframes:x.available_timeframes,ohlc_status:x.ohlc_status,min_tick:x.min_tick,error:x.error||null})),
    acceptance:report.acceptance
  },null,2));
}
if (process.argv[1] && resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname)) {
  main().catch(error=>{ console.error(error); process.exitCode=1; });
}
