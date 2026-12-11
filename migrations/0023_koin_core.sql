-- BINER Member v1.1: isolated, non-cash Koin engine.
-- Koin never shares legacy cash/asset wallets, trade positions, or legacy ledger.
CREATE TABLE IF NOT EXISTS koin_wallets (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  available_cents INTEGER NOT NULL DEFAULT 0 CHECK (available_cents >= 0 AND available_cents <= 9007199254740991),
  reserved_cents INTEGER NOT NULL DEFAULT 0 CHECK (reserved_cents >= 0 AND reserved_cents <= 9007199254740991),
  CHECK (available_cents + reserved_cents <= 9007199254740991),
  version INTEGER NOT NULL DEFAULT 0 CHECK (version >= 0),
  last_mutation_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

INSERT OR IGNORE INTO koin_wallets(user_id)
SELECT id FROM users WHERE role='user';

CREATE TRIGGER IF NOT EXISTS users_create_koin_wallet
AFTER INSERT ON users
WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO koin_wallets(user_id) VALUES (NEW.id);
END;

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('PROVISION','RESERVE','WIN_SETTLEMENT','LOSS_SETTLEMENT','RECONCILIATION')),
  available_delta_cents INTEGER NOT NULL,
  reserved_delta_cents INTEGER NOT NULL,
  available_after_cents INTEGER NOT NULL CHECK (available_after_cents >= 0 AND available_after_cents <= 9007199254740991),
  reserved_after_cents INTEGER NOT NULL CHECK (reserved_after_cents >= 0 AND reserved_after_cents <= 9007199254740991),
  reference_type TEXT,
  reference_id TEXT,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  note TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created
  ON koin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference
  ON koin_ledger(reference_type, reference_id);

CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_APPEND_ONLY');
END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger
BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_APPEND_ONLY');
END;

CREATE TABLE IF NOT EXISTS koin_policy_versions (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version >= 1),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  distribution_mode TEXT CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER CHECK (batch_size BETWEEN 1 AND 10000),
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','INACTIVE')),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0,1)),
  effective_at TEXT NOT NULL,
  expires_at TEXT,
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(created_by, idempotency_key),
  CHECK (
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode IS NOT NULL
      AND ((distribution_mode='PROBABILITY' AND batch_size IS NULL)
        OR (distribution_mode='BATCH_QUOTA' AND batch_size IS NOT NULL))
    ) OR
    (scope='PER_USER' AND target_user_id IS NOT NULL
      AND distribution_mode IS NULL AND batch_size IS NULL AND is_paused=0)
  ),
  CHECK (expires_at IS NULL OR expires_at > effective_at)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_koin_policy_version
  ON koin_policy_versions(scope, COALESCE(target_user_id,''), version);
CREATE INDEX IF NOT EXISTS idx_koin_policy_effective
  ON koin_policy_versions(scope, target_user_id, effective_at DESC, version DESC);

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

CREATE TABLE IF NOT EXISTS koin_policy_audit (
  id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES koin_policy_versions(id) ON DELETE RESTRICT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  actor_role TEXT NOT NULL CHECK (actor_role='admin'),
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL CHECK (action IN ('POLICY_CREATED','POLICY_UPDATED','POLICY_ENABLED','POLICY_DISABLED','GLOBAL_PAUSED','GLOBAL_RESUMED')),
  before_json TEXT,
  after_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  effective_at TEXT NOT NULL,
  policy_version INTEGER NOT NULL,
  request_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_audit_created
  ON koin_policy_audit(created_at DESC);
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update
BEFORE UPDATE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_APPEND_ONLY');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete
BEFORE DELETE ON koin_policy_audit
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_APPEND_ONLY');
END;

CREATE TABLE IF NOT EXISTS koin_batches (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  global_policy_version INTEGER NOT NULL,
  policy_version INTEGER NOT NULL,
  batch_number INTEGER NOT NULL CHECK (batch_number >= 1),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 1 AND 10000),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  assignments_json TEXT NOT NULL CHECK (json_valid(assignments_json)),
  assigned_count INTEGER NOT NULL DEFAULT 0 CHECK (assigned_count >= 0 AND assigned_count <= batch_size),
  last_claim_round_id TEXT,
  created_at TEXT NOT NULL,
  completed_at TEXT,
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  UNIQUE(scope_key, global_policy_version, policy_version, batch_number)
);
CREATE INDEX IF NOT EXISTS idx_koin_batches_current
  ON koin_batches(scope_key, global_policy_version, policy_version, batch_number DESC);

