-- Per-User Trade opening rate limit: 30 requests in a 60-second window.
CREATE TABLE IF NOT EXISTS trade_open_rate_limits (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  window_started_at INTEGER NOT NULL,
  hits INTEGER NOT NULL DEFAULT 0 CHECK (hits >= 0)
);
