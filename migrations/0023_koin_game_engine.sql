-- BINER v1.1 Koin game engine. Additive schema; legacy wallets/ledger stay untouched.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_minor INTEGER NOT NULL DEFAULT 0 CHECK (available_minor >= 0),
  reserved_minor INTEGER NOT NULL DEFAULT 0 CHECK (reserved_minor >= 0),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version > 0),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Existing Member accounts receive a zero-balance Koin account. No sample/fixture credit.
INSERT OR IGNORE INTO koin_accounts(user_id, available_minor, reserved_minor)
SELECT id, 0, 0 FROM users WHERE role='user';

CREATE TRIGGER IF NOT EXISTS users_create_koin_account
AFTER INSERT ON users WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO koin_accounts(user_id, available_minor, reserved_minor)
  VALUES(NEW.id, 0, 0);
END;

CREATE TRIGGER IF NOT EXISTS users_role_create_koin_account
AFTER UPDATE OF role ON users WHEN NEW.role='user'
BEGIN
  INSERT OR IGNORE INTO koin_accounts(user_id, available_minor, reserved_minor)
  VALUES(NEW.id, 0, 0);
END;

CREATE TABLE IF NOT EXISTS koin_policies (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER NOT NULL DEFAULT 100 CHECK (batch_size BETWEEN 2 AND 1000),
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0,1)),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK (is_paused IN (0,1)),
  effective_at TEXT NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL CHECK (length(trim(reason)) >= 5),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  UNIQUE(scope, target_user_id, version)
);
CREATE INDEX IF NOT EXISTS idx_koin_policies_scope_effective
  ON koin_policies(scope, target_user_id, effective_at DESC, version DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_global_policy_version
  ON koin_policies(version) WHERE scope='GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS idx_koin_per_user_policy_version
  ON koin_policies(target_user_id,version) WHERE scope='PER_USER';

CREATE TRIGGER IF NOT EXISTS koin_policies_no_update
BEFORE UPDATE ON koin_policies BEGIN SELECT RAISE(ABORT, 'Koin policies are immutable; append a new version'); END;
CREATE TRIGGER IF NOT EXISTS koin_policies_no_delete
BEFORE DELETE ON koin_policies BEGIN SELECT RAISE(ABORT, 'Koin policies are immutable'); END;

CREATE TABLE IF NOT EXISTS koin_policy_batches (
  id TEXT PRIMARY KEY,
  scope_key TEXT NOT NULL,
  policy_key TEXT NOT NULL,
  sequence_no INTEGER NOT NULL CHECK (sequence_no > 0),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 2 AND 1000),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  target_wins INTEGER NOT NULL CHECK (target_wins BETWEEN 0 AND batch_size),
  rounding_remainder INTEGER NOT NULL CHECK (rounding_remainder BETWEEN -5000 AND 5000),
  outcome_slots_json TEXT NOT NULL CHECK (json_valid(outcome_slots_json)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(scope_key, policy_key, sequence_no)
);
CREATE INDEX IF NOT EXISTS idx_koin_batches_policy
  ON koin_policy_batches(scope_key, policy_key, sequence_no DESC);
CREATE TRIGGER IF NOT EXISTS koin_batches_no_update
BEFORE UPDATE ON koin_policy_batches BEGIN SELECT RAISE(ABORT, 'Koin quota batches are immutable'); END;
CREATE TRIGGER IF NOT EXISTS koin_batches_no_delete
BEFORE DELETE ON koin_policy_batches BEGIN SELECT RAISE(ABORT, 'Koin quota batches are immutable'); END;

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  symbol TEXT NOT NULL CHECK (symbol IN ('XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc')),
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_minor INTEGER NOT NULL CHECK (stake_minor > 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds = 60),
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','SETTLING','SETTLED','RECONCILIATION_REQUIRED')),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bp INTEGER NOT NULL CHECK (effective_winrate_bp BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL,
  global_policy_version INTEGER NOT NULL,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_policy_batches(id),
  batch_slot INTEGER,
  planned_outcome TEXT NOT NULL CHECK (planned_outcome IN ('MENANG','KALAH')),
  planned_factor_bp INTEGER CHECK (planned_factor_bp BETWEEN 8900 AND 9500 AND planned_factor_bp % 100 = 0),
  planned_win_minor INTEGER NOT NULL DEFAULT 0 CHECK (planned_win_minor >= 0),
  final_outcome TEXT CHECK (final_outcome IN ('MENANG','KALAH')),
  settlement_available_before INTEGER,
  settlement_reserved_before INTEGER,
  idempotency_key TEXT NOT NULL,
  settled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key),
  UNIQUE(batch_id, batch_slot),
  CHECK ((distribution_mode='PROBABILITY' AND batch_id IS NULL AND batch_slot IS NULL) OR
         (distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL AND batch_slot IS NOT NULL)),
  CHECK ((planned_outcome='MENANG' AND planned_factor_bp IS NOT NULL) OR
         (planned_outcome='KALAH' AND planned_factor_bp IS NULL AND planned_win_minor=0)),
  CHECK (final_outcome IS NULL OR final_outcome=planned_outcome),
  CHECK ((status='SETTLED' AND final_outcome IS NOT NULL AND settled_at IS NOT NULL) OR
         (status<>'SETTLED' AND final_outcome IS NULL))
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due
  ON koin_rounds(status, ends_at);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_created
  ON koin_rounds(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_batch_slot
  ON koin_rounds(batch_id, batch_slot);

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK (event_type IN ('ADMIN_PROVISION','ROUND_RESERVATION','ROUND_SETTLEMENT')),
  delta_available_minor INTEGER NOT NULL,
  delta_reserved_minor INTEGER NOT NULL,
  available_after_minor INTEGER NOT NULL CHECK (available_after_minor >= 0),
  reserved_after_minor INTEGER NOT NULL CHECK (reserved_after_minor >= 0),
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id),
  idempotency_key TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, idempotency_key)
);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_user_created
  ON koin_ledger(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_ledger_reference
  ON koin_ledger(reference_type, reference_id);

CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger BEGIN SELECT RAISE(ABORT, 'Koin ledger rows are immutable'); END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger BEGIN SELECT RAISE(ABORT, 'Koin ledger rows are immutable'); END;

-- A round cannot enter settlement unless the exact reservation is present.
CREATE TRIGGER IF NOT EXISTS koin_round_settling_guard
BEFORE UPDATE OF status ON koin_rounds
WHEN NEW.status='SETTLING' AND OLD.status IN ('ACTIVE','RECONCILIATION_REQUIRED')
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts a
    WHERE a.user_id=OLD.user_id AND a.reserved_minor>=OLD.stake_minor
  ) THEN RAISE(ABORT, 'Koin reservation mismatch; settlement requires reconciliation') END;
