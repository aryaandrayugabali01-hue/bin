export const BINER_MARKET_ASSETS = Object.freeze([
  { base: 'BTC', symbol: 'BTCUSDT', pair: 'BTC/USDT', name: 'Bitcoin', coinGeckoId: 'bitcoin' },
  { base: 'ETH', symbol: 'ETHUSDT', pair: 'ETH/USDT', name: 'Ethereum', coinGeckoId: 'ethereum' },
  { base: 'BNB', symbol: 'BNBUSDT', pair: 'BNB/USDT', name: 'BNB', coinGeckoId: 'binancecoin' },
  { base: 'SOL', symbol: 'SOLUSDT', pair: 'SOL/USDT', name: 'Solana', coinGeckoId: 'solana' },
  { base: 'XRP', symbol: 'XRPUSDT', pair: 'XRP/USDT', name: 'XRP', coinGeckoId: 'ripple' },
  { base: 'DOGE', symbol: 'DOGEUSDT', pair: 'DOGE/USDT', name: 'Dogecoin', coinGeckoId: 'dogecoin' },
  { base: 'ADA', symbol: 'ADAUSDT', pair: 'ADA/USDT', name: 'Cardano', coinGeckoId: 'cardano' },
  { base: 'TRX', symbol: 'TRXUSDT', pair: 'TRX/USDT', name: 'TRON', coinGeckoId: 'tron' },
  { base: 'LINK', symbol: 'LINKUSDT', pair: 'LINK/USDT', name: 'Chainlink', coinGeckoId: 'chainlink' },
  { base: 'AVAX', symbol: 'AVAXUSDT', pair: 'AVAX/USDT', name: 'Avalanche', coinGeckoId: 'avalanche-2' },
  { base: 'LTC', symbol: 'LTCUSDT', pair: 'LTC/USDT', name: 'Litecoin', coinGeckoId: 'litecoin' },
  { base: 'BCH', symbol: 'BCHUSDT', pair: 'BCH/USDT', name: 'Bitcoin Cash', coinGeckoId: 'bitcoin-cash' }
]);

export const BINER_KOIN_REFERENCE_SYMBOLS = Object.freeze(
  BINER_MARKET_ASSETS.map(asset => asset.pair)
);
