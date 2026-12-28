-- Persistent User notifications for trade lifecycle events.
-- Additive-only: preserves all existing users, wallets, ledger entries and positions.
CREATE TABLE IF NOT EXISTS user_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('success','info','warning','error')),
  reference_type TEXT,
  reference_id TEXT,
  dedupe_key TEXT NOT NULL UNIQUE,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_user_notifications_user_read_created
  ON user_notifications(user_id,is_read,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_notifications_reference
  ON user_notifications(reference_type,reference_id);
