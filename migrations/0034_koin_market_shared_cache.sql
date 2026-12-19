-- BINER v1.1 Market Reference shared cache and provider-credit guard.
-- Cache state is visual-only and is never joined to Koin round/outcome persistence.
-- Shared D1 cache prevents per-isolate provider refresh multiplication.
CREATE TABLE IF NOT EXISTS koin_market_cache (
  symbol TEXT NOT NULL CHECK (symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
  interval TEXT NOT NULL CHECK (interval IN ('1min','5min','15min','30min','1h')),
  payload_json TEXT CHECK (payload_json IS NULL OR json_valid(payload_json)),
  fetched_at TEXT NOT NULL,
  source_updated_at TEXT,
  lock_token TEXT,
  lock_until TEXT,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (symbol, interval)
);

CREATE INDEX IF NOT EXISTS idx_koin_market_cache_lock_until
  ON koin_market_cache(lock_until);

CREATE TABLE IF NOT EXISTS koin_market_usage_daily (
  day_utc TEXT PRIMARY KEY,
  credits INTEGER NOT NULL DEFAULT 0 CHECK (credits >= 0),
  updated_at TEXT NOT NULL
);
