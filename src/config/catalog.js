// Canonical BINER Market Master v3.0 catalog.
// Provider mappings are candidates only until runtime evidence is recorded.
// All 5-minute resolution metadata remains disabled until per-symbol acceptance passes.

const catalogRows = [
  {
    symbol: 'XAGUSD', displayName: 'Silver vs US Dollar', baseAsset: 'XAG', quoteAsset: 'USD',
    category: 'METALS', provider: 'Biquote', providerSymbol: 'XAGUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 1
  },
  {
    symbol: 'XAUUSD', displayName: 'Gold vs US Dollar', baseAsset: 'XAU', quoteAsset: 'USD',
    category: 'METALS', provider: 'Biquote', providerSymbol: 'XAUUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 2
  },
  {
    symbol: 'AUDUSD', displayName: 'Australian Dollar vs US Dollar', baseAsset: 'AUD', quoteAsset: 'USD',
    category: 'FOREX', provider: 'Biquote', providerSymbol: 'AUDUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 3
  },
  {
    symbol: 'EURUSD', displayName: 'Euro vs US Dollar', baseAsset: 'EUR', quoteAsset: 'USD',
    category: 'FOREX', provider: 'Biquote', providerSymbol: 'EURUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 4
  },
  {
    symbol: 'GBPUSD', displayName: 'Great Britain Pound vs US Dollar', baseAsset: 'GBP', quoteAsset: 'USD',
    category: 'FOREX', provider: 'Biquote', providerSymbol: 'GBPUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 5
  },
  {
    symbol: 'NZDUSD', displayName: 'New Zealand Dollar vs US Dollar', baseAsset: 'NZD', quoteAsset: 'USD',
    category: 'FOREX', provider: 'Biquote', providerSymbol: 'NZDUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 6
  },
  {
    symbol: 'BCHUSD', displayName: 'Bitcoin Cash vs US Dollar', baseAsset: 'BCH', quoteAsset: 'USD',
    category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'BCHUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 7
  },
  {
    symbol: 'BTCEUR', displayName: 'Bitcoin vs Euro', baseAsset: 'BTC', quoteAsset: 'EUR',
    category: 'CRYPTO', provider: 'Kraken Spot', providerSymbol: null,
    providerSymbolHint: 'XBT/EUR', providerSymbolLookup: 'AssetPairs',
    providerSymbolStatus: 'PENDING_ASSET_PAIRS_LOOKUP', fxReferencePair: 'EUR/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 8
  },
  {
    symbol: 'BTCUSD', displayName: 'Bitcoin vs US Dollar', baseAsset: 'BTC', quoteAsset: 'USD',
    category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'BTCUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 9
  },
  {
    symbol: 'DOGEUSD', displayName: 'Dogecoin vs US Dollar', baseAsset: 'DOGE', quoteAsset: 'USD',
    category: 'CRYPTO', provider: 'Kraken Spot', providerSymbol: null,
    providerSymbolHint: 'XDG/USD', providerSymbolLookup: 'AssetPairs',
    providerSymbolStatus: 'PENDING_ASSET_PAIRS_LOOKUP', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 10
  },
  {
    symbol: 'ETHUSD', displayName: 'Ethereum vs US Dollar', baseAsset: 'ETH', quoteAsset: 'USD',
    category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'ETHUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 11
  },
  {
    symbol: 'LTCUSD', displayName: 'Litecoin vs US Dollar', baseAsset: 'LTC', quoteAsset: 'USD',
    category: 'CRYPTO', provider: 'Biquote', providerSymbol: 'LTCUSD',
    providerSymbolStatus: 'CANDIDATE', fxReferencePair: 'USD/IDR',
    feedStatus: 'UNVERIFIED', pipSize: null, maxSpreadPips: null, is5mEnabled: false, sortOrder: 12
  }
];

export const IMMUTABLE_INSTRUMENTS = Object.freeze(
  catalogRows.map(instrument => Object.freeze(instrument))
);

export const SUPPORTED_KOIN_SYMBOLS = Object.freeze(
  IMMUTABLE_INSTRUMENTS.map(instrument => instrument.symbol)
);

export const INTERNAL_NOMINAL_PER_COIN_IDR = 100;
export const ROUND_DURATION_5M_MS = 300_000;
export const MARKET_OVERRIDE_THRESHOLD_PIPS = '2.00';
export const MAX_QUOTE_AGE_MS = 5_000;
export const MAX_CLOSE_CAPTURE_WAIT_MS = 10_000;

const supportedSymbolSet = new Set(SUPPORTED_KOIN_SYMBOLS);

export function isSupportedKoinSymbol(symbol) {
  return supportedSymbolSet.has(String(symbol ?? '').trim().toUpperCase());
}
