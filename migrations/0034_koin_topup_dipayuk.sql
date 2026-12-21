-- BINER Koin Top Up amendment: 1 Koin = Rp100; credit only after verified Dipayuk.com payment.
PRAGMA foreign_keys = ON;

-- Extend the append-only Koin ledger with the dedicated top-up credit event.
DROP TRIGGER IF EXISTS koin_ledger_no_update;
DROP TRIGGER IF EXISTS koin_ledger_no_delete;
ALTER TABLE koin_ledger RENAME TO koin_ledger_before_topup;
CREATE TABLE koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('PROVISION','ROUND_RESERVED','ROUND_SETTLED_WIN','ROUND_SETTLED_LOSS','TOPUP_CREDIT')),
  delta_available_cents INTEGER NOT NULL,
  delta_reserved_cents INTEGER NOT NULL,
  balance_available_after_cents INTEGER NOT NULL CHECK (balance_available_after_cents >= 0),
  balance_reserved_after_cents INTEGER NOT NULL CHECK (balance_reserved_after_cents >= 0),
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  idempotency_key TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
INSERT INTO koin_ledger(
  id,user_id,event_type,delta_available_cents,delta_reserved_cents,
  balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
  actor_user_id,idempotency_key,note,created_at
)
SELECT id,user_id,event_type,delta_available_cents,delta_reserved_cents,
  balance_available_after_cents,balance_reserved_cents,reference_type,reference_id,
  actor_user_id,idempotency_key,note,created_at
FROM koin_ledger_before_topup;
DROP TABLE koin_ledger_before_topup;
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created ON koin_ledger(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference ON koin_ledger(reference_type,reference_id);
CREATE TRIGGER koin_ledger_no_update BEFORE UPDATE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;
CREATE TRIGGER koin_ledger_no_delete BEFORE DELETE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;

CREATE TABLE IF NOT EXISTS koin_topup_invoices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  idempotency_key TEXT NOT NULL,
  provider_invoice_id TEXT NOT NULL UNIQUE,
  provider_ref TEXT NOT NULL UNIQUE,
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0),
  koin_cents INTEGER NOT NULL CHECK (koin_cents > 0),
  provider_total_idr INTEGER NOT NULL CHECK (provider_total_idr >= amount_idr),
  provider_unique_code INTEGER NOT NULL DEFAULT 0 CHECK (provider_unique_code >= 0),
  provider_fee_idr INTEGER NOT NULL DEFAULT 0 CHECK (provider_fee_idr >= 0),
  provider_net_idr INTEGER NOT NULL DEFAULT 0 CHECK (provider_net_idr >= 0),
  provider_fee_by TEXT NOT NULL DEFAULT 'merchant' CHECK (provider_fee_by IN ('merchant','customer')),
  provider_qris_type TEXT NOT NULL DEFAULT 'qris',
  provider_qris_payload TEXT NOT NULL DEFAULT '',
  provider_qris_image TEXT NOT NULL,
  provider_pay_url TEXT NOT NULL,
  provider_status TEXT NOT NULL DEFAULT 'pending' CHECK (provider_status IN ('pending','paid','expired')),
  provider_expires_at TEXT NOT NULL,
  provider_sandbox INTEGER NOT NULL DEFAULT 1 CHECK (provider_sandbox IN (0,1)),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PAID','EXPIRED')),
  paid_at TEXT,
  credited_at TEXT,
  credit_token TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id,idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_topups_user_created ON koin_topup_invoices(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_topups_status_expires ON koin_topup_invoices(status,provider_expires_at);
