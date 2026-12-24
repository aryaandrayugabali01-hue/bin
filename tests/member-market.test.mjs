import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import {
  MEMBER_MARKET_MASTER,
  BIQUOTE_SYMBOLS,
  getMemberInstrumentCatalog,
  getMemberInstrumentQuote,
  resetMemberMarketCacheForTests,
  ceilKoinAmount,
  sanitizeMemberMarketCatalog,
  frankfurterFreshness
} from '../src/member-market.js';
import { SUPPORTED_KOIN_SYMBOLS } from '../src/config/catalog.js';

const EXPECTED_SYMBOLS = [
  'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
  'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
];

function jsonResponse(body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
}

test('Frankfurter reference rates enforce the 72-hour freshness and date validity contract', () => {
  const now = Date.parse('2026-12-23T12:00:00.000Z');
  assert.equal(frankfurterFreshness('2026-12-22', now), 'FRESH');
  assert.equal(frankfurterFreshness('2026-12-20', now), 'STALE');
  assert.equal(frankfurterFreshness('2026-12-24', now), 'INVALID_DATA');
  assert.equal(frankfurterFreshness('2026-02-30', now), 'INVALID_DATA');
  assert.equal(frankfurterFreshness('bad-date', now), 'INVALID_DATA');
});

test('Market Master exposes exactly twelve immutable canonical instruments', () => {
  assert.deepEqual(MEMBER_MARKET_MASTER.map(item => item.symbol), EXPECTED_SYMBOLS);
  assert.equal(BIQUOTE_SYMBOLS.length, 10);
  assert.equal(MEMBER_MARKET_MASTER.find(item => item.symbol === 'BTCEUR')?.provider, 'Kraken Spot');
  assert.equal(MEMBER_MARKET_MASTER.find(item => item.symbol === 'BTCEUR')?.providerSymbol, 'XBT/EUR');
  assert.equal(MEMBER_MARKET_MASTER.find(item => item.symbol === 'DOGEUSD')?.provider, 'Kraken Spot');
  assert.equal(MEMBER_MARKET_MASTER.find(item => item.symbol === 'DOGEUSD')?.providerSymbol, 'XDG/USD');
  assert.equal(Object.isFrozen(MEMBER_MARKET_MASTER), true);
  assert.equal(MEMBER_MARKET_MASTER.every(Object.isFrozen), true);
  assert.deepEqual(SUPPORTED_KOIN_SYMBOLS, EXPECTED_SYMBOLS);
});

test('Member market API view hides all provider prices until catalog and quote are accepted', () => {
  const rawInstrument = {
    symbol: 'BTCEUR', name: 'Bitcoin vs Euro', category: 'CRYPTO', provider: 'Kraken', status: 'FRESH',
    quote: {
      provider: 'Kraken Spot', acceptance_status: 'PENDING_RUNTIME_QA', conversion_status: 'AVAILABLE',
      freshness_status: 'FRESH', source_bid: '60000.0', source_ask: '60010.0', source_mid: '60005.0', price_koin: '10500875.00'
    }
  };
  const pending = sanitizeMemberMarketCatalog({
    catalog_version: 'BINER_MARKET_MASTER_V3', acceptance_status: 'PENDING_RUNTIME_QA', instruments: [rawInstrument]
  });
  assert.equal(pending.instruments[0].status, 'UNAVAILABLE');
  assert.equal(pending.instruments[0].quote, null);

  const accepted = sanitizeMemberMarketCatalog({
    catalog_version: 'BINER_MARKET_MASTER_V3', acceptance_status: 'ACCEPTED',
    instruments: [{ ...rawInstrument, quote: { ...rawInstrument.quote, acceptance_status: 'ACCEPTED' } }]
  });
  assert.equal(accepted.instruments[0].status, 'FRESH');
  assert.equal(accepted.instruments[0].quote.price_koin, '10500875.00');
});

test('Member market HTTP routes return only the sanitized catalog and instrument view', async () => {
  const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
  assert.ok(source.includes('sanitizeMemberMarketCatalog(catalog)'));
  assert.ok(source.includes('...sanitizeMemberMarketCatalog(catalog)'));
  assert.match(source, /memberInstrumentCandlesMatch/);
  assert.match(source, /memberInstrumentQuoteMatch/);
});

