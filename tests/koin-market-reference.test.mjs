import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MARKET_REFERENCE_CATALOG,
  getKoinMarketReferenceSnapshot,
  getKoinMarketReferenceCandles,
  roundKoinReferencePrice
} from '../src/market-reference.js';

const FINAL_SYMBOLS = [
  'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
  'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
];

function jsonResponse(body,status=200){
  return new Response(JSON.stringify(body),{
    status,
    headers:{'Content-Type':'application/json'}
  });
}

function providerFetch(mode='valid'){
  const today=new Date().toISOString().slice(0,10);
  const recentTimestamp=new Date(Date.now()-1000).toISOString();
  return async input=>{
    const url=new URL(String(input));
    if(url.hostname==='biquote.io'&&url.pathname==='/api/latest'){
      const requested=url.searchParams.getAll('symbols');
      assert.equal(requested.length,11);
      assert.deepEqual(requested,FINAL_SYMBOLS.filter(symbol=>symbol!=='BTCEUR'));
      const ticks=requested.map(symbol=>({
        symbol,bid:1,ask:1.02,mid:mode==='invalid-mid'&&symbol==='XAGUSD'?1.5:1.01,
        spread:0.02,timestamp:recentTimestamp,source:'Biquote test fixture',
        marketState:'open',stale:false
      }));
      return jsonResponse(ticks);
    }
    if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/AssetPairs'){
      return jsonResponse({error:[],result:{
        XXBTZEUR:{altname:'XBTEUR',wsname:mode==='wrong-kraken-pair'?'XBT/USD':'XBT/EUR',base:'XXBT',quote:'ZEUR'}
      }});
    }
    if(url.hostname==='api.kraken.com'&&url.pathname==='/0/public/Trades'){
      return jsonResponse({error:[],result:{XXBTZEUR:[
        ['100000.0','0.01',(Date.now()-1000)/1000,'b','l','']
      ],last:'123'}});
    }
    if(url.hostname==='api.frankfurter.dev'&&url.pathname==='/v2/rate/usd/idr'){
      return jsonResponse({date:today,base:'USD',quote:'IDR',rate:15000});
    }
    if(url.hostname==='api.frankfurter.dev'&&url.pathname==='/v2/rate/eur/idr'){
      return jsonResponse({date:today,base:'EUR',quote:'IDR',rate:16000});
    }
    if(url.hostname==='biquote.io'&&url.pathname==='/api/XAGUSD/ohlc'){
      const t1=new Date(Date.now()-30*60*1000).toISOString();
      const t2=new Date(Date.now()-15*60*1000).toISOString();
      return jsonResponse({symbol:'XAGUSD',source:'Biquote test fixture',bars:[
        {openTime:t1,open:1,high:2,low:0.5,close:1.5,isOpen:false,backfilled:false},
        {openTime:t2,open:1.5,high:2.5,low:1,close:2,isOpen:true,backfilled:false}
      ]});
    }
    if(url.hostname==='api.frankfurter.dev'&&url.pathname==='/v2/rates'){
      return jsonResponse([{date:today,base:'USD',quote:'IDR',rate:15000}]);
    }
    throw new Error('Unexpected provider request: '+url.toString());
  };
}

test('Market Reference catalog is the exact immutable 12-symbol mapping',()=>{
  assert.equal(Object.isFrozen(MARKET_REFERENCE_CATALOG),true);
  assert.deepEqual(MARKET_REFERENCE_CATALOG.map(item=>item.symbol),FINAL_SYMBOLS);
  assert.equal(MARKET_REFERENCE_CATALOG.filter(item=>item.provider==='Biquote').length,11);
  const btcEur=MARKET_REFERENCE_CATALOG.find(item=>item.symbol==='BTCEUR');
  assert.equal(btcEur.provider,'Kraken');
  assert.equal(btcEur.providerSymbol,'XBT/EUR');
  assert.equal(btcEur.priceType,'LAST_TRADE');
});

test('Market Reference Koin conversion applies exact ROUND_UP arithmetic',()=>{
  assert.equal(roundKoinReferencePrice('123.1','1'),'1.24');
  assert.equal(roundKoinReferencePrice('123.00','1'),'1.23');
  assert.equal(roundKoinReferencePrice('0.001','1'),'0.01');
  assert.equal(roundKoinReferencePrice('1.01','15000'),'151.50');
  assert.equal(roundKoinReferencePrice('1.02','15000'),'153.00');
  assert.throws(()=>roundKoinReferencePrice('0','15000'));
  assert.throws(()=>roundKoinReferencePrice('1','0'));
});

