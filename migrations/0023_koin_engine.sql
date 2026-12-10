-- BINER v1.1: closed-loop Koin simulator, immutable policy snapshots and audit ledger.
-- This migration is additive. Legacy financial records remain untouched for historical audit.
CREATE TABLE IF NOT EXISTS koin_wallets (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
  available_units INTEGER NOT NULL DEFAULT 0 CHECK (available_units >= 0),
  locked_units INTEGER NOT NULL DEFAULT 0 CHECK (locked_units >= 0),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO koin_wallets(user_id, available_units, locked_units, updated_at)
SELECT id, 0, 0, CURRENT_TIMESTAMP FROM users;

CREATE TRIGGER IF NOT EXISTS koin_wallets_create_for_user
AFTER INSERT ON users
BEGIN
  INSERT OR IGNORE INTO koin_wallets(user_id, available_units, locked_units, updated_at)
  VALUES(NEW.id, 0, 0, CURRENT_TIMESTAMP);
END;

CREATE TABLE IF NOT EXISTS koin_policies (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  version INTEGER NOT NULL CHECK(version > 0),
  target_winrate_bps INTEGER NOT NULL CHECK(target_winrate_bps BETWEEN 0 AND 10000),
  distribution_mode TEXT CHECK(distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_size INTEGER CHECK(batch_size IS NULL OR batch_size BETWEEN 2 AND 10000),
  is_enabled INTEGER NOT NULL DEFAULT 1 CHECK(is_enabled IN (0,1)),
  is_paused INTEGER NOT NULL DEFAULT 0 CHECK(is_paused IN (0,1)),
  effective_at TEXT NOT NULL,
  expires_at TEXT,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT NOT NULL CHECK(length(trim(reason)) BETWEEN 5 AND 1000),
  created_at TEXT NOT NULL,
  CHECK (
    (scope='GLOBAL' AND target_user_id IS NULL AND distribution_mode IS NOT NULL
      AND ((distribution_mode='PROBABILITY' AND batch_size IS NULL)
        OR (distribution_mode='BATCH_QUOTA' AND batch_size IS NOT NULL))
      AND is_enabled=1)
    OR
    (scope='PER_USER' AND target_user_id IS NOT NULL AND distribution_mode IS NULL
      AND batch_size IS NULL AND is_paused=0)
  ),
  CHECK(expires_at IS NULL OR expires_at > effective_at),
  UNIQUE(scope, target_user_id, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS koin_global_policy_version_unique
ON koin_policies(version) WHERE scope='GLOBAL';
CREATE UNIQUE INDEX IF NOT EXISTS koin_user_policy_version_unique
ON koin_policies(target_user_id, version) WHERE scope='PER_USER';
CREATE INDEX IF NOT EXISTS koin_policies_effective_idx
ON koin_policies(scope, target_user_id, effective_at DESC, version DESC);

CREATE TABLE IF NOT EXISTS koin_policy_audit (
  id TEXT PRIMARY KEY,
  policy_id TEXT NOT NULL REFERENCES koin_policies(id) ON DELETE RESTRICT,
  scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),
  target_user_id TEXT,
  policy_version INTEGER NOT NULL,
  actor_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  action TEXT NOT NULL CHECK(action IN ('CREATED','ACTIVATED','DISABLED','PAUSED','SCHEDULED')),
  before_json TEXT,
  after_json TEXT NOT NULL,
  reason TEXT NOT NULL,
  request_id TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS koin_policy_audit_created_idx
ON koin_policy_audit(created_at DESC);

CREATE TABLE IF NOT EXISTS koin_batches (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL CHECK(scope IN ('GLOBAL','PER_USER')),
  scope_key TEXT NOT NULL,
  policy_id TEXT NOT NULL REFERENCES koin_policies(id) ON DELETE RESTRICT,
  global_policy_id TEXT NOT NULL REFERENCES koin_policies(id) ON DELETE RESTRICT,
  user_policy_id TEXT REFERENCES koin_policies(id) ON DELETE RESTRICT,
  target_winrate_bps INTEGER NOT NULL CHECK(target_winrate_bps BETWEEN 0 AND 10000),
  batch_size INTEGER NOT NULL CHECK(batch_size BETWEEN 2 AND 10000),
  rounds_remaining INTEGER NOT NULL CHECK(rounds_remaining BETWEEN 0 AND batch_size),
  wins_remaining INTEGER NOT NULL CHECK(wins_remaining >= 0),
  losses_remaining INTEGER NOT NULL CHECK(losses_remaining >= 0),
  carry_in_bps INTEGER NOT NULL DEFAULT 0 CHECK(carry_in_bps BETWEEN 0 AND 9999),
  carry_out_bps INTEGER NOT NULL DEFAULT 0 CHECK(carry_out_bps BETWEEN 0 AND 9999),
  status TEXT NOT NULL DEFAULT 'OPEN' CHECK(status IN ('OPEN','COMPLETED','SUPERSEDED')),
  created_at TEXT NOT NULL,
  completed_at TEXT,
  superseded_at TEXT,
  CHECK(wins_remaining + losses_remaining = rounds_remaining)
);
CREATE UNIQUE INDEX IF NOT EXISTS koin_one_open_batch_per_scope
ON koin_batches(scope, scope_key) WHERE status='OPEN';
CREATE INDEX IF NOT EXISTS koin_batches_history_idx
ON koin_batches(scope, scope_key, created_at DESC);

CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  market_symbol TEXT NOT NULL CHECK(market_symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
  direction TEXT NOT NULL CHECK(direction IN ('NAIK','TURUN')),
  stake_units INTEGER NOT NULL CHECK(stake_units BETWEEN 1 AND 90071992547409),
  duration_seconds INTEGER NOT NULL CHECK(duration_seconds BETWEEN 1 AND 86400),
  policy_scope TEXT NOT NULL CHECK(policy_scope IN ('GLOBAL','PER_USER')),
  effective_winrate_bps INTEGER NOT NULL CHECK(effective_winrate_bps BETWEEN 0 AND 10000),
  policy_id TEXT NOT NULL REFERENCES koin_policies(id) ON DELETE RESTRICT,
  policy_version INTEGER NOT NULL,
  global_policy_id TEXT NOT NULL REFERENCES koin_policies(id) ON DELETE RESTRICT,
  global_policy_version INTEGER NOT NULL,
  user_policy_id TEXT REFERENCES koin_policies(id) ON DELETE RESTRICT,
  user_policy_version INTEGER,
  distribution_mode TEXT NOT NULL CHECK(distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  batch_id TEXT REFERENCES koin_batches(id) ON DELETE RESTRICT,
  batch_slots_before INTEGER,
  batch_wins_before INTEGER,
  batch_losses_before INTEGER,
  outcome TEXT NOT NULL CHECK(outcome IN ('MENANG','KALAH')),
  status TEXT NOT NULL DEFAULT 'RUNNING' CHECK(status IN ('RUNNING','SETTLED')),
  payout_factor_bps INTEGER,
  profit_units INTEGER NOT NULL DEFAULT 0 CHECK(profit_units >= 0),
  reward_units INTEGER NOT NULL DEFAULT 0 CHECK(reward_units >= 0),
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  started_at TEXT NOT NULL,
  completes_at TEXT NOT NULL,
  settled_at TEXT,
  UNIQUE(user_id, idempotency_key),
  CHECK((distribution_mode='PROBABILITY' AND batch_id IS NULL
      AND batch_slots_before IS NULL AND batch_wins_before IS NULL AND batch_losses_before IS NULL)
    OR (distribution_mode='BATCH_QUOTA' AND batch_id IS NOT NULL
      AND batch_slots_before IS NOT NULL AND batch_wins_before IS NOT NULL AND batch_losses_before IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS koin_rounds_user_status_idx
ON koin_rounds(user_id, status, started_at DESC);
CREATE INDEX IF NOT EXISTS koin_rounds_user_history_idx
ON koin_rounds(user_id, settled_at DESC);
CREATE INDEX IF NOT EXISTS koin_rounds_global_stats_idx
ON koin_rounds(status, outcome, settled_at DESC);

CREATE TABLE IF NOT EXISTS koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  round_id TEXT REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK(event_type IN (
    'ROUND_STAKE_RESERVED','ROUND_STAKE_RELEASED','ROUND_WIN_PROFIT','ROUND_STAKE_CONSUMED'
  )),
  delta_available_units INTEGER NOT NULL,
  delta_locked_units INTEGER NOT NULL,
  event_key TEXT NOT NULL UNIQUE,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS koin_ledger_user_created_idx
ON koin_ledger(user_id, created_at DESC);

CREATE TRIGGER IF NOT EXISTS koin_ledger_no_update
BEFORE UPDATE ON koin_ledger BEGIN SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_ledger_no_delete
BEFORE DELETE ON koin_ledger BEGIN SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_no_update
BEFORE UPDATE ON koin_policies BEGIN SELECT RAISE(ABORT, 'KOIN_POLICY_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_no_delete
BEFORE DELETE ON koin_policies BEGIN SELECT RAISE(ABORT, 'KOIN_POLICY_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update
BEFORE UPDATE ON koin_policy_audit BEGIN SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_IMMUTABLE'); END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete
BEFORE DELETE ON koin_policy_audit BEGIN SELECT RAISE(ABORT, 'KOIN_POLICY_AUDIT_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS koin_round_validate_insert
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_wallets w
    WHERE w.user_id=NEW.user_id AND w.available_units>=NEW.stake_units
  ) THEN RAISE(ABORT, 'KOIN_INSUFFICIENT_BALANCE') END;

  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_policies g
    WHERE g.id=NEW.global_policy_id AND g.scope='GLOBAL'
      AND g.effective_at<=NEW.started_at
      AND (g.expires_at IS NULL OR g.expires_at>NEW.started_at)
      AND g.is_paused=0
      AND g.distribution_mode=NEW.distribution_mode
  ) THEN RAISE(ABORT, 'KOIN_GLOBAL_POLICY_STALE_OR_PAUSED') END;

  SELECT CASE WHEN (
    SELECT id FROM koin_policies
    WHERE scope='GLOBAL' AND target_user_id IS NULL AND effective_at<=NEW.started_at
    ORDER BY effective_at DESC, version DESC LIMIT 1
  ) IS NOT NEW.global_policy_id THEN RAISE(ABORT, 'KOIN_GLOBAL_POLICY_CHANGED') END;

  SELECT CASE WHEN (
    SELECT id FROM koin_policies
    WHERE scope='PER_USER' AND target_user_id=NEW.user_id AND effective_at<=NEW.started_at
    ORDER BY effective_at DESC, version DESC LIMIT 1
  ) IS NOT NEW.user_policy_id AND NEW.policy_scope='PER_USER'
  THEN RAISE(ABORT, 'KOIN_USER_POLICY_CHANGED') END;

  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND NOT EXISTS (
    SELECT 1 FROM koin_policies p
    WHERE p.id=NEW.user_policy_id AND p.scope='PER_USER'
      AND p.target_user_id=NEW.user_id AND p.is_enabled=1
      AND p.effective_at<=NEW.started_at
      AND (p.expires_at IS NULL OR p.expires_at>NEW.started_at)
  ) THEN RAISE(ABORT, 'KOIN_USER_POLICY_INACTIVE') END;

  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND NEW.user_policy_id IS NOT NULL
  THEN RAISE(ABORT, 'KOIN_POLICY_SCOPE_MISMATCH') END;

  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND EXISTS (
    SELECT 1 FROM koin_policies p
    WHERE p.scope='PER_USER' AND p.target_user_id=NEW.user_id
      AND p.is_enabled=1 AND p.effective_at<=NEW.started_at
      AND (p.expires_at IS NULL OR p.expires_at>NEW.started_at)
      AND p.id=(SELECT p2.id FROM koin_policies p2
        WHERE p2.scope='PER_USER' AND p2.target_user_id=NEW.user_id AND p2.effective_at<=NEW.started_at
        ORDER BY p2.effective_at DESC,p2.version DESC LIMIT 1)
  ) THEN RAISE(ABORT, 'KOIN_USER_POLICY_REQUIRED') END;

  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND NEW.policy_id IS NOT NEW.global_policy_id
    THEN RAISE(ABORT, 'KOIN_POLICY_SCOPE_MISMATCH') END;
  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND NEW.policy_id IS NOT NEW.user_policy_id
    THEN RAISE(ABORT, 'KOIN_POLICY_SCOPE_MISMATCH') END;

  SELECT CASE WHEN NEW.policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.policy_id
  ) THEN RAISE(ABORT, 'KOIN_POLICY_VERSION_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.global_policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.global_policy_id
  ) THEN RAISE(ABORT, 'KOIN_GLOBAL_VERSION_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.user_policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.user_policy_id
  ) THEN RAISE(ABORT, 'KOIN_USER_VERSION_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.effective_winrate_bps IS NOT (
    SELECT target_winrate_bps FROM koin_policies WHERE id=NEW.policy_id
  ) THEN RAISE(ABORT, 'KOIN_WINRATE_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND NEW.user_policy_version IS NOT NULL
    THEN RAISE(ABORT, 'KOIN_POLICY_SCOPE_MISMATCH') END;
  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND NEW.user_policy_version IS NULL
    THEN RAISE(ABORT, 'KOIN_POLICY_SCOPE_MISMATCH') END;
  SELECT CASE WHEN NEW.status<>'RUNNING' OR NEW.completes_at<=NEW.started_at
    OR length(trim(NEW.idempotency_key))=0 OR length(trim(NEW.request_hash))=0
    THEN RAISE(ABORT, 'KOIN_ROUND_INITIAL_STATE_INVALID') END;

  SELECT CASE WHEN NEW.distribution_mode='BATCH_QUOTA' AND NOT EXISTS (
    SELECT 1 FROM koin_batches b
    WHERE b.id=NEW.batch_id AND b.status='OPEN'
      AND b.scope=NEW.policy_scope
      AND b.scope_key=CASE WHEN NEW.policy_scope='GLOBAL' THEN 'GLOBAL' ELSE NEW.user_id END
      AND b.policy_id=NEW.policy_id
      AND b.global_policy_id=NEW.global_policy_id
      AND b.user_policy_id IS NEW.user_policy_id
      AND b.rounds_remaining=NEW.batch_slots_before
      AND b.wins_remaining=NEW.batch_wins_before
      AND b.losses_remaining=NEW.batch_losses_before
      AND b.target_winrate_bps=NEW.effective_winrate_bps
      AND b.batch_size=(SELECT batch_size FROM koin_policies WHERE id=NEW.global_policy_id)
      AND b.rounds_remaining>0
      AND ((NEW.outcome='MENANG' AND b.wins_remaining>0)
        OR (NEW.outcome='KALAH' AND b.losses_remaining>0))
  ) THEN RAISE(ABORT, 'KOIN_BATCH_QUOTA_CHANGED') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_round_apply_reservation
AFTER INSERT ON koin_rounds
BEGIN
  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  VALUES(
    lower(hex(randomblob(16))), NEW.user_id, NEW.id, 'ROUND_STAKE_RESERVED',
    -NEW.stake_units, NEW.stake_units, NEW.id||':reserve',
    json_object('policyScope',NEW.policy_scope,'policyVersion',NEW.policy_version),
    NEW.started_at
  );

  UPDATE koin_batches
  SET rounds_remaining=rounds_remaining-1,
      wins_remaining=wins_remaining-CASE WHEN NEW.outcome='MENANG' THEN 1 ELSE 0 END,
      losses_remaining=losses_remaining-CASE WHEN NEW.outcome='KALAH' THEN 1 ELSE 0 END,
      status=CASE WHEN rounds_remaining=1 THEN 'COMPLETED' ELSE status END,
      completed_at=CASE WHEN rounds_remaining=1 THEN NEW.started_at ELSE completed_at END
  WHERE id=NEW.batch_id AND NEW.distribution_mode='BATCH_QUOTA';
END;

CREATE TRIGGER IF NOT EXISTS koin_round_validate_settlement
BEFORE UPDATE ON koin_rounds
BEGIN
  SELECT CASE WHEN OLD.status<>'RUNNING' OR NEW.status<>'SETTLED'
    THEN RAISE(ABORT, 'KOIN_ROUND_TERMINAL_IMMUTABLE') END;
  SELECT CASE WHEN NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id
    OR NEW.market_symbol IS NOT OLD.market_symbol OR NEW.direction IS NOT OLD.direction
    OR NEW.stake_units IS NOT OLD.stake_units OR NEW.duration_seconds IS NOT OLD.duration_seconds
    OR NEW.policy_scope IS NOT OLD.policy_scope OR NEW.effective_winrate_bps IS NOT OLD.effective_winrate_bps
    OR NEW.policy_id IS NOT OLD.policy_id OR NEW.policy_version IS NOT OLD.policy_version
    OR NEW.global_policy_id IS NOT OLD.global_policy_id OR NEW.global_policy_version IS NOT OLD.global_policy_version
    OR NEW.user_policy_id IS NOT OLD.user_policy_id OR NEW.user_policy_version IS NOT OLD.user_policy_version
    OR NEW.distribution_mode IS NOT OLD.distribution_mode OR NEW.batch_id IS NOT OLD.batch_id
    OR NEW.outcome IS NOT OLD.outcome OR NEW.idempotency_key IS NOT OLD.idempotency_key
    OR NEW.request_hash IS NOT OLD.request_hash OR NEW.started_at IS NOT OLD.started_at
    OR NEW.completes_at IS NOT OLD.completes_at
    THEN RAISE(ABORT, 'KOIN_ROUND_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NEW.settled_at IS NULL OR NEW.settled_at<NEW.completes_at
    THEN RAISE(ABORT, 'KOIN_SETTLEMENT_TIMESTAMP_REQUIRED') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_wallets w WHERE w.user_id=NEW.user_id AND w.locked_units>=NEW.stake_units
  ) THEN RAISE(ABORT, 'KOIN_LOCKED_BALANCE_MISMATCH') END;
  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bps IS NULL OR NEW.payout_factor_bps NOT BETWEEN 89 AND 95
    OR NEW.profit_units<>CAST((NEW.stake_units*NEW.payout_factor_bps+99)/100 AS INTEGER)
    OR NEW.reward_units<>NEW.stake_units+NEW.profit_units
  ) THEN RAISE(ABORT, 'KOIN_WIN_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bps IS NOT NULL OR NEW.profit_units<>0 OR NEW.reward_units<>0
  ) THEN RAISE(ABORT, 'KOIN_LOSS_PAYOUT_INVALID') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_round_apply_settlement
AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED'
BEGIN
  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  VALUES(
    lower(hex(randomblob(16))), NEW.user_id, NEW.id,
    CASE WHEN NEW.outcome='MENANG' THEN 'ROUND_STAKE_RELEASED' ELSE 'ROUND_STAKE_CONSUMED' END,
    CASE WHEN NEW.outcome='MENANG' THEN NEW.stake_units ELSE 0 END,
    -NEW.stake_units, NEW.id||':settle-stake',
    json_object('outcome',NEW.outcome,'payoutFactorBps',NEW.payout_factor_bps),
    NEW.settled_at
  );

  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  SELECT lower(hex(randomblob(16))), NEW.user_id, NEW.id, 'ROUND_WIN_PROFIT',
    NEW.profit_units, 0, NEW.id||':settle-profit',
    json_object('payoutFactorBps',NEW.payout_factor_bps),
    NEW.settled_at WHERE NEW.outcome='MENANG';
END;


-- Wallet balances are projections of the append-only ledger, never mutable sources.
CREATE TRIGGER IF NOT EXISTS koin_wallets_validate_insert
BEFORE INSERT ON koin_wallets
BEGIN
  SELECT CASE WHEN NEW.available_units<>0 OR NEW.locked_units<>0
    THEN RAISE(ABORT, 'KOIN_WALLET_MUST_START_EMPTY') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_wallets_validate_update
BEFORE UPDATE ON koin_wallets
BEGIN
  SELECT CASE WHEN NEW.user_id IS NOT OLD.user_id
    THEN RAISE(ABORT, 'KOIN_WALLET_OWNER_IMMUTABLE') END;
  SELECT CASE WHEN NEW.available_units<>COALESCE((
      SELECT SUM(delta_available_units) FROM koin_ledger WHERE user_id=NEW.user_id
    ),0)
    OR NEW.locked_units<>COALESCE((
      SELECT SUM(delta_locked_units) FROM koin_ledger WHERE user_id=NEW.user_id
    ),0)
    THEN RAISE(ABORT, 'KOIN_WALLET_LEDGER_MISMATCH') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_wallets_no_delete
BEFORE DELETE ON koin_wallets BEGIN SELECT RAISE(ABORT, 'KOIN_WALLET_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS koin_ledger_validate_insert
BEFORE INSERT ON koin_ledger
BEGIN
  SELECT CASE WHEN
    COALESCE((SELECT SUM(delta_available_units) FROM koin_ledger WHERE user_id=NEW.user_id),0)
      + NEW.delta_available_units NOT BETWEEN 0 AND 9007199254740991
    OR COALESCE((SELECT SUM(delta_locked_units) FROM koin_ledger WHERE user_id=NEW.user_id),0)
      + NEW.delta_locked_units NOT BETWEEN 0 AND 9007199254740991
    THEN RAISE(ABORT, 'KOIN_LEDGER_BALANCE_OUT_OF_RANGE') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_wallets WHERE user_id=NEW.user_id
  ) THEN RAISE(ABORT, 'KOIN_WALLET_NOT_FOUND') END;
  SELECT CASE WHEN NEW.round_id IS NULL
    THEN RAISE(ABORT, 'KOIN_LEDGER_ROUND_REQUIRED') END;
  SELECT CASE WHEN NEW.event_type='ROUND_STAKE_RESERVED' AND NOT EXISTS (
    SELECT 1 FROM koin_rounds r WHERE r.id=NEW.round_id AND r.user_id=NEW.user_id
      AND r.status='RUNNING' AND NEW.event_key=r.id||':reserve'
      AND NEW.delta_available_units=-r.stake_units AND NEW.delta_locked_units=r.stake_units
  ) THEN RAISE(ABORT, 'KOIN_LEDGER_RESERVATION_INVALID') END;
  SELECT CASE WHEN NEW.event_type='ROUND_STAKE_RELEASED' AND NOT EXISTS (
    SELECT 1 FROM koin_rounds r WHERE r.id=NEW.round_id AND r.user_id=NEW.user_id
      AND r.status='SETTLED' AND r.outcome='MENANG' AND NEW.event_key=r.id||':settle-stake'
      AND NEW.delta_available_units=r.stake_units AND NEW.delta_locked_units=-r.stake_units
  ) THEN RAISE(ABORT, 'KOIN_LEDGER_RELEASE_INVALID') END;
  SELECT CASE WHEN NEW.event_type='ROUND_STAKE_CONSUMED' AND NOT EXISTS (
    SELECT 1 FROM koin_rounds r WHERE r.id=NEW.round_id AND r.user_id=NEW.user_id
      AND r.status='SETTLED' AND r.outcome='KALAH' AND NEW.event_key=r.id||':settle-stake'
      AND NEW.delta_available_units=0 AND NEW.delta_locked_units=-r.stake_units
  ) THEN RAISE(ABORT, 'KOIN_LEDGER_CONSUMPTION_INVALID') END;
  SELECT CASE WHEN NEW.event_type='ROUND_WIN_PROFIT' AND NOT EXISTS (
    SELECT 1 FROM koin_rounds r WHERE r.id=NEW.round_id AND r.user_id=NEW.user_id
      AND r.status='SETTLED' AND r.outcome='MENANG' AND NEW.event_key=r.id||':settle-profit'
      AND NEW.delta_available_units=r.profit_units AND NEW.delta_locked_units=0
      AND r.profit_units>0
  ) THEN RAISE(ABORT, 'KOIN_LEDGER_PROFIT_INVALID') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_ledger_apply_wallet
AFTER INSERT ON koin_ledger
BEGIN
  UPDATE koin_wallets
  SET available_units=(SELECT COALESCE(SUM(delta_available_units),0) FROM koin_ledger WHERE user_id=NEW.user_id),
      locked_units=(SELECT COALESCE(SUM(delta_locked_units),0) FROM koin_ledger WHERE user_id=NEW.user_id),
      updated_at=NEW.created_at
  WHERE user_id=NEW.user_id;
END;

CREATE TRIGGER IF NOT EXISTS koin_batches_validate_insert
BEFORE INSERT ON koin_batches
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_policies g
    WHERE g.id=NEW.global_policy_id AND g.scope='GLOBAL'
      AND g.distribution_mode='BATCH_QUOTA' AND g.batch_size=NEW.batch_size
      AND g.is_paused=0 AND g.is_enabled=1
  ) THEN RAISE(ABORT, 'KOIN_BATCH_GLOBAL_POLICY_INVALID') END;
  SELECT CASE WHEN NEW.scope='GLOBAL' AND (
    NEW.scope_key<>'GLOBAL' OR NEW.policy_id IS NOT NEW.global_policy_id
      OR NEW.user_policy_id IS NOT NULL
      OR NEW.target_winrate_bps<>(SELECT target_winrate_bps FROM koin_policies WHERE id=NEW.global_policy_id)
  ) THEN RAISE(ABORT, 'KOIN_BATCH_SCOPE_INVALID') END;
  SELECT CASE WHEN NEW.scope='PER_USER' AND NOT EXISTS (
    SELECT 1 FROM koin_policies p
    WHERE p.id=NEW.policy_id AND p.scope='PER_USER'
      AND p.target_user_id=NEW.scope_key AND p.id=NEW.user_policy_id
      AND p.is_enabled=1 AND p.target_winrate_bps=NEW.target_winrate_bps
      AND p.effective_at<=NEW.created_at AND (p.expires_at IS NULL OR p.expires_at>NEW.created_at)
  ) THEN RAISE(ABORT, 'KOIN_BATCH_USER_POLICY_INVALID') END;
  SELECT CASE WHEN NEW.rounds_remaining<>NEW.batch_size
    OR NEW.wins_remaining<>CAST((NEW.batch_size*NEW.target_winrate_bps+NEW.carry_in_bps)/10000 AS INTEGER)
    OR NEW.losses_remaining<>NEW.batch_size-NEW.wins_remaining
    OR NEW.carry_out_bps<>(NEW.batch_size*NEW.target_winrate_bps+NEW.carry_in_bps)%10000
    THEN RAISE(ABORT, 'KOIN_BATCH_INITIAL_QUOTA_INVALID') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_batches_validate_update
BEFORE UPDATE ON koin_batches
BEGIN
  SELECT CASE WHEN NEW.id IS NOT OLD.id OR NEW.scope IS NOT OLD.scope
    OR NEW.scope_key IS NOT OLD.scope_key OR NEW.policy_id IS NOT OLD.policy_id
    OR NEW.global_policy_id IS NOT OLD.global_policy_id OR NEW.user_policy_id IS NOT OLD.user_policy_id
    OR NEW.target_winrate_bps IS NOT OLD.target_winrate_bps OR NEW.batch_size IS NOT OLD.batch_size
    OR NEW.carry_in_bps IS NOT OLD.carry_in_bps OR NEW.carry_out_bps IS NOT OLD.carry_out_bps
    OR NEW.created_at IS NOT OLD.created_at
    THEN RAISE(ABORT, 'KOIN_BATCH_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN OLD.status<>'OPEN' THEN RAISE(ABORT, 'KOIN_BATCH_TERMINAL_IMMUTABLE') END;
  SELECT CASE WHEN NOT (
    (NEW.status='SUPERSEDED' AND NEW.rounds_remaining=OLD.rounds_remaining
      AND NEW.wins_remaining=OLD.wins_remaining AND NEW.losses_remaining=OLD.losses_remaining
      AND NEW.superseded_at IS NOT NULL AND NEW.completed_at IS OLD.completed_at)
    OR
    (NEW.status IN ('OPEN','COMPLETED') AND NEW.rounds_remaining=OLD.rounds_remaining-1
      AND ((NEW.wins_remaining=OLD.wins_remaining-1 AND NEW.losses_remaining=OLD.losses_remaining)
        OR (NEW.wins_remaining=OLD.wins_remaining AND NEW.losses_remaining=OLD.losses_remaining-1))
      AND ((NEW.rounds_remaining=0 AND NEW.status='COMPLETED' AND NEW.completed_at IS NOT NULL)
        OR (NEW.rounds_remaining>0 AND NEW.status='OPEN' AND NEW.completed_at IS OLD.completed_at))
      AND NEW.superseded_at IS NULL)
  ) THEN RAISE(ABORT, 'KOIN_BATCH_TRANSITION_INVALID') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_batches_no_delete
BEFORE DELETE ON koin_batches BEGIN SELECT RAISE(ABORT, 'KOIN_BATCH_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_no_delete
BEFORE DELETE ON koin_rounds BEGIN SELECT RAISE(ABORT, 'KOIN_ROUND_IMMUTABLE'); END;

CREATE TRIGGER IF NOT EXISTS koin_policy_validate_insert
BEFORE INSERT ON koin_policies
BEGIN
  SELECT CASE WHEN NEW.version<>COALESCE((
    SELECT MAX(version) FROM koin_policies
    WHERE scope=NEW.scope AND target_user_id IS NEW.target_user_id
  ),0)+1 THEN RAISE(ABORT, 'KOIN_POLICY_VERSION_NOT_SEQUENTIAL') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_policy_audit_validate_insert
BEFORE INSERT ON koin_policy_audit
BEGIN
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_policies p WHERE p.id=NEW.policy_id
      AND p.scope=NEW.scope AND p.target_user_id IS NEW.target_user_id
      AND p.version=NEW.policy_version AND p.actor_user_id=NEW.actor_user_id
      AND p.reason=NEW.reason
  ) THEN RAISE(ABORT, 'KOIN_POLICY_AUDIT_POLICY_MISMATCH') END;
END;
