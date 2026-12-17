-- BINER v1.1: remove the retired batch allocator from the active D1 schema.
-- Applied historical migrations are not edited. Existing policy, round, ledger and snapshot data
-- are copied before the old schema is replaced. Round outcomes are never recalculated.

DROP TRIGGER IF EXISTS koin_policy_config_only_winrate;
DROP TRIGGER IF EXISTS koin_policy_versions_no_update;
DROP TRIGGER IF EXISTS koin_policy_versions_no_delete;
DROP TRIGGER IF EXISTS koin_policy_batches_no_delete;
DROP TRIGGER IF EXISTS koin_round_validate_reservation;
DROP TRIGGER IF EXISTS koin_round_reserve_stake;
DROP TRIGGER IF EXISTS koin_round_probability_only;
DROP TRIGGER IF EXISTS koin_round_validate_stake_bounds;
DROP TRIGGER IF EXISTS koin_round_validate_settlement;
DROP TRIGGER IF EXISTS koin_round_apply_settlement;

DROP INDEX IF EXISTS idx_koin_policy_batch_one_open_scope;
DROP INDEX IF EXISTS idx_koin_policy_batch_scope_created;
DROP INDEX IF EXISTS idx_koin_rounds_batch_position;

-- Rebuild Admin policy storage without per-policy allocation counts. A Global policy is always PROBABILITY;
-- Per User rows remain Winrate-only and inherit Global when no active override exists.
CREATE TABLE koin_policy_versions_replacement (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK (scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK (version > 0),
  target_winrate_bp INTEGER NOT NULL CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  distribution_mode TEXT,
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
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode='PROBABILITY')
    OR
    (scope='PER_USER' AND target_user_id IS NOT NULL AND distribution_mode IS NULL)
  ),
  UNIQUE(scope, target_user_id, version),
  UNIQUE(actor_user_id, request_id)
);

INSERT INTO koin_policy_versions_replacement (
  id,scope,target_user_id,version,target_winrate_bp,distribution_mode,is_enabled,
  effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
)
SELECT
  id,scope,target_user_id,version,target_winrate_bp,
  CASE WHEN scope='GLOBAL' THEN 'PROBABILITY' ELSE NULL END,
  is_enabled,effective_at,expires_at,reason,actor_user_id,actor_role,request_id,created_at
FROM koin_policy_versions;

DROP TABLE koin_policy_versions;
ALTER TABLE koin_policy_versions_replacement RENAME TO koin_policy_versions;

CREATE INDEX idx_koin_policy_global_schedule
  ON koin_policy_versions(scope,effective_at DESC,version DESC);
CREATE INDEX idx_koin_policy_user_schedule
  ON koin_policy_versions(target_user_id,effective_at DESC,version DESC);

CREATE TRIGGER koin_policy_config_only_winrate
BEFORE INSERT ON koin_policy_versions
BEGIN
  SELECT CASE
    WHEN NEW.scope='GLOBAL'
      AND (NEW.target_user_id IS NOT NULL OR NEW.distribution_mode IS NOT 'PROBABILITY')
    THEN RAISE(ABORT, 'KOIN_GLOBAL_POLICY_WINRATE_ONLY')
  END;
  SELECT CASE
    WHEN NEW.scope='PER_USER'
      AND (NEW.target_user_id IS NULL OR NEW.distribution_mode IS NOT NULL)
    THEN RAISE(ABORT, 'KOIN_PER_USER_POLICY_WINRATE_ONLY')
  END;
END;

CREATE TRIGGER koin_policy_versions_no_update
BEFORE UPDATE ON koin_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_VERSION_IMMUTABLE');
END;

CREATE TRIGGER koin_policy_versions_no_delete
BEFORE DELETE ON koin_policy_versions
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_VERSION_IMMUTABLE');
END;

-- Rebuild round storage without batch ids/positions. The policy JSON snapshot is copied byte-for-byte;
-- the outcome and payout are already settled facts and are not recalculated during this migration.
CREATE TABLE koin_rounds_replacement_v31 (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  symbol TEXT NOT NULL CHECK (symbol IN (
    'BTC/USDT','ETH/USDT','XAU/USD','EUR/USD',
    'XAUUSD.vxc','BTCUSD.vxc','CADJPY.vxc','EURUSD.vxc','EURCAD.vxc','XAGUSD.vxc'
  )),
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
  distribution_mode TEXT NOT NULL CHECK (distribution_mode='PROBABILITY'),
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
  win_profit_percent INTEGER CHECK (win_profit_percent IS NULL OR win_profit_percent BETWEEN 85 AND 95),
  total_multiplier_bp INTEGER CHECK (total_multiplier_bp IS NULL OR total_multiplier_bp BETWEEN 18500 AND 19500),
  UNIQUE(user_id, idempotency_key),
  CHECK (ends_at > starts_at),
  CHECK ((policy_scope='GLOBAL' AND target_user_id IS NULL AND user_policy_version IS NULL AND policy_version=global_policy_version)
    OR (policy_scope='PER_USER' AND target_user_id=user_id AND user_policy_version IS NOT NULL AND policy_version=user_policy_version)),
);

