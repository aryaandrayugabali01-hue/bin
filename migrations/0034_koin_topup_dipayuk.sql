-- BINER Koin Top Up amendment: 1 Koin = Rp100; credit only after verified Dipayuk.com payment.
PRAGMA foreign_keys = ON;

-- Extend the append-only Koin ledger with the dedicated top-up credit event.
DROP TRIGGER IF EXISTS koin_ledger_no_update;
DROP TRIGGER IF EXISTS koin_ledger_no_delete;
-- These ledger-writing triggers live on other tables. Drop them before renaming
-- koin_ledger; SQLite otherwise rewrites their references to the temporary table.
DROP TRIGGER IF EXISTS koin_admin_operation_apply;
DROP TRIGGER IF EXISTS koin_round_reserve_stake;
DROP TRIGGER IF EXISTS koin_round_apply_settlement;
DROP INDEX IF EXISTS idx_koin_ledger_user_created;
DROP INDEX IF EXISTS idx_koin_ledger_reference;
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
  balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
  actor_user_id,idempotency_key,note,created_at
FROM koin_ledger_before_topup;
DROP TABLE koin_ledger_before_topup;
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created ON koin_ledger(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference ON koin_ledger(reference_type,reference_id);
CREATE TRIGGER koin_ledger_no_update BEFORE UPDATE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;
CREATE TRIGGER koin_ledger_no_delete BEFORE DELETE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;

-- Restore the existing Koin ledger writers against the new ledger schema.
CREATE TRIGGER koin_admin_operation_apply
AFTER INSERT ON koin_admin_operations
BEGIN
  INSERT INTO koin_accounts(user_id, available_cents, reserved_cents, created_at, updated_at)
  VALUES (NEW.target_user_id, NEW.amount_cents, 0, NEW.created_at, NEW.created_at)
  ON CONFLICT(user_id) DO UPDATE SET
    available_cents=koin_accounts.available_cents + NEW.amount_cents,
    updated_at=NEW.created_at;
  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,
    reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
  ) SELECT
    lower(hex(randomblob(16))), NEW.target_user_id, 'PROVISION', NEW.amount_cents, 0,
    a.available_cents, a.reserved_cents, 'ADMIN_OPERATION', NEW.id,
    NEW.actor_user_id, 'provision:' || NEW.id, NEW.reason, NEW.created_at
  FROM koin_accounts a WHERE a.user_id=NEW.target_user_id;
END;

CREATE TRIGGER koin_round_reserve_stake
AFTER INSERT ON koin_rounds
BEGIN
  UPDATE koin_accounts
  SET available_cents=available_cents - NEW.stake_cents,
      reserved_cents=reserved_cents + NEW.stake_cents,
      updated_at=NEW.created_at
  WHERE user_id=NEW.user_id;
  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,
    reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
  ) SELECT
    lower(hex(randomblob(16))), NEW.user_id, 'ROUND_RESERVED', -NEW.stake_cents, NEW.stake_cents,
    a.available_cents, a.reserved_cents, 'ROUND', NEW.id, NEW.user_id,
    'round:' || NEW.id || ':reserve', 'Modal ronde dipindahkan ke saldo terkunci.', NEW.created_at
  FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;

CREATE TRIGGER koin_round_apply_settlement
AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED'
BEGIN
  UPDATE koin_accounts
  SET reserved_cents=reserved_cents - NEW.stake_cents,
      available_cents=available_cents + CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,
      updated_at=NEW.settled_at
  WHERE user_id=NEW.user_id;
  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,
    reference_type,reference_id,actor_user_id,idempotency_key,note,created_at
  ) SELECT
    lower(hex(randomblob(16))), NEW.user_id,
    CASE WHEN NEW.outcome='MENANG' THEN 'ROUND_SETTLED_WIN' ELSE 'ROUND_SETTLED_LOSS' END,
    CASE WHEN NEW.outcome='MENANG' THEN NEW.total_payout_cents ELSE 0 END,
    -NEW.stake_cents, a.available_cents, a.reserved_cents,
    'ROUND', NEW.id, NULL, 'round:' || NEW.id || ':settlement',
    CASE WHEN NEW.outcome='MENANG' THEN 'Settlement MENANG; modal dan hadiah dikreditkan satu kali.' ELSE 'Settlement KALAH; seluruh modal ronde dikonsumsi.' END,
    NEW.settled_at
  FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;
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

-- Credit and append the ledger in the same SQLite statement transaction as invoice settlement.
CREATE TRIGGER koin_topup_invoice_credit
AFTER UPDATE OF status ON koin_topup_invoices
WHEN OLD.status='PENDING' AND NEW.status='PAID' AND NEW.provider_sandbox=0
BEGIN
  INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at)
  VALUES(NEW.user_id,NEW.koin_cents,0,NEW.credited_at,NEW.credited_at)
  ON CONFLICT(user_id) DO UPDATE SET
    available_cents=koin_accounts.available_cents+NEW.koin_cents,
    updated_at=NEW.credited_at;

  INSERT INTO koin_ledger(
    id,user_id,event_type,delta_available_cents,delta_reserved_cents,
    balance_available_after_cents,balance_reserved_after_cents,reference_type,reference_id,
    actor_user_id,idempotency_key,note,created_at
  )
  SELECT lower(hex(randomblob(16))),NEW.user_id,'TOPUP_CREDIT',NEW.koin_cents,0,
    a.available_cents,a.reserved_cents,'TOPUP',NEW.id,NULL,
    'topup:' || NEW.provider_invoice_id,'Top Up QRIS Dipayuk.com terverifikasi',
    NEW.credited_at
  FROM koin_accounts a WHERE a.user_id=NEW.user_id;
END;

CREATE TRIGGER koin_topup_invoice_identity_immutable
BEFORE UPDATE ON koin_topup_invoices
WHEN NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id
  OR NEW.idempotency_key IS NOT OLD.idempotency_key
  OR NEW.provider_invoice_id IS NOT OLD.provider_invoice_id
  OR NEW.provider_ref IS NOT OLD.provider_ref
  OR NEW.amount_idr IS NOT OLD.amount_idr OR NEW.koin_cents IS NOT OLD.koin_cents
  OR NEW.provider_total_idr IS NOT OLD.provider_total_idr
  OR NEW.provider_unique_code IS NOT OLD.provider_unique_code
  OR NEW.provider_fee_idr IS NOT OLD.provider_fee_idr
  OR NEW.provider_net_idr IS NOT OLD.provider_net_idr
  OR NEW.provider_fee_by IS NOT OLD.provider_fee_by
  OR NEW.provider_qris_type IS NOT OLD.provider_qris_type
  OR NEW.provider_qris_payload IS NOT OLD.provider_qris_payload
  OR NEW.provider_qris_image IS NOT OLD.provider_qris_image
  OR NEW.provider_pay_url IS NOT OLD.provider_pay_url
  OR NEW.provider_expires_at IS NOT OLD.provider_expires_at
  OR NEW.provider_sandbox IS NOT OLD.provider_sandbox
BEGIN
  SELECT RAISE(ABORT,'KOIN_TOPUP_INVOICE_IDENTITY_IMMUTABLE');
END;
CREATE TRIGGER koin_topup_invoice_no_delete
BEFORE DELETE ON koin_topup_invoices
BEGIN
  SELECT RAISE(ABORT,'KOIN_TOPUP_INVOICE_DELETE_FORBIDDEN');
END;