test('Market API maps ten Biquote quotes and exact Kraken Spot XBT/EUR plus XDG/USD metadata', async () => {
  resetMemberMarketCacheForTests();
  const originalFetch = globalThis.fetch;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const nowSeconds = Math.floor(now / 1000);
  const calls = [];
  globalThis.fetch = async input => {
    const url = new URL(String(input));
    calls.push(url);
    if (url.hostname === 'biquote.io' && url.pathname === '/api/latest') {
      assert.deepEqual(url.searchParams.getAll('symbols'), BIQUOTE_SYMBOLS);
      const quotes = Object.fromEntries(BIQUOTE_SYMBOLS.map(symbol => [symbol, {
        symbol,
        bid: '1.10000',
        ask: '1.10020',
        mid: '1.10010',
        timestamp: nowIso,
        source: 'Biquote QA fixture',
        marketState: 'open',
        stale: false,
        quoteAgeSeconds: 0
      }]));
      return jsonResponse(quotes, { 'X-Quote-State': 'live', 'X-Quote-Age-Seconds': '0' });
    }
    if (url.hostname === 'api.kraken.com' && url.pathname === '/0/public/AssetPairs') {
      return jsonResponse({ error: [], result: {
        XXBTZEUR: {
          altname: 'XBTEUR',
          wsname: 'XBT/EUR',
          base: 'XXBT',
          quote: 'ZEUR',
          pair_decimals: 1,
          tick_size: '0.1'
        },
        XDGUSD: {
          altname: 'XDGUSD',
          wsname: 'XDG/USD',
          base: 'XXDG',
          quote: 'ZUSD',
          pair_decimals: 5,
          tick_size: '0.00001'
        }
      } });
    }
    if (url.hostname === 'api.kraken.com' && url.pathname === '/0/public/Spread') {
      const pair = url.searchParams.get('pair');
      if (pair === 'XXBTZEUR') return jsonResponse({ error: [], result: {
        XXBTZEUR: [[nowSeconds, '60000.0', '60010.0']]
      } });
      if (pair === 'XDGUSD') return jsonResponse({ error: [], result: {
        XDGUSD: [[nowSeconds, '0.10000', '0.10020']]
      } });
      throw new Error('Unexpected Kraken pair: ' + pair);
    }
    if (url.hostname === 'api.frankfurter.dev') {
      const base = url.searchParams.get('base');
      const rate = base === 'EUR' ? 17500 : 16000;
      return jsonResponse([{ date: '2026-12-23', base, quote: 'IDR', rate }]);
    }
    throw new Error('Unexpected provider request: ' + url.toString());
  };

  try {
    const catalog = await getMemberInstrumentCatalog({ force: true });
    assert.equal(catalog.catalog_version, 'BINER_MARKET_MASTER_V3');
    assert.deepEqual(catalog.instruments.map(item => item.symbol), EXPECTED_SYMBOLS);
    assert.equal(catalog.instruments.length, 12);

    const biquote = catalog.instruments.find(item => item.symbol === 'XAUUSD');
    assert.equal(biquote.provider, 'Biquote');
    assert.equal(biquote.status, 'FRESH');
    assert.equal(biquote.quote.source_bid, '1.10000');
    assert.equal(biquote.quote.source_ask, '1.10020');
    assert.equal(biquote.quote.source_mid, '1.10010');
    assert.equal(biquote.quote.price_koin, '176.02');
    assert.equal(biquote.quote.fx_rate_date, '2026-12-23');

    const btceur = catalog.instruments.find(item => item.symbol === 'BTCEUR');
    assert.equal(btceur.provider, 'Kraken Spot');
    assert.equal(btceur.providerSymbol, 'XBT/EUR');
    assert.equal(btceur.status, 'FRESH');
    assert.equal(btceur.quote.provider_pair_key, 'XXBTZEUR');
    assert.equal(btceur.quote.pair_metadata.wsname, 'XBT/EUR');
    assert.equal(btceur.quote.pair_metadata.altname, 'XBTEUR');
    assert.equal(btceur.quote.source_bid, '60000.0');
    assert.equal(btceur.quote.source_ask, '60010.0');
    assert.equal(btceur.quote.price_koin, '10500875.00');

    const doge = catalog.instruments.find(item => item.symbol === 'DOGEUSD');
    assert.equal(doge.provider, 'Kraken Spot');
    assert.equal(doge.providerSymbol, 'XDG/USD');
    assert.equal(doge.quote.provider_pair_key, 'XDGUSD');
    assert.equal(doge.quote.pair_metadata.wsname, 'XDG/USD');
    assert.equal(doge.quote.price_koin, '1601.60');

    const quote = await getMemberInstrumentQuote('BTCEUR');
    assert.equal(quote.symbol, 'BTCEUR');
    assert.equal(quote.quote.freshness_status, 'FRESH_FROM_CACHE');
    assert.equal(calls.filter(url => url.pathname === '/0/public/AssetPairs').length, 2);
  } finally {
    globalThis.fetch = originalFetch;
    resetMemberMarketCacheForTests();
  }
});

