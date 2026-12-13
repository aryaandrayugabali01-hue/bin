-- BINER v1.1 — authoritative Koin ledger foundation.
-- Separate accounting domain; legacy wallet/ledger data remains untouched.
-- One subunit is exactly 0.01 Koin; all arithmetic is integer-only.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS coin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_subunits INTEGER NOT NULL DEFAULT 0 CHECK (available_subunits >= 0),
  reserved_subunits INTEGER NOT NULL DEFAULT 0 CHECK (reserved_subunits >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS coin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ADMIN_CREDIT','ROUND_RESERVE','ROUND_RELEASE','ROUND_LOSS',
    'ROUND_WIN_PRINCIPAL','ROUND_WIN_PROFIT','CORRECTION'
  )),
  available_delta_subunits INTEGER NOT NULL DEFAULT 0,
  reserved_delta_subunits INTEGER NOT NULL DEFAULT 0,
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (available_delta_subunits <> 0 OR reserved_delta_subunits <> 0),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_user_created ON coin_ledger(user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_reference ON coin_ledger(reference_type, reference_id);
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update BEFORE UPDATE ON coin_ledger
BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete BEFORE DELETE ON coin_ledger
BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;
-- Existing Member accounts receive zero only. Admin/Owner accounts are excluded.
INSERT OR IGNORE INTO coin_accounts(user_id, available_subunits, reserved_subunits)
SELECT id, 0, 0 FROM users WHERE role='user';
-- Future Member registration also creates a zero balance, never a demo credit.
CREATE TRIGGER IF NOT EXISTS users_create_zero_coin_account
AFTER INSERT ON users WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO coin_accounts(user_id, available_subunits, reserved_subunits)
  VALUES(NEW.id, 0, 0);
END;
