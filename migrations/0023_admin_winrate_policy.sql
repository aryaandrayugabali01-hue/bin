-- BINER v1.1: versioned Admin Winrate policy and immutable round snapshots.
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS admin_winrate_policies (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate_bps INTEGER NOT NULL CHECK (target_winrate_bps BETWEEN 0 AND 10000),
  distribution_mode TEXT,
  batch_size INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0,1)),
  effective_at TEXT NOT NULL,
  effective_until TEXT,
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_role TEXT NOT NULL CHECK (created_role = 'admin'),
  request_id TEXT NOT NULL UNIQUE,
  request_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  CHECK (effective_until IS NULL OR effective_until > effective_at),
  CHECK (
    (scope = 'GLOBAL' AND target_user_id IS NULL
      AND distribution_mode IN ('PROBABILITY','BATCH_QUOTA')
      AND ((distribution_mode = 'PROBABILITY' AND batch_size IS NULL)
        OR (distribution_mode = 'BATCH_QUOTA' AND batch_size BETWEEN 2 AND 100000)))
    OR
    (scope = 'PER_USER' AND target_user_id IS NOT NULL
      AND distribution_mode IS NULL AND batch_size IS NULL
      AND is_paused = 0 AND effective_until IS NULL)
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_winrate_policy_scope_target_version
  ON admin_winrate_policies(scope, COALESCE(target_user_id,''), version);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_effective
  ON admin_winrate_policies(scope, target_user_id, effective_at DESC, version DESC);

CREATE TABLE IF NOT EXISTS admin_winrate_policy_audit (
  id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES admin_winrate_policies(id) ON DELETE RESTRICT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role = 'admin'),
  action TEXT NOT NULL CHECK (action IN ('POLICY_CREATED','POLICY_UPDATED','POLICY_ACTIVATED','POLICY_DEACTIVATED','POLICY_PAUSED','POLICY_RESUMED','POLICY_SCHEDULED')),
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  previous_version INTEGER,
  new_version INTEGER NOT NULL,
  before_json TEXT,
  after_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  effective_at TEXT NOT NULL,
  request_id TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_audit_created
  ON admin_winrate_policy_audit(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_winrate_policy_audit_target
  ON admin_winrate_policy_audit(target_user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS admin_winrate_policies_no_update
BEFORE UPDATE ON admin_winrate_policies
BEGIN SELECT RAISE(ABORT, 'winrate policy versions are immutable; create a new version'); END;
CREATE TRIGGER IF NOT EXISTS admin_winrate_policies_no_delete
BEFORE DELETE ON admin_winrate_policies
BEGIN SELECT RAISE(ABORT, 'winrate policy versions cannot be deleted'); END;
CREATE TRIGGER IF NOT EXISTS admin_winrate_policy_audit_no_update
BEFORE UPDATE ON admin_winrate_policy_audit
BEGIN SELECT RAISE(ABORT, 'winrate policy audit entries are immutable'); END;
CREATE TRIGGER IF NOT EXISTS admin_winrate_policy_audit_no_delete
BEFORE DELETE ON admin_winrate_policy_audit
BEGIN SELECT RAISE(ABORT, 'winrate policy audit entries cannot be deleted'); END;

CREATE TABLE IF NOT EXISTS koin_round_policy_snapshots (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bps INTEGER NOT NULL CHECK (effective_winrate_bps BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL CHECK (policy_version > 0),
  global_policy_version INTEGER NOT NULL CHECK (global_policy_version > 0),
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER,
  batch_id TEXT,
  policy_effective_at TEXT NOT NULL,
  effective_at TEXT NOT NULL,
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  global_policy_id TEXT NOT NULL REFERENCES admin_winrate_policies(id) ON DELETE RESTRICT,
  user_policy_id TEXT REFERENCES admin_winrate_policies(id) ON DELETE RESTRICT,
  policy_snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  CHECK ((distribution_mode = 'PROBABILITY' AND batch_size IS NULL AND batch_id IS NULL)
      OR (distribution_mode = 'BATCH_QUOTA' AND batch_size BETWEEN 2 AND 100000 AND batch_id IS NOT NULL)),
  CHECK ((policy_scope = 'GLOBAL' AND target_user_id IS NULL AND user_policy_id IS NULL AND user_policy_version IS NULL)
      OR (policy_scope = 'PER_USER' AND target_user_id = user_id AND user_policy_id IS NOT NULL AND user_policy_version IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_koin_round_policy_user_created
  ON koin_round_policy_snapshots(user_id, created_at DESC);
CREATE TRIGGER IF NOT EXISTS koin_round_policy_snapshots_no_update
BEFORE UPDATE ON koin_round_policy_snapshots
BEGIN SELECT RAISE(ABORT, 'round policy snapshots are immutable'); END;
CREATE TRIGGER IF NOT EXISTS koin_round_policy_snapshots_no_delete
BEFORE DELETE ON koin_round_policy_snapshots
BEGIN SELECT RAISE(ABORT, 'round policy snapshots cannot be deleted'); END;