test('Market Reference snapshot maps Biquote, exact Kraken XBT/EUR and Frankfurter FX',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=providerFetch();
  try{
    const result=await getKoinMarketReferenceSnapshot(true);
    assert.equal(result.displayOnly,true);
    assert.equal(result.resolverEligible,false);
    assert.deepEqual(result.quotes.map(item=>item.symbol),FINAL_SYMBOLS);
    const xag=result.quotes.find(item=>item.symbol==='XAGUSD');
    assert.equal(xag.freshnessStatus,'FRESH');
    assert.equal(xag.referencePriceKoin,'151.50');
    assert.equal(xag.bidKoin,'150.00');
    assert.equal(xag.askKoin,'153.00');
    assert.equal(xag.attribution,'Market data by biquote');
    assert.ok(xag.sourceEventTimestamp);
    const btceur=result.quotes.find(item=>item.symbol==='BTCEUR');
    assert.equal(btceur.providerSymbol,'XBT/EUR');
    assert.equal(btceur.priceType,'LAST_TRADE');
    assert.equal(btceur.referencePriceKoin,'16000000.00');
    assert.equal(btceur.bidKoin,null);
    assert.equal(btceur.askKoin,null);
    assert.equal(result.providers.biquote,'RESPON_TERIMA');
    assert.equal(result.providers.kraken,'RESPON_TERIMA');
    assert.equal(result.providers.frankfurter.USD,'FRESH');
    assert.equal(result.providers.frankfurter.EUR,'FRESH');
  }finally{
    globalThis.fetch=originalFetch;
  }
});

test('Invalid Biquote midpoint fails closed and a non-exact Kraken pair stays unavailable',async()=>{
  const originalFetch=globalThis.fetch;
  const pairCache=globalThis.__binerKoinKrakenPairCache;
  if(pairCache){pairCache.fetchedAt=0;pairCache.pair=null;}
  globalThis.fetch=providerFetch('invalid-mid');
  try{
    const result=await getKoinMarketReferenceSnapshot(true);
    const xag=result.quotes.find(item=>item.symbol==='XAGUSD');
    assert.equal(xag.freshnessStatus,'INVALID_DATA');
    assert.equal(xag.referencePriceKoin,null);
  }finally{
    globalThis.fetch=providerFetch('wrong-kraken-pair');
    if(pairCache){pairCache.fetchedAt=0;pairCache.pair=null;}
    try{
      const result=await getKoinMarketReferenceSnapshot(true);
      const btceur=result.quotes.find(item=>item.symbol==='BTCEUR');
      assert.equal(btceur.freshnessStatus,'UNAVAILABLE');
      assert.equal(btceur.referencePriceKoin,null);
    }finally{
      globalThis.fetch=originalFetch;
      if(pairCache){pairCache.fetchedAt=0;pairCache.pair=null;}
    }
  }
});

test('Market Reference candles use provider OHLC and date-matched FX conversion',async()=>{
  const originalFetch=globalThis.fetch;
  globalThis.fetch=providerFetch();
  try{
    const result=await getKoinMarketReferenceCandles('XAGUSD','M15');
    assert.equal(result.displayOnly,true);
    assert.equal(result.resolverEligible,false);
    assert.equal(result.provider,'Biquote');
    assert.equal(result.candles.length,2);
    assert.equal(result.candles[0].openKoin,'15000.00');
    assert.equal(result.candles[0].highKoin,'30000.00');
    assert.equal(result.candles[0].lowKoin,'7500.00');
    assert.equal(result.candles[0].closeKoin,'22500.00');
    assert.equal(result.candles[1].isOpen,true);
    assert.equal(result.candles[0].backfilled,false);
  }finally{
    globalThis.fetch=originalFetch;
  }
});

test('Unknown symbols and unsupported chart intervals are rejected',async()=>{
  await assert.rejects(()=>getKoinMarketReferenceCandles('CADJPY','M15'),error=>error.code==='INVALID_MARKET_SYMBOL');
  await assert.rejects(()=>getKoinMarketReferenceCandles('XAGUSD','1m'),error=>error.code==='INVALID_MARKET_INTERVAL');
});