test('Provider ticks older than five seconds are stale and have no converted Koin price', async () => {
  resetMemberMarketCacheForTests();
  const originalFetch = globalThis.fetch;
  const now = Date.now();
  const staleTimestamp = new Date(now - 6000).toISOString();
  const staleSeconds = Math.floor((now - 6000) / 1000);
  globalThis.fetch = async input => {
    const url = new URL(String(input));
    if (url.hostname === 'biquote.io' && url.pathname === '/api/latest') {
      const quotes = Object.fromEntries(BIQUOTE_SYMBOLS.map(symbol => [symbol, {
        symbol, bid: '1.10000', ask: '1.10020', mid: '1.10010', timestamp: staleTimestamp,
        source: 'Biquote stale QA fixture', marketState: 'open', stale: false, quoteAgeSeconds: 6
      }]));
      return jsonResponse(quotes, { 'X-Quote-State': 'live', 'X-Quote-Age-Seconds': '6' });
    }
    if (url.hostname === 'api.kraken.com' && url.pathname === '/0/public/AssetPairs') {
      return jsonResponse({ error: [], result: {
        XXBTZEUR: { altname: 'XBTEUR', wsname: 'XBT/EUR', base: 'XXBT', quote: 'ZEUR', pair_decimals: 1, tick_size: '0.1' },
        XDGUSD: { altname: 'XDGUSD', wsname: 'XDG/USD', base: 'XXDG', quote: 'ZUSD', pair_decimals: 5, tick_size: '0.00001' }
      } });
    }
    if (url.hostname === 'api.kraken.com' && url.pathname === '/0/public/Spread') {
      const pair = url.searchParams.get('pair');
      if (pair === 'XXBTZEUR') return jsonResponse({ error: [], result: { XXBTZEUR: [[staleSeconds, '60000.0', '60010.0']] } });
      if (pair === 'XDGUSD') return jsonResponse({ error: [], result: { XDGUSD: [[staleSeconds, '0.10000', '0.10020']] } });
      throw new Error('Unexpected Kraken pair: ' + pair);
    }
    if (url.hostname === 'api.frankfurter.dev') {
      const base = url.searchParams.get('base');
      return jsonResponse([{ date: '2026-12-23', base, quote: 'IDR', rate: base === 'EUR' ? 17500 : 16000 }]);
    }
    throw new Error('Unexpected provider request: ' + url.toString());
  };
  try {
    const catalog = await getMemberInstrumentCatalog({ force: true });
    for (const symbol of ['XAUUSD', 'BTCEUR', 'DOGEUSD']) {
      const instrument = catalog.instruments.find(item => item.symbol === symbol);
      assert.equal(instrument.status, 'STALE');
      assert.equal(instrument.quote.freshness_status, 'STALE');
      assert.equal(instrument.quote.price_koin, null);
      assert.equal(instrument.quote.conversion_status, 'UNAVAILABLE');
    }
  } finally {
    globalThis.fetch = originalFetch;
    resetMemberMarketCacheForTests();
  }
});

test('BTCEUR fails closed when Kraken AssetPairs does not verify exact XBT/EUR', async () => {
  resetMemberMarketCacheForTests();
  const originalFetch = globalThis.fetch;
  const now = Date.now();
  globalThis.fetch = async input => {
    const url = new URL(String(input));
    if (url.hostname === 'biquote.io') return jsonResponse({});
    if (url.hostname === 'api.kraken.com' && url.pathname === '/0/public/AssetPairs') {
      return jsonResponse({ error: [], result: {
        XXBTZUSD: { altname: 'XBTUSD', wsname: 'XBT/USD', base: 'XXBT', quote: 'ZUSD' }
      } });
    }
    if (url.hostname === 'api.frankfurter.dev') {
      const base = url.searchParams.get('base');
      return jsonResponse([{ date: '2026-12-23', base, quote: 'IDR', rate: 16000 }]);
    }
    throw new Error('Unexpected provider request: ' + url.toString());
  };

  try {
    const catalog = await getMemberInstrumentCatalog({ force: true });
    const btceur = catalog.instruments.find(item => item.symbol === 'BTCEUR');
    assert.equal(btceur.status, 'UNAVAILABLE');
    assert.equal(btceur.quote, null);
    const doge = catalog.instruments.find(item => item.symbol === 'DOGEUSD');
    assert.equal(doge.status, 'UNAVAILABLE');
    assert.equal(doge.quote, null);
  } finally {
    globalThis.fetch = originalFetch;
    resetMemberMarketCacheForTests();
  }
});

