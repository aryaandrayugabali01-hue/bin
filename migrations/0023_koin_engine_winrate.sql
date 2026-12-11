PRAGMA foreign_keys = ON;

-- Koin is an internal, non-cash game point. Amounts are stored as integer 0.01 Koin units.
CREATE TABLE IF NOT EXISTS coin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  available_minor INTEGER NOT NULL DEFAULT 0 CHECK (available_minor >= 0),
  reserved_minor INTEGER NOT NULL DEFAULT 0 CHECK (reserved_minor >= 0),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS coin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  event_type TEXT NOT NULL CHECK (event_type IN ('PROVISION','ROUND_RESERVE','ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT','ADMIN_ADJUSTMENT','RECOVERY_ADJUSTMENT')),
  available_delta_minor INTEGER NOT NULL DEFAULT 0,
  reserved_delta_minor INTEGER NOT NULL DEFAULT 0,
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id),
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_user_created ON coin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_coin_ledger_reference ON coin_ledger(reference_type, reference_id);

CREATE TABLE IF NOT EXISTS winrate_policy_versions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  version INTEGER NOT NULL CHECK (version > 0),
  target_basis_points INTEGER NOT NULL CHECK (target_basis_points BETWEEN 0 AND 10000),
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER NOT NULL DEFAULT 0 CHECK (batch_size BETWEEN 0 AND 10000),
  effective_at TEXT NOT NULL,
  expires_at TEXT,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','INACTIVE')),
  paused INTEGER NOT NULL DEFAULT 0 CHECK (paused IN (0,1)),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL,
  request_key TEXT NOT NULL UNIQUE,
  request_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  CHECK ((distribution_mode='PROBABILITY' AND batch_size=0) OR (distribution_mode='BATCH_QUOTA' AND batch_size BETWEEN 1 AND 10000)),
  UNIQUE(scope, target_user_id, version)
);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_effective ON winrate_policy_versions(scope, target_user_id, effective_at DESC, version DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_global_version_unique ON winrate_policy_versions(version) WHERE scope='GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_per_user_version_unique ON winrate_policy_versions(target_user_id,version) WHERE scope='PER_USER';
CREATE TRIGGER IF NOT EXISTS winrate_policy_versions_no_update
BEFORE UPDATE ON winrate_policy_versions BEGIN SELECT RAISE(ABORT, 'winrate policy versions are immutable'); END;
CREATE TRIGGER IF NOT EXISTS winrate_policy_versions_no_delete
BEFORE DELETE ON winrate_policy_versions BEGIN SELECT RAISE(ABORT, 'winrate policy versions are immutable'); END;

CREATE TABLE IF NOT EXISTS winrate_policy_audit (
  id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES winrate_policy_versions(id),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  scope TEXT NOT NULL,
  target_user_id TEXT,
  version INTEGER NOT NULL,
  before_json TEXT NOT NULL DEFAULT '{}',
  after_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_audit_created ON winrate_policy_audit(created_at DESC);

CREATE TABLE IF NOT EXISTS koin_batches (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL,
  policy_version_key TEXT NOT NULL,
  batch_number INTEGER NOT NULL CHECK (batch_number > 0),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 1 AND 10000),
  wins_quota INTEGER NOT NULL CHECK (wins_quota BETWEEN 0 AND batch_size),
  losses_quota INTEGER NOT NULL CHECK (losses_quota BETWEEN 0 AND batch_size),
  wins_used INTEGER NOT NULL DEFAULT 0 CHECK (wins_used >= 0),
  losses_used INTEGER NOT NULL DEFAULT 0 CHECK (losses_used >= 0),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','FULL')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(scope_key, policy_version_key, batch_number),
  CHECK (wins_quota + losses_quota = batch_size),
  CHECK (wins_used <= wins_quota AND losses_used <= losses_quota)
);
CREATE INDEX IF NOT EXISTS idx_koin_batches_open ON koin_batches(scope_key, policy_version_key, status, batch_number DESC);

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_minor INTEGER NOT NULL CHECK (stake_minor > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','SETTLED','RECONCILIATION_REQUIRED')),
  started_at TEXT NOT NULL,
  settle_at TEXT NOT NULL,
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_basis_points INTEGER NOT NULL CHECK (effective_basis_points BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL,
  policy_effective_at TEXT NOT NULL,
  global_policy_version INTEGER NOT NULL,
  per_user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_batches(id),
  outcome TEXT CHECK (outcome IN ('MENANG','KALAH')),
  payout_factor_basis_points INTEGER CHECK (payout_factor_basis_points BETWEEN 8900 AND 9500),
  win_minor INTEGER NOT NULL DEFAULT 0 CHECK (win_minor >= 0),
  total_payout_minor INTEGER NOT NULL DEFAULT 0 CHECK (total_payout_minor >= 0),
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  settlement_attempts INTEGER NOT NULL DEFAULT 0,
  last_settlement_error TEXT,
  settled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key),
  CHECK ((distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL) OR (distribution_mode='PROBABILITY' AND batch_id IS NULL)),
  CHECK ((outcome='MENANG' AND payout_factor_basis_points IS NOT NULL AND total_payout_minor=stake_minor+win_minor) OR
         (outcome='KALAH' AND payout_factor_basis_points IS NULL AND win_minor=0 AND total_payout_minor=0) OR outcome IS NULL)
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_status ON koin_rounds(user_id, status, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due ON koin_rounds(status, settle_at);
CREATE TRIGGER IF NOT EXISTS koin_rounds_snapshot_no_update
BEFORE UPDATE OF user_id,symbol,direction,stake_minor,duration_seconds,started_at,settle_at,policy_scope,effective_basis_points,policy_version,policy_effective_at,global_policy_version,per_user_policy_version,distribution_mode,batch_id,outcome,payout_factor_basis_points,win_minor,total_payout_minor,idempotency_key,request_hash
ON koin_rounds BEGIN SELECT RAISE(ABORT, 'koin round snapshots are immutable'); END;
CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds BEGIN SELECT RAISE(ABORT, 'koin rounds are immutable'); END;

CREATE TABLE IF NOT EXISTS coin_idempotency (
  user_id TEXT NOT NULL REFERENCES users(id),
  operation TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PROCESSING','COMPLETED')),
  response_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  PRIMARY KEY(user_id, operation, idempotency_key)
);

CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update
BEFORE UPDATE ON coin_ledger BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete
BEFORE DELETE ON coin_ledger BEGIN SELECT RAISE(ABORT, 'coin ledger rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS winrate_policy_audit_no_update
BEFORE UPDATE ON winrate_policy_audit BEGIN SELECT RAISE(ABORT, 'winrate policy audit rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS winrate_policy_audit_no_delete
BEFORE DELETE ON winrate_policy_audit BEGIN SELECT RAISE(ABORT, 'winrate policy audit rows are immutable'); END;

INSERT OR IGNORE INTO coin_accounts(user_id, available_minor, reserved_minor)
SELECT id, 0, 0 FROM users WHERE role='user';

CREATE TRIGGER IF NOT EXISTS users_create_coin_account
AFTER INSERT ON users
WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO coin_accounts(user_id, available_minor, reserved_minor) VALUES(NEW.id,0,0);
END;