INSERT INTO koin_rounds_replacement_v31 (
  id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  distribution_mode,policy_effective_at,policy_resolved_at,target_user_id,policy_snapshot_json,
  payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
  starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
)
SELECT
  id,user_id,symbol,direction,stake_cents,duration_seconds,status,planned_outcome,outcome,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  'PROBABILITY',policy_effective_at,policy_resolved_at,target_user_id,policy_snapshot_json,
  payout_factor_bp,win_amount_cents,total_payout_cents,idempotency_key,
  starts_at,ends_at,settled_at,created_at,win_profit_percent,total_multiplier_bp
FROM koin_rounds;

DROP TABLE koin_rounds;
ALTER TABLE koin_rounds_replacement_v31 RENAME TO koin_rounds;

-- No active table or foreign key references batch records after the round-table rebuild.
DROP TABLE koin_policy_batches;

CREATE INDEX idx_koin_rounds_user_status_created
  ON koin_rounds(user_id,status,created_at DESC);
CREATE INDEX idx_koin_rounds_due
  ON koin_rounds(status,ends_at);
CREATE INDEX idx_koin_rounds_user_outcome_created
  ON koin_rounds(user_id,outcome,settled_at DESC);

CREATE TRIGGER koin_round_validate_reservation
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.status <> 'RUNNING' OR NEW.outcome IS NOT NULL OR NEW.settled_at IS NOT NULL
    THEN RAISE(ABORT, 'KOIN_ROUND_INVALID_INITIAL_STATE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=NEW.user_id AND available_cents >= NEW.stake_cents
  ) THEN RAISE(ABORT, 'INSUFFICIENT_KOIN') END;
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

CREATE TRIGGER koin_round_probability_only
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.distribution_mode <> 'PROBABILITY'
    THEN RAISE(ABORT, 'KOIN_ROUND_DISTRIBUTION_MODE_INVALID')
  END;
  SELECT CASE
    WHEN NEW.payout_factor_bp IS NOT NULL
      OR NEW.win_profit_percent IS NOT NULL
      OR NEW.total_multiplier_bp IS NOT NULL
      OR NEW.win_amount_cents <> 0
      OR NEW.total_payout_cents <> 0
    THEN RAISE(ABORT, 'KOIN_ROUND_PAYOUT_MUST_BE_SETTLED_BY_SYSTEM')
  END;
  SELECT CASE
    WHEN json_extract(NEW.policy_snapshot_json, '$.payout_rule.mode') IS NOT 'RANDOM_PER_WIN'
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.includes_stake') IS NOT 1
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.min_total_multiplier_bp') IS NOT 18500
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.max_total_multiplier_bp') IS NOT 19500
    THEN RAISE(ABORT, 'KOIN_ROUND_PAYOUT_SNAPSHOT_INVALID')
  END;
END;

CREATE TRIGGER koin_round_validate_stake_bounds
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 10000000
    THEN RAISE(ABORT, 'KOIN_STAKE_OUT_OF_RANGE')
  END;
END;

CREATE TRIGGER koin_round_validate_settlement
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
    OR NEW.policy_effective_at IS NOT OLD.policy_effective_at OR NEW.policy_resolved_at IS NOT OLD.policy_resolved_at
    OR NEW.target_user_id IS NOT OLD.target_user_id OR NEW.policy_snapshot_json IS NOT OLD.policy_snapshot_json
    OR NEW.idempotency_key IS NOT OLD.idempotency_key OR NEW.starts_at IS NOT OLD.starts_at
    OR NEW.ends_at IS NOT OLD.ends_at OR NEW.created_at IS NOT OLD.created_at
    OR NEW.payout_factor_bp IS NOT OLD.payout_factor_bp
    THEN RAISE(ABORT, 'KOIN_ROUND_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NEW.outcome IS NULL OR NEW.outcome <> OLD.planned_outcome
    THEN RAISE(ABORT, 'KOIN_ROUND_OUTCOME_MISMATCH') END;
  SELECT CASE WHEN NEW.settled_at IS NULL OR NEW.settled_at < OLD.ends_at
    THEN RAISE(ABORT, 'KOIN_ROUND_NOT_DUE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_accounts WHERE user_id=OLD.user_id AND reserved_cents >= OLD.stake_cents
  ) THEN RAISE(ABORT, 'KOIN_RESERVED_BALANCE_MISMATCH') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bp IS NOT NULL
    OR NEW.win_profit_percent IS NOT NULL
    OR NEW.total_multiplier_bp IS NOT NULL
    OR NEW.win_amount_cents <> 0
    OR NEW.total_payout_cents <> 0
  ) THEN RAISE(ABORT, 'KOIN_LOSS_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bp IS NOT NULL
    OR NEW.win_profit_percent IS NULL
    OR NEW.win_profit_percent NOT BETWEEN 85 AND 95
    OR NEW.total_multiplier_bp IS NULL
    OR NEW.total_multiplier_bp <> 10000 + (NEW.win_profit_percent * 100)
    OR NEW.total_multiplier_bp NOT BETWEEN 18500 AND 19500
    OR NEW.win_amount_cents <> CAST((OLD.stake_cents * NEW.win_profit_percent + 99) / 100 AS INTEGER)
    OR NEW.total_payout_cents <> OLD.stake_cents + NEW.win_amount_cents
    OR NEW.total_payout_cents <> CAST((OLD.stake_cents * NEW.total_multiplier_bp + 9999) / 10000 AS INTEGER)
  ) THEN RAISE(ABORT, 'KOIN_WIN_PAYOUT_INVALID') END;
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