END;

CREATE TABLE IF NOT EXISTS koin_recovery_events (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  action TEXT NOT NULL,
  outcome TEXT,
  detail TEXT NOT NULL DEFAULT '',
  actor_user_id TEXT REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS idx_koin_recovery_round
  ON koin_recovery_events(round_id, created_at DESC);


-- Round terms and the hidden server result are fixed at creation time.
CREATE TRIGGER IF NOT EXISTS koin_round_terms_immutable
BEFORE UPDATE OF user_id,symbol,direction,stake_minor,duration_seconds,starts_at,ends_at,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  distribution_mode,batch_id,batch_slot,planned_outcome,planned_factor_bp,planned_win_minor,idempotency_key
ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round terms and outcome plan are immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round history is immutable');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_valid_transition
BEFORE UPDATE OF status ON koin_rounds
WHEN NOT (
  OLD.status=NEW.status OR
  (OLD.status='ACTIVE' AND NEW.status IN ('SETTLING','RECONCILIATION_REQUIRED')) OR
  (OLD.status='SETTLING' AND NEW.status IN ('SETTLED','RECONCILIATION_REQUIRED')) OR
  (OLD.status='RECONCILIATION_REQUIRED' AND NEW.status IN ('SETTLING','SETTLED'))
)
BEGIN
  SELECT RAISE(ABORT, 'Invalid Koin round lifecycle transition');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_settlement_guard
BEFORE UPDATE OF status ON koin_rounds
WHEN NEW.status='SETTLED'
BEGIN
  SELECT CASE WHEN NEW.final_outcome IS NULL OR NEW.final_outcome<>NEW.planned_outcome OR NEW.settled_at IS NULL
    THEN RAISE(ABORT, 'Koin settlement outcome must match the immutable server result') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_ledger l WHERE l.reference_type='KOIN_ROUND'
      AND l.reference_id=OLD.id AND l.event_type='ROUND_SETTLEMENT'
  ) THEN RAISE(ABORT, 'Koin settlement ledger entry is required') END;
END;
