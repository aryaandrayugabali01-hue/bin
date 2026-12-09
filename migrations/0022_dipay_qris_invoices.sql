-- Dipay QRIS invoice tracking. Wallet credit is driven only by a verified live payment.
ALTER TABLE deposit_requests ADD COLUMN provider_name TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_invoice_id TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_ref TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_status TEXT NOT NULL DEFAULT 'none';
ALTER TABLE deposit_requests ADD COLUMN provider_total_units INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deposit_requests ADD COLUMN provider_unique_code INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deposit_requests ADD COLUMN provider_fee_units INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deposit_requests ADD COLUMN provider_net_units INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deposit_requests ADD COLUMN provider_fee_by TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_qris_type TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_qris_payload TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_qris_image TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_pay_url TEXT NOT NULL DEFAULT '';
ALTER TABLE deposit_requests ADD COLUMN provider_expires_at TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_paid_at TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_checked_at TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_sandbox INTEGER NOT NULL DEFAULT 0;
ALTER TABLE deposit_requests ADD COLUMN provider_credit_token TEXT;
ALTER TABLE deposit_requests ADD COLUMN provider_credited_at TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_deposits_provider_invoice
  ON deposit_requests(provider_invoice_id) WHERE provider_invoice_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_deposits_provider_ref
  ON deposit_requests(provider_ref) WHERE provider_ref IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_deposits_provider_status
  ON deposit_requests(provider_name, provider_status, created_at DESC);