CREATE TRIGGER IF NOT EXISTS koin_batch_assignments_immutable
BEFORE UPDATE OF id, scope_key, scope, target_user_id, global_policy_version,
  policy_version, batch_number, batch_size, target_winrate_bp, assignments_json, created_at
ON koin_batches
BEGIN
  SELECT RAISE(ABORT, 'KOIN_BATCH_SNAPSHOT_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_batches_no_delete
BEFORE DELETE ON koin_batches
BEGIN
  SELECT RAISE(ABORT, 'KOIN_BATCH_APPEND_ONLY');
END;

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_cents INTEGER NOT NULL CHECK (stake_cents > 0 AND stake_cents <= 9007199254740991),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','SETTLED','RECONCILIATION_REQUIRED')),
  outcome TEXT NOT NULL CHECK (outcome IN ('MENANG','KALAH')),
  payout_factor_bp INTEGER CHECK (payout_factor_bp IS NULL OR payout_factor_bp IN (8900,9000,9100,9200,9300,9400,9500)),
  net_win_cents INTEGER NOT NULL DEFAULT 0 CHECK (net_win_cents >= 0 AND net_win_cents <= 9007199254740991),
  payout_cents INTEGER NOT NULL DEFAULT 0 CHECK (payout_cents >= 0 AND payout_cents <= 9007199254740991),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_batches(id) ON DELETE RESTRICT,
  batch_slot INTEGER,
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  policy_effective_at TEXT NOT NULL,
  policy_resolved_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  resolve_at TEXT NOT NULL,
  settled_at TEXT,
  settlement_id TEXT,
  UNIQUE(user_id, idempotency_key),
  CHECK (
    (outcome='MENANG' AND payout_factor_bp IS NOT NULL AND net_win_cents >= 0 AND payout_cents=stake_cents+net_win_cents)
    OR (outcome='KALAH' AND payout_factor_bp IS NULL AND net_win_cents=0 AND payout_cents=0)
  ),
  CHECK (
    (policy_scope='GLOBAL' AND target_user_id IS NULL AND user_policy_version IS NULL)
    OR (policy_scope='PER_USER' AND target_user_id=user_id AND user_policy_version IS NOT NULL)
  ),
  CHECK (
    (distribution_mode='PROBABILITY' AND batch_id IS NULL AND batch_slot IS NULL)
    OR (distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL AND batch_slot IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_created
  ON koin_rounds(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due
  ON koin_rounds(status, resolve_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_policy
  ON koin_rounds(policy_scope, global_policy_version, policy_version, created_at);

CREATE TRIGGER IF NOT EXISTS koin_round_snapshot_immutable
BEFORE UPDATE OF id, user_id, idempotency_key, request_hash, symbol, direction,
  stake_cents, duration_seconds, outcome, payout_factor_bp, net_win_cents,
  payout_cents, policy_scope, target_winrate_bp, policy_version,
  global_policy_version, user_policy_version, distribution_mode, batch_id,
  batch_slot, target_user_id, policy_effective_at, policy_resolved_at,
  created_at, resolve_at
ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ROUND_SNAPSHOT_IMMUTABLE');
END;
CREATE TRIGGER IF NOT EXISTS koin_round_status_transition
BEFORE UPDATE OF status ON koin_rounds
WHEN NOT (
  OLD.status IN ('ACTIVE','RECONCILIATION_REQUIRED')
  AND NEW.status IN ('SETTLED','RECONCILIATION_REQUIRED')
  AND NOT (OLD.status='RECONCILIATION_REQUIRED' AND NEW.status='RECONCILIATION_REQUIRED')
)
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ROUND_INVALID_STATUS_TRANSITION');
END;
CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'KOIN_ROUNDS_APPEND_ONLY');
END;
