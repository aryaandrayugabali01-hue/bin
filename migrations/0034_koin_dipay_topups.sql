-- BINER Member Top Up through Dipay QRIS.
-- The amount paid is converted at Rp100 per whole Koin. Payment confirmation is
-- stored separately from legacy IDR wallets and only credits the Koin ledger.
CREATE TABLE IF NOT EXISTS koin_topup_invoices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  provider_invoice_id TEXT,
  provider_ref TEXT NOT NULL UNIQUE,
  idempotency_key TEXT NOT NULL,
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0 AND amount_idr % 100 = 0),
  koin_amount_cents INTEGER NOT NULL CHECK (koin_amount_cents > 0),
  provider_total_idr INTEGER NOT NULL DEFAULT 0,
  provider_unique_code INTEGER NOT NULL DEFAULT 0,
  provider_fee_idr INTEGER NOT NULL DEFAULT 0,
  provider_net_idr INTEGER NOT NULL DEFAULT 0,
  provider_fee_by TEXT NOT NULL DEFAULT 'merchant' CHECK (provider_fee_by IN ('merchant','customer')),
  provider_status TEXT NOT NULL DEFAULT 'CREATING'
    CHECK (provider_status IN ('CREATING','pending','paid','expired','FAILED')),
  provider_qris_type TEXT NOT NULL DEFAULT '',
  provider_qris_payload TEXT NOT NULL DEFAULT '',
  provider_qris_image TEXT NOT NULL DEFAULT '',
  provider_pay_url TEXT NOT NULL DEFAULT '',
  provider_expires_at TEXT,
  provider_sandbox INTEGER NOT NULL DEFAULT 1 CHECK (provider_sandbox IN (0,1)),
  provider_checked_at TEXT,
  provider_paid_at TEXT,
  credited_at TEXT,
  credit_token TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id,idempotency_key),
  UNIQUE(provider_invoice_id)
);
CREATE INDEX IF NOT EXISTS idx_koin_topups_user_created
  ON koin_topup_invoices(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_topups_status
  ON koin_topup_invoices(provider_status,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_topups_ref
  ON koin_topup_invoices(provider_ref);
