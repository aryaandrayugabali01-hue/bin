-- BINER Member Top Up via Dipay. Credits only the Koin account and immutable Koin ledger.
-- Explicit BOS instruction dated 2026-12-22 enables paid Koin Top Up, superseding the prior disabled placeholder.
PRAGMA foreign_keys = ON;

DROP TRIGGER IF EXISTS koin_ledger_no_update;
DROP TRIGGER IF EXISTS koin_ledger_no_delete;
DROP TRIGGER IF EXISTS koin_admin_operation_apply;
DROP TRIGGER IF EXISTS koin_round_reserve_stake;
DROP TRIGGER IF EXISTS koin_round_apply_settlement;
DROP INDEX IF EXISTS idx_koin_ledger_user_created;
DROP INDEX IF EXISTS idx_koin_ledger_reference;

ALTER TABLE koin_ledger RENAME TO koin_ledger_before_topup;

CREATE TABLE koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('PROVISION','TOPUP_CREDIT','ROUND_RESERVED','ROUND_SETTLED_WIN','ROUND_SETTLED_LOSS')),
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
  UNIQUE(user_id,idempotency_key)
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

CREATE INDEX idx_koin_ledger_user_created ON koin_ledger(user_id,created_at DESC);
CREATE INDEX idx_koin_ledger_reference ON koin_ledger(reference_type,reference_id);


-- Rebind existing write triggers to the replacement ledger table.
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

CREATE TRIGGER koin_ledger_no_update
BEFORE UPDATE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;
CREATE TRIGGER koin_ledger_no_delete
BEFORE DELETE ON koin_ledger
BEGIN SELECT RAISE(ABORT,'KOIN_LEDGER_IMMUTABLE'); END;

CREATE TABLE koin_topup_orders (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  koin_amount_cents INTEGER NOT NULL CHECK(koin_amount_cents >= 2000000),
  amount_idr_units INTEGER NOT NULL CHECK(amount_idr_units >= 2000000),
  provider_name TEXT NOT NULL CHECK(provider_name='DIPAY'),
  provider_invoice_id TEXT,
  provider_ref TEXT NOT NULL UNIQUE,
  provider_status TEXT NOT NULL CHECK(provider_status IN ('creating','pending','paid','expired','failed')),
  provider_total_units INTEGER NOT NULL DEFAULT 0 CHECK(provider_total_units >= 0),
  provider_unique_code INTEGER NOT NULL DEFAULT 0 CHECK(provider_unique_code >= 0),
  provider_fee_units INTEGER NOT NULL DEFAULT 0 CHECK(provider_fee_units >= 0),
  provider_net_units INTEGER NOT NULL DEFAULT 0 CHECK(provider_net_units >= 0),
  provider_fee_by TEXT NOT NULL DEFAULT 'customer' CHECK(provider_fee_by IN ('customer','merchant')),
  provider_qris_type TEXT NOT NULL DEFAULT 'qris',
  provider_qris_payload TEXT NOT NULL DEFAULT '',
  provider_qris_image TEXT NOT NULL DEFAULT '',
  provider_pay_url TEXT NOT NULL DEFAULT '',
  provider_expires_at TEXT,
  provider_paid_at TEXT,
  provider_checked_at TEXT,
  provider_sandbox INTEGER NOT NULL DEFAULT 1 CHECK(provider_sandbox IN (0,1)),
  provider_credit_token TEXT,
  provider_credited_at TEXT,
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id,idempotency_key),
  CHECK(provider_invoice_id IS NOT NULL OR provider_status IN ('creating','failed'))
);

CREATE UNIQUE INDEX idx_koin_topups_provider_invoice
  ON koin_topup_orders(provider_invoice_id) WHERE provider_invoice_id IS NOT NULL;
CREATE INDEX idx_koin_topups_user_created
  ON koin_topup_orders(user_id,created_at DESC);
CREATE INDEX idx_koin_topups_status_created
  ON koin_topup_orders(provider_status,created_at DESC);
