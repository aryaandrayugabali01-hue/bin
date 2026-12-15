-- Align settlement multiplier range with the approved BINER rule: 0.85–0.95.
-- Existing rounds, snapshots and immutable ledger rows are copied without changing values.
DROP TRIGGER IF EXISTS koin_round_validate_reservation;
DROP TRIGGER IF EXISTS koin_round_reserve_stake;
DROP TRIGGER IF EXISTS koin_round_validate_settlement;
DROP TRIGGER IF EXISTS koin_round_apply_settlement;
DROP INDEX IF EXISTS idx_koin_rounds_user_status_created;
DROP INDEX IF EXISTS idx_koin_rounds_due;
DROP INDEX IF EXISTS idx_koin_rounds_user_outcome_created;
DROP INDEX IF EXISTS idx_koin_rounds_batch_position;

CREATE TABLE koin_rounds_new (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  symbol TEXT NOT NULL CHECK (symbol IN ('XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc')),
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_cents INTEGER NOT NULL CHECK (stake_cents > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds IN (15,30,45,60,300)),
  status TEXT NOT NULL DEFAULT 'RUNNING' CHECK (status IN ('RUNNING','SETTLED')),
  planned_outcome TEXT NOT NULL CHECK (planned_outcome IN ('MENANG','KALAH')),
  outcome TEXT CHECK (outcome IS NULL OR outcome IN ('MENANG','KALAH')),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bp INTEGER NOT NULL CHECK (effective_winrate_bp BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_policy_batches(id) ON DELETE RESTRICT,
  batch_position INTEGER,
  policy_effective_at TEXT NOT NULL,
  policy_resolved_at TEXT NOT NULL,
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  policy_snapshot_json TEXT NOT NULL CHECK (json_valid(policy_snapshot_json)),
  payout_factor_bp INTEGER CHECK (payout_factor_bp IS NULL OR payout_factor_bp BETWEEN 85 AND 95),
  win_amount_cents INTEGER NOT NULL DEFAULT 0 CHECK (win_amount_cents >= 0),
  total_payout_cents INTEGER NOT NULL DEFAULT 0 CHECK (total_payout_cents >= 0),
  idempotency_key TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  settled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key),
  CHECK (ends_at > starts_at),
  CHECK ((policy_scope='GLOBAL' AND target_user_id IS NULL AND user_policy_version IS NULL AND policy_version=global_policy_version)
    OR (policy_scope='PER_USER' AND target_user_id=user_id AND user_policy_version IS NOT NULL AND policy_version=user_policy_version)),
  CHECK ((distribution_mode='PROBABILITY' AND batch_id IS NULL AND batch_position IS NULL)
    OR (distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL AND batch_position BETWEEN 1 AND 10000))
);
INSERT INTO koin_rounds_new SELECT * FROM koin_rounds;
DROP TABLE koin_rounds;
ALTER TABLE koin_rounds_new RENAME TO koin_rounds;

CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_status_created
  ON koin_rounds(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due
  ON koin_rounds(status, ends_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_outcome_created
  ON koin_rounds(user_id, outcome, settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_batch_position
  ON koin_rounds(batch_id, batch_position);

-- Provisioning is an audited append-only operation; its trigger creates the balance and ledger entry atomically.
CREATE TRIGGER IF NOT EXISTS koin_admin_operation_validate_user
BEFORE INSERT ON koin_admin_operations
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM users WHERE id=NEW.target_user_id AND role='user' AND status='ACTIVE'
  ) THEN RAISE(ABORT, 'KOIN_TARGET_USER_INVALID') END;
END;
CREATE TRIGGER IF NOT EXISTS koin_admin_operation_apply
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
CREATE TRIGGER IF NOT EXISTS koin_round_validate_reservation
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.status <> 'RUNNING' OR NEW.outcome IS NOT NULL OR NEW.settled_at IS NOT NULL
    THEN RAISE(ABORT, 'KOIN_ROUND_INVALID_INITIAL_STATE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=NEW.user_id AND available_cents >= NEW.stake_cents
  ) THEN RAISE(ABORT, 'INSUFFICIENT_KOIN') END;
END;
CREATE TRIGGER IF NOT EXISTS koin_round_reserve_stake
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

CREATE TRIGGER IF NOT EXISTS koin_round_validate_settlement
BEFORE UPDATE ON koin_rounds
BEGIN
  SELECT CASE WHEN OLD.status <> 'RUNNING' OR NEW.status <> 'SETTLED'
    THEN RAISE(ABORT, 'KOIN_ROUND_STATE_IMMUTABLE') END;
  SELECT CASE WHEN
    NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id OR NEW.symbol IS NOT OLD.symbol
    OR NEW.direction IS NOT OLD.direction OR NEW.stake_cents IS NOT OLD.stake_cents
    OR NEW.duration_seconds IS NOT OLD.duration_seconds OR NEW.planned_outcome IS NOT OLD.planned_outcome
    OR NEW.policy_scope IS NOT OLD.policy_scope OR NEW.effective_winrate_bp IS NOT OLD.effective_winrate_bp
    OR NEW.policy_version IS NOT OLD.policy_version OR NEW.global_policy_version IS NOT OLD.global_policy_version
    OR NEW.user_policy_version IS NOT OLD.user_policy_version OR NEW.distribution_mode IS NOT OLD.distribution_mode
    OR NEW.batch_id IS NOT OLD.batch_id OR NEW.batch_position IS NOT OLD.batch_position
    OR NEW.policy_effective_at IS NOT OLD.policy_effective_at OR NEW.policy_resolved_at IS NOT OLD.policy_resolved_at
    OR NEW.target_user_id IS NOT OLD.target_user_id OR NEW.policy_snapshot_json IS NOT OLD.policy_snapshot_json
    OR NEW.idempotency_key IS NOT OLD.idempotency_key OR NEW.starts_at IS NOT OLD.starts_at
    OR NEW.ends_at IS NOT OLD.ends_at OR NEW.created_at IS NOT OLD.created_at
    THEN RAISE(ABORT, 'KOIN_ROUND_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NEW.outcome IS NULL OR NEW.outcome <> OLD.planned_outcome
    THEN RAISE(ABORT, 'KOIN_ROUND_OUTCOME_MISMATCH') END;
  SELECT CASE WHEN NEW.settled_at IS NULL OR NEW.settled_at < OLD.ends_at
    THEN RAISE(ABORT, 'KOIN_ROUND_NOT_DUE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=OLD.user_id AND reserved_cents >= OLD.stake_cents
  ) THEN RAISE(ABORT, 'KOIN_RESERVED_BALANCE_MISMATCH') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bp IS NOT NULL OR NEW.win_amount_cents <> 0 OR NEW.total_payout_cents <> 0
  ) THEN RAISE(ABORT, 'KOIN_LOSS_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bp IS NULL OR
    NEW.win_amount_cents <> CAST((OLD.stake_cents * NEW.payout_factor_bp + 99) / 100 AS INTEGER) OR
    NEW.total_payout_cents <> OLD.stake_cents + NEW.win_amount_cents
  ) THEN RAISE(ABORT, 'KOIN_WIN_PAYOUT_INVALID') END;
END;
CREATE TRIGGER IF NOT EXISTS koin_round_apply_settlement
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

INSERT INTO d1_migrations(name) VALUES('0025_koin_payout_multiplier_range.sql');