test('Koin market conversion rounds upward to hundredths without floating rounding', () => {
  assert.equal(ceilKoinAmount('1.231', '100.01'), '1.24');
  assert.equal(ceilKoinAmount('1.230', '100.00'), '1.23');
  assert.equal(ceilKoinAmount('0.001', '1.00'), '0.01');
  assert.equal(ceilKoinAmount('1.10010', '16000'), '176.02');
  assert.equal(ceilKoinAmount('60005', '17500'), '10500875.00');
});


test('Market Reference exposes six chart timeframes independently of Koin round durations',async()=>{
 const {MEMBER_MARKET_TIMEFRAMES}=await import('../src/member-market.js');
 assert.deepEqual(MEMBER_MARKET_TIMEFRAMES.map(x=>x.id),['M1','M5','M15','M30','H1','H4']);
 assert.deepEqual(MEMBER_MARKET_TIMEFRAMES.map(x=>x.biquote),['1m','5m','15m','30m','1h','4h']);
 assert.deepEqual(MEMBER_MARKET_TIMEFRAMES.map(x=>x.kraken),[1,5,15,30,60,240]);
});

test('Biquote OHLC omits open/backfilled bars and converts each OHLC value to Koin',async()=>{
 const {getMemberInstrumentCandles}=await import('../src/member-market.js');
 resetMemberMarketCacheForTests();
 const originalFetch=globalThis.fetch,now=Date.now(),step=15*60000,t0=Math.floor(now/step)*step;
 const date=x=>new Date(x).toISOString(),prices=base=>({open:base,high:String(Number(base)+0.02),low:String(Number(base)-0.02),close:String(Number(base)+0.01)});
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname==='biquote.io'){
   assert.equal(url.pathname,'/api/XAUUSD/ohlc');assert.equal(url.searchParams.get('interval'),'15m');
   return jsonResponse({symbol:'XAUUSD',interval:'15m',bars:[
    {...prices('1.1000'),openTime:date(t0),isOpen:true},
    {...prices('1.1000'),openTime:date(t0-step),isOpen:false,backfilled:false},
    {...prices('1.1000'),openTime:date(t0-2*step),isOpen:false,backfilled:true},
    {...prices('1.0900'),openTime:date(t0-3*step),isOpen:false,backfilled:false}
   ]});
  }
  if(url.hostname==='api.frankfurter.dev')return jsonResponse([{date:new Date().toISOString().slice(0,10),base:'USD',quote:'IDR',rate:16000}]);
  throw new Error('Unexpected provider request '+url.toString());
 };
 try{
  const chart=await getMemberInstrumentCandles('XAUUSD','M15',{force:true});
  assert.equal(chart.acceptance_status,'PENDING_RUNTIME_QA');assert.equal(chart.freshness_status,'FRESH');assert.equal(chart.available_timeframes.length,6);assert.equal(chart.candle_count,2);
  assert.equal(chart.candles[0].open_koin,'174.40');assert.equal(chart.candles[1].open_koin,'176.00');
  assert.ok(chart.candles[0].open_time<chart.candles[1].open_time);
 }finally{globalThis.fetch=originalFetch;resetMemberMarketCacheForTests();}
});

test('Kraken BTCEUR OHLC uses verified XBT/EUR metadata and omits current open candle',async()=>{
 const {getMemberInstrumentCandles}=await import('../src/member-market.js');
 resetMemberMarketCacheForTests();const originalFetch=globalThis.fetch,now=Math.floor(Date.now()/1000);
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/AssetPairs')return jsonResponse({error:[],result:{XXBTZEUR:{altname:'XBTEUR',wsname:'XBT/EUR',base:'XXBT',quote:'ZEUR',pair_decimals:1,tick_size:'0.1'}}});
  if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/OHLC'){
   assert.equal(url.searchParams.get('pair'),'XXBTZEUR');assert.equal(url.searchParams.get('interval'),'15');
   return jsonResponse({error:[],result:{XXBTZEUR:[
    [now-1800,'60000.0','60100.0','59900.0','60050.0','60020.0','3.2',15],
    [now-900,'60050.0','60200.0','60000.0','60100.0','60080.0','4.2',18],
    [now,'60100.0','60300.0','60050.0','60200.0','60150.0','1.0',3]
   ],last:123}});
  }
  if(url.hostname==='api.frankfurter.dev')return jsonResponse([{date:new Date().toISOString().slice(0,10),base:'EUR',quote:'IDR',rate:17500}]);
  throw new Error('Unexpected provider request '+url.toString());
 };
 try{
  const chart=await getMemberInstrumentCandles('BTCEUR','M15',{force:true});
  assert.equal(chart.provider,'Kraken Spot');assert.equal(chart.acceptance_status,'PENDING_RUNTIME_QA');assert.equal(chart.candle_count,2);
  assert.equal(chart.candles[0].close_koin,'10508750.00');assert.equal(chart.candles[1].close_koin,'10517500.00');
 }finally{globalThis.fetch=originalFetch;resetMemberMarketCacheForTests();}
});

