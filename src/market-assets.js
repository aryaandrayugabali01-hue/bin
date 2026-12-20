export const BINER_MARKET_ASSETS = Object.freeze([
  { symbol: 'XAGUSD', pair: 'XAGUSD', base: 'XAG', quote: 'USD', name: 'Silver vs US Dollar', category: 'Metals' },
  { symbol: 'XAUUSD', pair: 'XAUUSD', base: 'XAU', quote: 'USD', name: 'Gold vs US Dollar', category: 'Metals' },
  { symbol: 'AUDUSD', pair: 'AUDUSD', base: 'AUD', quote: 'USD', name: 'Australian Dollar vs US Dollar', category: 'FX Majors' },
  { symbol: 'EURUSD', pair: 'EURUSD', base: 'EUR', quote: 'USD', name: 'Euro vs US Dollar', category: 'FX Majors' },
  { symbol: 'GBPUSD', pair: 'GBPUSD', base: 'GBP', quote: 'USD', name: 'Great Britain Pound vs US Dollar', category: 'FX Majors' },
  { symbol: 'NZDUSD', pair: 'NZDUSD', base: 'NZD', quote: 'USD', name: 'New Zealand Dollar vs US Dollar', category: 'FX Majors' },
  { symbol: 'BCHUSD', pair: 'BCHUSD', base: 'BCH', quote: 'USD', name: 'Bitcoin Cash vs US Dollar', category: 'Crypto' },
  { symbol: 'BTCEUR', pair: 'BTCEUR', base: 'BTC', quote: 'EUR', name: 'Bitcoin vs Euro', category: 'Crypto' },
  { symbol: 'BTCUSD', pair: 'BTCUSD', base: 'BTC', quote: 'USD', name: 'Bitcoin vs US Dollar', category: 'Crypto' },
  { symbol: 'DOGEUSD', pair: 'DOGEUSD', base: 'DOGE', quote: 'USD', name: 'Dogecoin vs US Dollar', category: 'Crypto' },
  { symbol: 'ETHUSD', pair: 'ETHUSD', base: 'ETH', quote: 'USD', name: 'Ethereum vs US Dollar', category: 'Crypto' },
  { symbol: 'LTCUSD', pair: 'LTCUSD', base: 'LTC', quote: 'USD', name: 'Litecoin vs US Dollar', category: 'Crypto' }
]);

export const BINER_KOIN_REFERENCE_SYMBOLS = Object.freeze(
  BINER_MARKET_ASSETS.map(asset => asset.symbol)
);
