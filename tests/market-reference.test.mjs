import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MARKET_REFERENCE_CATALOG,
  getKoinMarketReferenceSnapshot,
  roundKoinReferencePrice
} from '../src/market-reference.js';

test('Market Reference catalog is immutable and contains the exact twelve approved mappings', () => {
  const expected = [
    ['XAGUSD','Biquote','XAGUSD','USD'],
    ['XAUUSD','Biquote','XAUUSD','USD'],
    ['AUDUSD','Biquote','AUDUSD','USD'],
    ['EURUSD','Biquote','EURUSD','USD'],
    ['GBPUSD','Biquote','GBPUSD','USD'],
    ['NZDUSD','Biquote','NZDUSD','USD'],
    ['BCHUSD','Biquote','BCHUSD','USD'],
    ['BTCEUR','Kraken','XBT/EUR','EUR'],
    ['BTCUSD','Biquote','BTCUSD','USD'],
    ['DOGEUSD','Biquote','DOGEUSD','USD'],
    ['ETHUSD','Biquote','ETHUSD','USD'],
    ['LTCUSD','Biquote','LTCUSD','USD']
  ];
  assert.equal(MARKET_REFERENCE_CATALOG.length, 12);
  assert.equal(Object.isFrozen(MARKET_REFERENCE_CATALOG), true);
  assert.deepEqual(MARKET_REFERENCE_CATALOG.map(item =>
    [item.symbol,item.provider,item.providerSymbol,item.quote]
  ), expected);
  assert.ok(MARKET_REFERENCE_CATALOG.every(Object.isFrozen));
});

test('Koin reference conversion rounds up exactly once to two decimals', () => {
  assert.equal(roundKoinReferencePrice('1.231','1'), '0.02');
  assert.equal(roundKoinReferencePrice('1.230','1'), '0.02');
  assert.equal(roundKoinReferencePrice('0.001','1'), '0.01');
  assert.equal(roundKoinReferencePrice('12.345','1'), '0.13');
  assert.equal(roundKoinReferencePrice('1.1','16000'), '176.00');
});

test('Market Reference maps provider quotes, keeps BTCEUR as Kraken XBT/EUR, and never invents Bid/Ask', async () => {
  const originalFetch = globalThis.fetch;
  const today = new Date().toISOString().slice(0,10);
  const now = new Date().toISOString();
  const biquoteSymbols = MARKET_REFERENCE_CATALOG
    .filter(item => item.provider === 'Biquote')
    .map(item => item.providerSymbol);

  globalThis.fetch = async input => {
    const url = new URL(String(input));
    if (url.hostname === 'biquote.io' && url.pathname === '/api/latest') {
      const quotes = Object.fromEntries(biquoteSymbols.map((symbol,index) => [symbol, {
        symbol, bid:100+index, ask:102+index, mid:101+index, spread:2,
        timestamp:now, source:'QA Provider', marketState:'open', stale:false
      }]));
      return {ok:true,status:200,json:async()=>quotes};
    }
    if (url.hostname === 'api.kraken.com' && url.pathname.endsWith('/AssetPairs')) {
      return {ok:true,status:200,json:async()=>({error:[],result:{
        XXBTZEUR:{wsname:'XBT/EUR',altname:'XBTEUR',base:'XXBT',quote:'ZEUR',pair_decimals:1}
      }})};
    }
    if (url.hostname === 'api.kraken.com' && url.pathname.endsWith('/Trades')) {
      return {ok:true,status:200,json:async()=>({error:[],result:{
        XXBTZEUR:[['50000.0','0.01',Date.now()/1000]]
      }})};
    }
    if (url.hostname === 'api.frankfurter.dev' && url.pathname.startsWith('/v2/rate/')) {
      const currency=url.pathname.split('/').at(-2).toUpperCase();
      return {ok:true,status:200,json:async()=>({base:currency,quote:'IDR',date:today,rate:16000})};
    }
    throw new Error('Unexpected provider request: '+url.toString());
  };

  try {
    const snapshot = await getKoinMarketReferenceSnapshot(true);
    assert.equal(snapshot.quotes.length,12);
    assert.equal(snapshot.displayOnly,true);
    assert.equal(snapshot.resolverEligible,false);
    for (const quote of snapshot.quotes) {
      assert.ok(quote.symbol);
      if (quote.symbol === 'BTCEUR') {
        assert.equal(quote.provider,'Kraken');
        assert.equal(quote.providerSymbol,'XBT/EUR');
        assert.equal(quote.priceType,'LAST_TRADE');
        assert.equal(quote.sourceBid,null);
        assert.equal(quote.sourceAsk,null);
        assert.equal(quote.bidKoin,null);
        assert.equal(quote.askKoin,null);
      } else {
        assert.equal(quote.provider,'Biquote');
        assert.ok(quote.sourceBid);
        assert.ok(quote.sourceAsk);
        assert.ok(quote.sourceMid);
        assert.ok(quote.bidKoin);
        assert.ok(quote.askKoin);
        assert.ok(quote.referencePriceKoin);
      }
    }
    assert.equal(snapshot.providers.biquote,'RESPON_TERIMA');
    assert.equal(snapshot.providers.kraken,'RESPON_TERIMA');
  } finally {
    globalThis.fetch = originalFetch;
  }
});
