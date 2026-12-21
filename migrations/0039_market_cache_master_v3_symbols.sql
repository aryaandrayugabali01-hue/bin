-- BINER Member Revisi 6: align the shared Market Watch cache with the canonical 12-symbol Market Master.
-- Keep the prior four-symbol cache intact for audit/history; new writes use only canonical symbols.
ALTER TABLE koin_market_cache RENAME TO koin_market_cache_legacy_4_symbol;

CREATE TABLE koin_market_cache (
  symbol TEXT NOT NULL CHECK (symbol IN (
    'XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD',
    'BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'
  )),
  interval TEXT NOT NULL CHECK (interval IN ('1min','5min','15min','30min','1h')),
  payload_json TEXT CHECK (payload_json IS NULL OR json_valid(payload_json)),
  fetched_at TEXT NOT NULL,
  source_updated_at TEXT,
  lock_token TEXT,
  lock_until TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (symbol, interval)
);

CREATE INDEX idx_koin_market_cache_lock_until_v2
  ON koin_market_cache(lock_until);