test('Kraken DOGEUSD OHLC uses verified XDG/USD metadata and omits current open candle',async()=>{
 const {getMemberInstrumentCandles}=await import('../src/member-market.js');
 resetMemberMarketCacheForTests();const originalFetch=globalThis.fetch,now=Math.floor(Date.now()/1000);
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/AssetPairs')return jsonResponse({error:[],result:{XDGUSD:{altname:'XDGUSD',wsname:'XDG/USD',base:'XXDG',quote:'ZUSD',pair_decimals:5,tick_size:'0.00001'}}});
  if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/OHLC'){
   assert.equal(url.searchParams.get('pair'),'XDGUSD');assert.equal(url.searchParams.get('interval'),'15');
   return jsonResponse({error:[],result:{XDGUSD:[
    [now-1800,'0.10000','0.12000','0.09000','0.11000','0.10500','1000',15],
    [now-900,'0.11000','0.13000','0.10000','0.12000','0.11500','1200',18],
    [now,'0.12000','0.14000','0.11000','0.13000','0.12500','1400',20]
   ],last:456}});
  }
  if(url.hostname==='api.frankfurter.dev')return jsonResponse([{date:new Date().toISOString().slice(0,10),base:'USD',quote:'IDR',rate:16000}]);
  throw new Error('Unexpected provider request '+url.toString());
 };
 try{
  const chart=await getMemberInstrumentCandles('DOGEUSD','M15',{force:true});
  assert.equal(chart.provider,'Kraken Spot');assert.equal(chart.acceptance_status,'PENDING_RUNTIME_QA');assert.equal(chart.candle_count,2);
  assert.equal(chart.candles[0].close_koin,'1760.00');assert.equal(chart.candles[1].close_koin,'1920.00');
 }finally{globalThis.fetch=originalFetch;resetMemberMarketCacheForTests();}
});

test('Market Reference candles fail closed on duplicate provider bars',async()=>{
 const {getMemberInstrumentCandles}=await import('../src/member-market.js');
 resetMemberMarketCacheForTests();const originalFetch=globalThis.fetch,now=Date.now(),step=60000,t1=new Date(Math.floor(now/step)*step-step).toISOString(),t2=new Date(Math.floor(now/step)*step-2*step).toISOString();
 globalThis.fetch=async input=>{
  const url=new URL(String(input));
  if(url.hostname==='biquote.io'){const bar={open:'1.1',high:'1.2',low:'1.0',close:'1.15',isOpen:false,backfilled:false};return jsonResponse({symbol:'EURUSD',interval:'1m',bars:[{...bar,openTime:t1},{...bar,openTime:t1},{...bar,openTime:t2}]});}
  if(url.hostname==='api.frankfurter.dev')return jsonResponse([{date:new Date().toISOString().slice(0,10),base:'USD',quote:'IDR',rate:16000}]);
  throw new Error('Unexpected provider request '+url.toString());
 };
 try{const chart=await getMemberInstrumentCandles('EURUSD','M1',{force:true});assert.equal(chart.freshness_status,'UNAVAILABLE');assert.equal(chart.candle_count,0);}
 finally{globalThis.fetch=originalFetch;resetMemberMarketCacheForTests();}
});

test('Unsupported timeframe and unknown symbol never query external providers',async()=>{
 const {getMemberInstrumentCandles}=await import('../src/member-market.js');
 resetMemberMarketCacheForTests();const originalFetch=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw Error('unexpected')};
 try{assert.equal(await getMemberInstrumentCandles('NOPE','M15'),null);const invalid=await getMemberInstrumentCandles('XAUUSD','D1');assert.equal(invalid.code,'UNSUPPORTED_INTERVAL');assert.deepEqual(invalid.available_timeframes,['M1','M5','M15','M30','H1','H4']);assert.equal(calls,0);}
 finally{globalThis.fetch=originalFetch;resetMemberMarketCacheForTests();}
});
