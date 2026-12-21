export const MEMBER_KOIN_SYMBOLS = Object.freeze([
  {
    "symbol": "XAGUSD",
    "displayName": "Silver vs US Dollar",
    "baseAsset": "XAG",
    "quoteAsset": "USD",
    "category": "METALS",
    "sortOrder": 1
  },
  {
    "symbol": "XAUUSD",
    "displayName": "Gold vs US Dollar",
    "baseAsset": "XAU",
    "quoteAsset": "USD",
    "category": "METALS",
    "sortOrder": 2
  },
  {
    "symbol": "AUDUSD",
    "displayName": "Australian Dollar vs US Dollar",
    "baseAsset": "AUD",
    "quoteAsset": "USD",
    "category": "FOREX",
    "sortOrder": 3
  },
  {
    "symbol": "EURUSD",
    "displayName": "Euro vs US Dollar",
    "baseAsset": "EUR",
    "quoteAsset": "USD",
    "category": "FOREX",
    "sortOrder": 4
  },
  {
    "symbol": "GBPUSD",
    "displayName": "Great Britain Pound vs US Dollar",
    "baseAsset": "GBP",
    "quoteAsset": "USD",
    "category": "FOREX",
    "sortOrder": 5
  },
  {
    "symbol": "NZDUSD",
    "displayName": "New Zealand Dollar vs US Dollar",
    "baseAsset": "NZD",
    "quoteAsset": "USD",
    "category": "FOREX",
    "sortOrder": 6
  },
  {
    "symbol": "BCHUSD",
    "displayName": "Bitcoin Cash vs US Dollar",
    "baseAsset": "BCH",
    "quoteAsset": "USD",
    "category": "CRYPTO",
    "sortOrder": 7
  },
  {
    "symbol": "BTCEUR",
    "displayName": "Bitcoin vs Euro",
    "baseAsset": "BTC",
    "quoteAsset": "EUR",
    "category": "CRYPTO",
    "sortOrder": 8
  },
  {
    "symbol": "BTCUSD",
    "displayName": "Bitcoin vs US Dollar",
    "baseAsset": "BTC",
    "quoteAsset": "USD",
    "category": "CRYPTO",
    "sortOrder": 9
  },
  {
    "symbol": "DOGEUSD",
    "displayName": "Dogecoin vs US Dollar",
    "baseAsset": "DOGE",
    "quoteAsset": "USD",
    "category": "CRYPTO",
    "sortOrder": 10
  },
  {
    "symbol": "ETHUSD",
    "displayName": "Ethereum vs US Dollar",
    "baseAsset": "ETH",
    "quoteAsset": "USD",
    "category": "CRYPTO",
    "sortOrder": 11
  },
  {
    "symbol": "LTCUSD",
    "displayName": "Litecoin vs US Dollar",
    "baseAsset": "LTC",
    "quoteAsset": "USD",
    "category": "CRYPTO",
    "sortOrder": 12
  }
].map(item => Object.freeze(item)));

const MEMBER_KOIN_SYMBOL_SET = new Set(MEMBER_KOIN_SYMBOLS.map(item => item.symbol));

export function isCanonicalKoinSymbol(symbol) {
  return MEMBER_KOIN_SYMBOL_SET.has(String(symbol || '').trim().toUpperCase());
}

export function getKoinSymbol(symbol) {
  const value = String(symbol || '').trim().toUpperCase();
  return MEMBER_KOIN_SYMBOLS.find(item => item.symbol === value) || null;
}
