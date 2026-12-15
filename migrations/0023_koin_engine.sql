-- BINER v1.1 Koin closed-loop backend.
-- Additive migration: preserves legacy identities, sessions, wallets and audit data.\n-- Obsolete trading positions are retired separately by migration 0024.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_cents INTEGER NOT NULL DEFAULT 0 CHECK (available_cents >= 0),
  reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK (reserved_cents >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS koin_admin_operations (
  id TEXT PRIMARY KEY,
  operation_type TEXT NOT NULL CHECK (operation_type IN ('PROVISION')),
  target_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin','owner')),
  idempotency_key TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(actor_user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_admin_ops_target_created
  ON koin_admin_operations(target_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('PROVISION','ROUND_RESERVED','ROUND_SETTLED_WIN','ROUND_SETTLED_LOSS')),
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
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created
  ON koin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference
  ON koin_ledger(reference_type, reference_id);

CREATE TABLE IF NOT EXISTS koin_policy_versions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  distribution_mode TEXT,
  batch_size INTEGER,
  is_enabled INTEGER NOT NULL DEFAULT 1 CHECK (is_enabled IN (0,1)),
  effective_at TEXT NOT NULL,
  expires_at TEXT,
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin','owner')),
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (expires_at IS NULL OR expires_at > effective_at),
  CHECK (
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode IN ('PROBABILITY','BATCH_QUOTA')
      AND ((distribution_mode='PROBABILITY' AND batch_size IS NULL) OR (distribution_mode='BATCH_QUOTA' AND batch_size BETWEEN 2 AND 10000)))
    OR
    (scope='PER_USER' AND target_user_id IS NOT NULL AND distribution_mode IS NULL AND batch_size IS NULL)
  ),
  UNIQUE(scope, target_user_id, version),
  UNIQUE(actor_user_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_global_schedule
  ON koin_policy_versions(scope, effective_at DESC, version DESC);
CREATE INDEX IF NOT EXISTS idx_koin_policy_user_schedule
  ON koin_policy_versions(target_user_id, effective_at DESC, version DESC);

CREATE TABLE IF NOT EXISTS koin_policy_control (
  singleton_id INTEGER PRIMARY KEY CHECK (singleton_id = 1),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0,1)),
  reason TEXT NOT NULL DEFAULT '',
  updated_by TEXT REFERENCES users(id) ON DELETE RESTRICT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO koin_policy_control(singleton_id, is_paused, reason) VALUES (1, 0, '');

CREATE TABLE IF NOT EXISTS koin_policy_audit (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL CHECK (event_type IN ('POLICY_CREATED','POLICY_ENABLED','POLICY_DISABLED','GLOBAL_PAUSED','GLOBAL_RESUMED')),
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role IN ('admin','owner')),
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version_before INTEGER,
  version_after INTEGER,
  before_json TEXT NOT NULL DEFAULT '{}',
  after_json TEXT NOT NULL DEFAULT '{}',
  reason TEXT NOT NULL,
  effective_at TEXT,
  request_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(actor_user_id, request_id)
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_created
  ON koin_policy_audit(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_scope
  ON koin_policy_audit(scope, target_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS koin_policy_batches (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL,
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 2 AND 10000),
  quota_wins INTEGER NOT NULL CHECK (quota_wins BETWEEN 0 AND batch_size),
  quota_remainder_numerator INTEGER NOT NULL CHECK (quota_remainder_numerator BETWEEN 0 AND 9999),
  quota_rounding_adjustment INTEGER NOT NULL,
  rounds_allocated INTEGER NOT NULL DEFAULT 0 CHECK (rounds_allocated BETWEEN 0 AND batch_size),
  wins_allocated INTEGER NOT NULL DEFAULT 0 CHECK (wins_allocated BETWEEN 0 AND quota_wins),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CLOSED','PARTIAL')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  closed_at TEXT,
  CHECK ((policy_scope='GLOBAL' AND target_user_id IS NULL AND user_policy_version IS NULL)
    OR (policy_scope='PER_USER' AND target_user_id IS NOT NULL AND user_policy_version IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_policy_batch_one_open_scope
  ON koin_policy_batches(scope_key) WHERE status='OPEN';
CREATE INDEX IF NOT EXISTS idx_koin_policy_batch_scope_created
  ON koin_policy_batches(policy_scope, target_user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS koin_rounds (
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
  payout_factor_bp INTEGER CHECK (payout_factor_bp IS NULL OR payout_factor_bp BETWEEN 89 AND 95),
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

CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_admin_operations_no_update
BEFORE UPDATE ON koin_admin_operations
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ADMIN_OPERATION_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_admin_operations_no_delete
BEFORE DELETE ON koin_admin_operations
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ADMIN_OPERATION_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update
BEFORE UPDATE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete
BEFORE DELETE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_IMMUTABLE');
END;

CREATE TRIGGER IF NOT EXISTS koin_policy_versions_no_update
BEFORE UPDATE ON koin_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_VERSION_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_versions_no_delete
BEFORE DELETE ON koin_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_VERSION_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_batches_no_delete
BEFORE DELETE ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_BATCH_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_accounts_no_delete
BEFORE DELETE ON koin_accounts
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ACCOUNT_DELETE_FORBIDDEN');
END;