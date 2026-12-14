-- BINER v1.1 — authoritative Koin ledger foundation.
-- Separate accounting domain; legacy wallet/ledger data remains untouched.
-- One stored subunit is exactly 0.01 Koin; all arithmetic is integer-only.
PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;
CREATE TABLE IF NOT EXISTS coin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_subunits INTEGER NOT NULL DEFAULT 0 CHECK (typeof(available_subunits)='integer' AND available_subunits BETWEEN 0 AND 9007199254740991),
  reserved_subunits INTEGER NOT NULL DEFAULT 0 CHECK (typeof(reserved_subunits)='integer' AND reserved_subunits BETWEEN 0 AND 9007199254740991),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS coin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES coin_accounts(user_id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ADMIN_CREDIT','ROUND_RESERVE','ROUND_RELEASE','ROUND_LOSS',
    'ROUND_WIN_PRINCIPAL','ROUND_WIN_PROFIT','CORRECTION'
  )),
  available_delta_subunits INTEGER NOT NULL DEFAULT 0 CHECK (typeof(available_delta_subunits)='integer' AND available_delta_subunits BETWEEN -9007199254740991 AND 9007199254740991),
  reserved_delta_subunits INTEGER NOT NULL DEFAULT 0 CHECK (typeof(reserved_delta_subunits)='integer' AND reserved_delta_subunits BETWEEN -9007199254740991 AND 9007199254740991),
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 1 AND 240),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (available_delta_subunits <> 0 OR reserved_delta_subunits <> 0),
  CHECK (
    (event_type='ADMIN_CREDIT' AND available_delta_subunits > 0 AND reserved_delta_subunits=0 AND actor_user_id IS NOT NULL)
    OR (event_type='ROUND_RESERVE' AND available_delta_subunits < 0 AND reserved_delta_subunits > 0 AND available_delta_subunits + reserved_delta_subunits=0)
    OR (event_type='ROUND_RELEASE' AND available_delta_subunits > 0 AND reserved_delta_subunits < 0 AND available_delta_subunits + reserved_delta_subunits=0)
    OR (event_type='ROUND_LOSS' AND available_delta_subunits=0 AND reserved_delta_subunits < 0)
    OR (event_type='ROUND_WIN_PRINCIPAL' AND available_delta_subunits > 0 AND reserved_delta_subunits < 0 AND available_delta_subunits + reserved_delta_subunits=0)
    OR (event_type='ROUND_WIN_PROFIT' AND available_delta_subunits > 0 AND reserved_delta_subunits=0)
    OR (event_type='CORRECTION' AND actor_user_id IS NOT NULL)
  ),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_user_created ON coin_ledger(user_id, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_reference ON coin_ledger(reference_type, reference_id);

-- Reject conflict replacement explicitly; SQLite REPLACE otherwise deletes the old row.
CREATE TRIGGER IF NOT EXISTS coin_ledger_reject_conflict_replace
BEFORE INSERT ON coin_ledger
WHEN EXISTS (SELECT 1 FROM coin_ledger WHERE id=NEW.id)
  OR EXISTS (SELECT 1 FROM coin_ledger WHERE user_id=NEW.user_id AND idempotency_key=NEW.idempotency_key)
BEGIN
  SELECT RAISE(ABORT, 'coin ledger duplicate identity or idempotency key');
END;

-- A ledger event is authoritative. This trigger applies its signed deltas to the
-- current account projection in the same SQLite/D1 transaction and aborts when
-- the account is missing or a balance would become negative.
CREATE TRIGGER IF NOT EXISTS coin_ledger_apply_to_account
AFTER INSERT ON coin_ledger
BEGIN
  UPDATE coin_accounts
     SET available_subunits = available_subunits + NEW.available_delta_subunits,
         reserved_subunits = reserved_subunits + NEW.reserved_delta_subunits,
         updated_at = NEW.created_at
   WHERE user_id = NEW.user_id
     AND available_subunits + NEW.available_delta_subunits BETWEEN 0 AND 9007199254740991
     AND reserved_subunits + NEW.reserved_delta_subunits BETWEEN 0 AND 9007199254740991;
  SELECT CASE WHEN changes() <> 1
    THEN RAISE(ABORT, 'coin account missing or balance invariant failed')
  END;
END;
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update BEFORE UPDATE ON coin_ledger
BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete BEFORE DELETE ON coin_ledger
BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;

-- Reclassification from Member to Admin/Owner is allowed only for an empty,
-- unused account. Non-zero balances or any ledger history block the role change.
CREATE TRIGGER IF NOT EXISTS users_remove_empty_coin_account_on_role_change
AFTER UPDATE OF role ON users
WHEN OLD.role='user' AND NEW.role<>'user'
BEGIN
  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM coin_accounts a
    WHERE a.user_id=NEW.id
      AND (a.available_subunits<>0 OR a.reserved_subunits<>0
        OR EXISTS (SELECT 1 FROM coin_ledger l WHERE l.user_id=NEW.id))
  ) THEN RAISE(ABORT, 'cannot change Member role while Koin account has balance or ledger history') END;
  DELETE FROM coin_accounts WHERE user_id=NEW.id;
END;

-- This view reconciles the account projection against the authoritative ledger.
CREATE VIEW IF NOT EXISTS coin_account_reconciliation AS
SELECT
  a.user_id,
  a.available_subunits AS projected_available_subunits,
  COALESCE(SUM(l.available_delta_subunits), 0) AS ledger_available_subunits,
  a.reserved_subunits AS projected_reserved_subunits,
  COALESCE(SUM(l.reserved_delta_subunits), 0) AS ledger_reserved_subunits
FROM coin_accounts a
LEFT JOIN coin_ledger l ON l.user_id = a.user_id
GROUP BY a.user_id;

-- Existing Member accounts receive zero only. Admin/Owner are excluded.
INSERT OR IGNORE INTO coin_accounts(user_id, available_subunits, reserved_subunits)
SELECT id, 0, 0 FROM users WHERE role='user';

-- Future Member registration also creates a zero balance, never a demo credit.
CREATE TRIGGER IF NOT EXISTS users_create_zero_coin_account
AFTER INSERT ON users WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO coin_accounts(user_id, available_subunits, reserved_subunits)
  VALUES(NEW.id, 0, 0);
END;
