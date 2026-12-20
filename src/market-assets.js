export const BINER_MARKET_ASSETS = Object.freeze([
  { base: 'BTC', symbol: 'BTCUSDT', pair: 'BTC/USDT', name: 'Bitcoin' },
  { base: 'ETH', symbol: 'ETHUSDT', pair: 'ETH/USDT', name: 'Ethereum' },
  { base: 'BNB', symbol: 'BNBUSDT', pair: 'BNB/USDT', name: 'BNB' },
  { base: 'SOL', symbol: 'SOLUSDT', pair: 'SOL/USDT', name: 'Solana' },
  { base: 'XRP', symbol: 'XRPUSDT', pair: 'XRP/USDT', name: 'XRP' },
  { base: 'DOGE', symbol: 'DOGEUSDT', pair: 'DOGE/USDT', name: 'Dogecoin' },
  { base: 'ADA', symbol: 'ADAUSDT', pair: 'ADA/USDT', name: 'Cardano' },
  { base: 'TRX', symbol: 'TRXUSDT', pair: 'TRX/USDT', name: 'TRON' },
  { base: 'LINK', symbol: 'LINKUSDT', pair: 'LINK/USDT', name: 'Chainlink' },
  { base: 'AVAX', symbol: 'AVAXUSDT', pair: 'AVAX/USDT', name: 'Avalanche' },
  { base: 'LTC', symbol: 'LTCUSDT', pair: 'LTC/USDT', name: 'Litecoin' },
  { base: 'BCH', symbol: 'BCHUSDT', pair: 'BCH/USDT', name: 'Bitcoin Cash' }
]);

export const BINER_KOIN_REFERENCE_SYMBOLS = Object.freeze(
  BINER_MARKET_ASSETS.map(asset => asset.pair)
);
