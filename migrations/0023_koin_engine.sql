-- BINER Member v1.1: additive Koin ledger, round, reservation and Winrate policy schema.
-- No cash conversion, no initial balance grant, no legacy wallet mutation.
CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','SUSPENDED','RECONCILIATION_REQUIRED')),
  provisioned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_reconciled_at TEXT,
  recovery_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

INSERT OR IGNORE INTO wallets(user_id,asset,available_units,locked_units)
SELECT id,'KOIN',0,0 FROM users WHERE role='user';
INSERT OR IGNORE INTO koin_accounts(user_id,status)
SELECT id,CASE WHEN status='ACTIVE' THEN 'ACTIVE' ELSE 'SUSPENDED' END
FROM users WHERE role='user';

CREATE TABLE IF NOT EXISTS koin_winrate_policies (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','INACTIVE','PAUSED')),
  effective_from TEXT NOT NULL,
  effective_until TEXT,
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 3 AND 500),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL)),
  UNIQUE(scope,target_user_id,version)
);
CREATE INDEX IF NOT EXISTS idx_koin_policy_resolve
  ON koin_winrate_policies(scope,target_user_id,status,effective_from,effective_until,version DESC);

CREATE TABLE IF NOT EXISTS koin_distribution_config (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL DEFAULT 'GLOBAL' CHECK (scope='GLOBAL'),
  version INTEGER NOT NULL CHECK (version > 0),
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER NOT NULL DEFAULT 100 CHECK (batch_size BETWEEN 1 AND 100000),
  schedule_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL CHECK (status IN ('ACTIVE','INACTIVE','PAUSED')),
  actor_user_id TEXT NOT NULL REFERENCES users(id),
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 3 AND 500),
  effective_from TEXT NOT NULL,
  effective_until TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(version)
);
CREATE INDEX IF NOT EXISTS idx_koin_distribution_resolve
  ON koin_distribution_config(status,effective_from,effective_until,version DESC);

CREATE TABLE IF NOT EXISTS koin_batches (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id),
  distribution_version INTEGER NOT NULL,
  policy_version INTEGER NOT NULL,
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  batch_size INTEGER NOT NULL CHECK (batch_size BETWEEN 1 AND 100000),
  wins_quota INTEGER NOT NULL CHECK (wins_quota BETWEEN 0 AND batch_size),
  wins_reserved INTEGER NOT NULL DEFAULT 0 CHECK (wins_reserved BETWEEN 0 AND wins_quota),
  losses_reserved INTEGER NOT NULL DEFAULT 0 CHECK (losses_reserved >= 0),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN','CLOSED')),
  remainder_units INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  closed_at TEXT,
  CHECK ((scope='GLOBAL' AND target_user_id IS NULL) OR (scope='PER_USER' AND target_user_id IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS idx_koin_batches_open
  ON koin_batches(scope,target_user_id,status,created_at);

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  reference_symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_units INTEGER NOT NULL CHECK (stake_units > 0 AND stake_units % 1000000 = 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  started_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','SETTLED','RECONCILIATION_REQUIRED')),
  outcome TEXT NOT NULL CHECK (outcome IN ('MENANG','KALAH')),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  policy_version INTEGER NOT NULL CHECK (policy_version > 0),
  global_policy_version INTEGER NOT NULL CHECK (global_policy_version > 0),
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  distribution_version INTEGER NOT NULL,
  policy_batch_id TEXT REFERENCES koin_batches(id),
  policy_effective_at TEXT NOT NULL,
  outcome_engine_version TEXT NOT NULL,
  outcome_evidence_json TEXT NOT NULL,
  payout_factor_bp INTEGER,
  profit_units INTEGER NOT NULL DEFAULT 0 CHECK (profit_units >= 0),
  total_reward_units INTEGER NOT NULL DEFAULT 0 CHECK (total_reward_units >= 0),
  create_idempotency_key TEXT NOT NULL,
  settled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id,create_idempotency_key),
  UNIQUE(id,user_id),
  CHECK (
    (outcome='MENANG' AND payout_factor_bp IN (8900,9000,9100,9200,9300,9400,9500)
      AND profit_units > 0 AND total_reward_units=stake_units+profit_units)
    OR
    (outcome='KALAH' AND payout_factor_bp IS NULL AND profit_units=0 AND total_reward_units=0)
  )
);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_status
  ON koin_rounds(user_id,status,started_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_due
  ON koin_rounds(status,ends_at);

CREATE TABLE IF NOT EXISTS koin_reservations (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  amount_units INTEGER NOT NULL CHECK (amount_units > 0 AND amount_units % 1000000 = 0),
  status TEXT NOT NULL DEFAULT 'HELD' CHECK (status IN ('HELD','RELEASED','CONSUMED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  resolved_at TEXT,
  resolution_key TEXT,
  FOREIGN KEY(round_id,user_id) REFERENCES koin_rounds(id,user_id)
);
CREATE INDEX IF NOT EXISTS idx_koin_reservations_user
  ON koin_reservations(user_id,status);

-- Prevent ownership/stake mismatch and illegal reservation state transitions.
CREATE TRIGGER IF NOT EXISTS koin_reservation_matches_round_insert
BEFORE INSERT ON koin_reservations
WHEN NOT EXISTS (
  SELECT 1 FROM koin_rounds r WHERE r.id=NEW.round_id AND r.user_id=NEW.user_id AND r.stake_units=NEW.amount_units
)
BEGIN SELECT RAISE(ABORT,'KOIN_RESERVATION_ROUND_MISMATCH'); END;

CREATE TRIGGER IF NOT EXISTS koin_reservation_state_guard
BEFORE UPDATE OF status ON koin_reservations
WHEN NOT (
  OLD.status='HELD' AND NEW.status IN ('RELEASED','CONSUMED')
)
BEGIN SELECT RAISE(ABORT,'KOIN_RESERVATION_INVALID_TRANSITION'); END;

CREATE TRIGGER IF NOT EXISTS koin_round_snapshot_immutable
BEFORE UPDATE OF user_id,reference_symbol,direction,stake_units,duration_seconds,started_at,ends_at,
  outcome,policy_scope,target_winrate_bp,policy_version,global_policy_version,user_policy_version,
  distribution_mode,distribution_version,policy_batch_id,policy_effective_at,outcome_engine_version,
  outcome_evidence_json,payout_factor_bp,profit_units,total_reward_units,create_idempotency_key
ON koin_rounds
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_SNAPSHOT_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS koin_round_terminal_guard
BEFORE UPDATE OF status ON koin_rounds
WHEN NOT (OLD.status='ACTIVE' AND NEW.status IN ('SETTLED','RECONCILIATION_REQUIRED'))
BEGIN SELECT RAISE(ABORT,'KOIN_ROUND_INVALID_TRANSITION'); END;
