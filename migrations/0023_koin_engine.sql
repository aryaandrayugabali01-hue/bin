-- BINER v1.1 Koin closed-loop engine and Admin Winrate Control.
-- Existing legacy wallet/payment tables are retained for historical compatibility;
-- new Koin balances are isolated and initialized at zero.

CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  available_cents INTEGER NOT NULL DEFAULT 0 CHECK (available_cents >= 0),
  reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK (reserved_cents >= 0),
  version INTEGER NOT NULL DEFAULT 0 CHECK (version >= 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (available_cents + reserved_cents <= 9007199254740991)
);

CREATE TABLE IF NOT EXISTS koin_policies (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate INTEGER NOT NULL CHECK (target_winrate BETWEEN 0 AND 100),
  distribution_mode TEXT CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER CHECK (batch_size BETWEEN 1 AND 10000),
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode IS NOT NULL AND
      ((distribution_mode='PROBABILITY' AND batch_size IS NULL) OR
       (distribution_mode='BATCH_QUOTA' AND batch_size IS NOT NULL)))
    OR
    (scope='PER_USER' AND target_user_id IS NOT NULL AND distribution_mode IS NULL AND batch_size IS NULL)
  ),
  CHECK (ends_at IS NULL OR ends_at > starts_at),
  UNIQUE(scope, target_user_id, version)
);
CREATE INDEX IF NOT EXISTS idx_koin_policies_effective
  ON koin_policies(scope, target_user_id, starts_at DESC, version DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_policy_global_version
  ON koin_policies(version) WHERE scope='GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_policy_user_version
  ON koin_policies(target_user_id,version) WHERE scope='PER_USER';

CREATE TRIGGER IF NOT EXISTS koin_policies_no_update
BEFORE UPDATE ON koin_policies
BEGIN
  SELECT RAISE(ABORT, 'Koin policies are immutable; append a new version');
END;
CREATE TRIGGER IF NOT EXISTS koin_policies_no_delete
BEFORE DELETE ON koin_policies
BEGIN
  SELECT RAISE(ABORT, 'Koin policies are immutable');
END;

CREATE TABLE IF NOT EXISTS koin_policy_audit (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  actor_role TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  policy_id TEXT NOT NULL REFERENCES koin_policies(id),
  policy_version INTEGER NOT NULL,
  reason TEXT NOT NULL,
  before_json TEXT NOT NULL,
  after_json TEXT NOT NULL,
  request_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_created
  ON koin_policy_audit(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_target
  ON koin_policy_audit(target_user_id, created_at DESC);
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update
BEFORE UPDATE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'Koin policy audit is append-only');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete
BEFORE DELETE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'Koin policy audit is append-only');
END;

CREATE TABLE IF NOT EXISTS koin_batches (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL,
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  target_winrate INTEGER NOT NULL CHECK (target_winrate BETWEEN 0 AND 100),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 1 AND 10000),
  win_quota INTEGER NOT NULL CHECK (win_quota BETWEEN 0 AND batch_size),
  rounding_remainder INTEGER NOT NULL DEFAULT 0 CHECK (rounding_remainder BETWEEN 0 AND 99),
  assigned_count INTEGER NOT NULL DEFAULT 0 CHECK (assigned_count BETWEEN 0 AND batch_size),
  wins_assigned INTEGER NOT NULL DEFAULT 0 CHECK (wins_assigned BETWEEN 0 AND win_quota),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','COMPLETE')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_batches_one_open_scope
  ON koin_batches(scope_key, policy_version, global_policy_version) WHERE status='OPEN';
CREATE INDEX IF NOT EXISTS idx_koin_batches_scope_created
  ON koin_batches(scope_key, created_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_batches_snapshot_immutable
BEFORE UPDATE OF scope_key, policy_version, global_policy_version, target_winrate, batch_size, win_quota, rounding_remainder, created_at ON koin_batches
BEGIN
  SELECT RAISE(ABORT, 'Koin batch snapshot is immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_batches_no_delete
BEFORE DELETE ON koin_batches
BEGIN
  SELECT RAISE(ABORT, 'Koin batches cannot be deleted');
END;

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  symbol TEXT NOT NULL CHECK (symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_cents INTEGER NOT NULL CHECK (stake_cents > 0 AND stake_cents <= 90071992547409),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SETTLED')),
  assigned_outcome TEXT NOT NULL CHECK (assigned_outcome IN ('MENANG','KALAH')),
  outcome TEXT CHECK (outcome IN ('MENANG','KALAH')),
  payout_factor_percent INTEGER CHECK (payout_factor_percent BETWEEN 89 AND 95),
  payout_cents INTEGER NOT NULL DEFAULT 0 CHECK (payout_cents BETWEEN 0 AND 9007199254740991),
  total_return_cents INTEGER NOT NULL DEFAULT 0 CHECK (total_return_cents BETWEEN 0 AND 9007199254740991),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate INTEGER NOT NULL CHECK (effective_winrate BETWEEN 0 AND 100),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_batches(id),
  effective_at TEXT NOT NULL,
  create_idempotency_key TEXT NOT NULL,
  started_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  settled_at TEXT,
  settlement_idempotency_key TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK (
    (status='ACTIVE' AND outcome IS NULL AND settled_at IS NULL) OR
    (status='SETTLED' AND outcome IS NOT NULL AND settled_at IS NOT NULL)
  ),
  CHECK (
    (assigned_outcome='MENANG' AND payout_factor_percent BETWEEN 89 AND 95) OR
    (assigned_outcome='KALAH' AND payout_factor_percent IS NULL)
  ),
  UNIQUE(user_id, create_idempotency_key),
  UNIQUE(settlement_idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_active
  ON koin_rounds(user_id, status, ends_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_history
  ON koin_rounds(user_id, settled_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_policy
  ON koin_rounds(policy_scope, policy_version, created_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin rounds cannot be deleted');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_snapshot_immutable
BEFORE UPDATE OF user_id, symbol, direction, stake_cents, duration_seconds, assigned_outcome, payout_factor_percent, policy_scope, effective_winrate, policy_version, global_policy_version, user_policy_version, distribution_mode, batch_id, effective_at, create_idempotency_key, started_at, ends_at ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round snapshot is immutable');
END;
CREATE TRIGGER IF NOT EXISTS koin_rounds_no_update_after_settlement
BEFORE UPDATE ON koin_rounds
WHEN OLD.status='SETTLED'
BEGIN
  SELECT RAISE(ABORT, 'Settled Koin rounds are immutable');
END;

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  actor_user_id TEXT REFERENCES users(id),
  event_type TEXT NOT NULL CHECK (event_type IN (
    'ADMIN_ALLOCATION','ROUND_RESERVATION','ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT'
  )),
  available_delta_cents INTEGER NOT NULL DEFAULT 0,
  reserved_delta_cents INTEGER NOT NULL DEFAULT 0,
  available_after_cents INTEGER NOT NULL CHECK (available_after_cents >= 0),
  reserved_after_cents INTEGER NOT NULL CHECK (reserved_after_cents >= 0),
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key),
  CHECK (available_after_cents + reserved_after_cents <= 9007199254740991)
);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created
  ON koin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference
  ON koin_ledger(reference_type, reference_id);
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger rows are immutable');
END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'Koin ledger rows are immutable');
END;

-- Existing users receive an empty Koin account. No fixture or legacy wallet
-- balance is copied or converted into Koin.
INSERT OR IGNORE INTO koin_accounts(user_id, available_cents, reserved_cents)
SELECT id, 0, 0 FROM users WHERE role='user' AND status='ACTIVE';
