// Immutable BINER v1.1 Revision 6 Market Master.
// Feed state is runtime evidence; catalog membership does not imply a live quote.
export const KOIN_MARKET_MASTER = Object.freeze([
  Object.freeze({symbol:'XAGUSD',displayName:'Silver vs US Dollar',category:'METALS',baseAsset:'XAG',quoteAsset:'USD',provider:'Biquote',providerSymbol:'XAGUSD'}),
  Object.freeze({symbol:'XAUUSD',displayName:'Gold vs US Dollar',category:'METALS',baseAsset:'XAU',quoteAsset:'USD',provider:'Biquote',providerSymbol:'XAUUSD'}),
  Object.freeze({symbol:'AUDUSD',displayName:'Australian Dollar vs US Dollar',category:'FOREX',baseAsset:'AUD',quoteAsset:'USD',provider:'Biquote',providerSymbol:'AUDUSD'}),
  Object.freeze({symbol:'EURUSD',displayName:'Euro vs US Dollar',category:'FOREX',baseAsset:'EUR',quoteAsset:'USD',provider:'Biquote',providerSymbol:'EURUSD'}),
  Object.freeze({symbol:'GBPUSD',displayName:'Great Britain Pound vs US Dollar',category:'FOREX',baseAsset:'GBP',quoteAsset:'USD',provider:'Biquote',providerSymbol:'GBPUSD'}),
  Object.freeze({symbol:'NZDUSD',displayName:'New Zealand Dollar vs US Dollar',category:'FOREX',baseAsset:'NZD',quoteAsset:'USD',provider:'Biquote',providerSymbol:'NZDUSD'}),
  Object.freeze({symbol:'BCHUSD',displayName:'Bitcoin Cash vs US Dollar',category:'CRYPTO',baseAsset:'BCH',quoteAsset:'USD',provider:'Biquote',providerSymbol:'BCHUSD'}),
  Object.freeze({symbol:'BTCEUR',displayName:'Bitcoin vs Euro',category:'CRYPTO',baseAsset:'BTC',quoteAsset:'EUR',provider:'Kraken',providerSymbol:'XBT/EUR'}),
  Object.freeze({symbol:'BTCUSD',displayName:'Bitcoin vs US Dollar',category:'CRYPTO',baseAsset:'BTC',quoteAsset:'USD',provider:'Biquote',providerSymbol:'BTCUSD'}),
  Object.freeze({symbol:'DOGEUSD',displayName:'Dogecoin vs US Dollar',category:'CRYPTO',baseAsset:'DOGE',quoteAsset:'USD',provider:'Biquote',providerSymbol:'DOGEUSD'}),
  Object.freeze({symbol:'ETHUSD',displayName:'Ethereum vs US Dollar',category:'CRYPTO',baseAsset:'ETH',quoteAsset:'USD',provider:'Biquote',providerSymbol:'ETHUSD'}),
  Object.freeze({symbol:'LTCUSD',displayName:'Litecoin vs US Dollar',category:'CRYPTO',baseAsset:'LTC',quoteAsset:'USD',provider:'Biquote',providerSymbol:'LTCUSD'})
]);

export const SUPPORTED_KOIN_SYMBOLS = Object.freeze(KOIN_MARKET_MASTER.map(item => item.symbol));
