-- BINER v1.1: explicit one-time, owner-audited initial Koin allocation.
-- No default amount, no bulk operation, no cash/top-up path.
-- Rebuild the append-only Koin ledger to admit one non-round INITIAL_ALLOCATION event.

DROP TRIGGER IF EXISTS koin_round_apply_reservation;
DROP TRIGGER IF EXISTS koin_round_apply_settlement;
DROP TRIGGER IF EXISTS koin_wallets_validate_update;
DROP TRIGGER IF EXISTS koin_ledger_no_update;
DROP TRIGGER IF EXISTS koin_ledger_no_delete;
DROP TRIGGER IF EXISTS koin_ledger_validate_insert;
DROP TRIGGER IF EXISTS koin_ledger_apply_wallet;

ALTER TABLE koin_ledger RENAME TO koin_ledger_v1;

CREATE TABLE koin_ledger (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  round_id TEXT REFERENCES koin_rounds(id) ON DELETE RESTRICT,
  event_type TEXT NOT NULL CHECK(event_type IN (
    'INITIAL_ALLOCATION',
    'ROUND_STAKE_RESERVED',
    'ROUND_STAKE_RELEASED',
    'ROUND_WIN_PROFIT',
    'ROUND_STAKE_CONSUMED'
  )),
  delta_available_units INTEGER NOT NULL,
  delta_locked_units INTEGER NOT NULL,
  event_key TEXT NOT NULL UNIQUE,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  actor_user_id TEXT REFERENCES users(id) ON DELETE RESTRICT,
  reason TEXT,
  request_id TEXT UNIQUE,
  CHECK (
    (event_type='INITIAL_ALLOCATION'
      AND round_id IS NULL
      AND actor_user_id IS NOT NULL
      AND length(trim(COALESCE(reason,''))) BETWEEN 5 AND 1000
      AND length(trim(COALESCE(request_id,''))) BETWEEN 8 AND 128
      AND delta_available_units>0
      AND delta_locked_units=0)
    OR
    (event_type<>'INITIAL_ALLOCATION'
      AND round_id IS NOT NULL
      AND actor_user_id IS NULL
      AND reason IS NULL
      AND request_id IS NULL)
  )
);

INSERT INTO koin_ledger (
  id,user_id,round_id,event_type,delta_available_units,delta_locked_units,
  event_key,metadata_json,created_at,actor_user_id,reason,request_id
)
SELECT
  id,user_id,round_id,event_type,delta_available_units,delta_locked_units,
  event_key,metadata_json,created_at,NULL,NULL,NULL
FROM koin_ledger_v1;

DROP TABLE koin_ledger_v1;

CREATE INDEX koin_ledger_user_created_idx
ON koin_ledger(user_id, created_at DESC);

CREATE UNIQUE INDEX koin_one_initial_allocation_per_user
ON koin_ledger(user_id)
WHERE event_type='INITIAL_ALLOCATION';

CREATE UNIQUE INDEX koin_allocation_request_id_unique
ON koin_ledger(request_id)
WHERE request_id IS NOT NULL;

CREATE TRIGGER koin_ledger_no_update
BEFORE UPDATE ON koin_ledger BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE');
END;

CREATE TRIGGER koin_ledger_no_delete
BEFORE DELETE ON koin_ledger BEGIN
  SELECT RAISE(ABORT, 'KOIN_LEDGER_IMMUTABLE');
END;

CREATE TRIGGER koin_ledger_validate_insert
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

  SELECT CASE WHEN NEW.event_type='INITIAL_ALLOCATION' AND (
    NEW.round_id IS NOT NULL
    OR NEW.delta_available_units<=0
    OR NEW.delta_locked_units<>0
    OR NEW.event_key<>'initial-allocation:'||NEW.user_id
    OR NEW.actor_user_id IS NULL
    OR length(trim(COALESCE(NEW.reason,''))) NOT BETWEEN 5 AND 1000
    OR length(trim(COALESCE(NEW.request_id,''))) NOT BETWEEN 8 AND 128
    OR NOT EXISTS (
      SELECT 1 FROM users actor
      WHERE actor.id=NEW.actor_user_id AND actor.role='owner' AND actor.status='ACTIVE'
    )
    OR NOT EXISTS (
      SELECT 1 FROM users target
      WHERE target.id=NEW.user_id AND target.role='user' AND target.status='ACTIVE'
    )
  ) THEN RAISE(ABORT, 'KOIN_INITIAL_ALLOCATION_INVALID') END;

  SELECT CASE WHEN NEW.event_type<>'INITIAL_ALLOCATION' AND NEW.round_id IS NULL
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

CREATE TRIGGER koin_ledger_apply_wallet
AFTER INSERT ON koin_ledger
BEGIN
  UPDATE koin_wallets
  SET available_units=(SELECT COALESCE(SUM(delta_available_units),0) FROM koin_ledger WHERE user_id=NEW.user_id),
      locked_units=(SELECT COALESCE(SUM(delta_locked_units),0) FROM koin_ledger WHERE user_id=NEW.user_id),
      updated_at=NEW.created_at
  WHERE user_id=NEW.user_id;
END;

CREATE TRIGGER koin_wallets_validate_update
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

CREATE TRIGGER koin_round_apply_reservation
AFTER INSERT ON koin_rounds
BEGIN
  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  VALUES(
    lower(hex(randomblob(16))),NEW.user_id,NEW.id,'ROUND_STAKE_RESERVED',
    -NEW.stake_units,NEW.stake_units,NEW.id||':reserve',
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

CREATE TRIGGER koin_round_apply_settlement
AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED'
BEGIN
  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  VALUES(
    lower(hex(randomblob(16))),NEW.user_id,NEW.id,
    CASE WHEN NEW.outcome='MENANG' THEN 'ROUND_STAKE_RELEASED' ELSE 'ROUND_STAKE_CONSUMED' END,
    CASE WHEN NEW.outcome='MENANG' THEN NEW.stake_units ELSE 0 END,
    -NEW.stake_units,NEW.id||':settle-stake',
    json_object('outcome',NEW.outcome,'payoutFactorBps',NEW.payout_factor_bps),
    NEW.settled_at
  );

  INSERT INTO koin_ledger(id,user_id,round_id,event_type,delta_available_units,delta_locked_units,event_key,metadata_json,created_at)
  SELECT lower(hex(randomblob(16))),NEW.user_id,NEW.id,'ROUND_WIN_PROFIT',
    NEW.profit_units,0,NEW.id||':settle-profit',
    json_object('payoutFactorBps',NEW.payout_factor_bps),
    NEW.settled_at WHERE NEW.outcome='MENANG';
END;

-- Repair the NULL semantics: NULL NOT BETWEEN evaluates to NULL in SQLite.
DROP TRIGGER IF EXISTS koin_round_validate_insert;
CREATE TRIGGER koin_round_validate_insert
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.status<>'RUNNING' OR NEW.settled_at IS NOT NULL
    OR NEW.stake_units>90071992547409 OR NEW.profit_units<0 OR NEW.reward_units<0
    OR NEW.completes_at<=NEW.started_at
    OR length(trim(NEW.idempotency_key))=0 OR length(trim(NEW.request_hash))=0
    THEN RAISE(ABORT,'KOIN_ROUND_INITIAL_STATE_INVALID') END;

  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_wallets w
    WHERE w.user_id=NEW.user_id AND w.available_units>=NEW.stake_units
  ) THEN RAISE(ABORT,'KOIN_INSUFFICIENT_BALANCE') END;

  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_policies g
    WHERE g.id=NEW.global_policy_id AND g.scope='GLOBAL' AND g.target_user_id IS NULL
      AND g.version=NEW.global_policy_version AND g.is_enabled=1 AND g.is_paused=0
      AND g.effective_at<=NEW.started_at AND (g.expires_at IS NULL OR g.expires_at>NEW.started_at)
      AND g.distribution_mode=NEW.distribution_mode
  ) THEN RAISE(ABORT,'KOIN_GLOBAL_POLICY_STALE_OR_PAUSED') END;

  SELECT CASE WHEN (
    SELECT id FROM koin_policies WHERE scope='GLOBAL' AND target_user_id IS NULL
      AND effective_at<=NEW.started_at ORDER BY effective_at DESC,version DESC LIMIT 1
  ) IS NOT NEW.global_policy_id THEN RAISE(ABORT,'KOIN_GLOBAL_POLICY_CHANGED') END;

  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND NOT EXISTS (
    SELECT 1 FROM koin_policies p WHERE p.id=NEW.user_policy_id
      AND p.scope='PER_USER' AND p.target_user_id=NEW.user_id
      AND p.version=NEW.user_policy_version AND p.is_enabled=1
      AND p.effective_at<=NEW.started_at AND (p.expires_at IS NULL OR p.expires_at>NEW.started_at)
  ) THEN RAISE(ABORT,'KOIN_USER_POLICY_INACTIVE') END;

  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND (
    SELECT id FROM koin_policies WHERE scope='PER_USER' AND target_user_id=NEW.user_id
      AND effective_at<=NEW.started_at ORDER BY effective_at DESC,version DESC LIMIT 1
  ) IS NOT NEW.user_policy_id THEN RAISE(ABORT,'KOIN_USER_POLICY_CHANGED') END;

  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND EXISTS (
    SELECT 1 FROM koin_policies p WHERE p.scope='PER_USER' AND p.target_user_id=NEW.user_id
      AND p.is_enabled=1 AND p.effective_at<=NEW.started_at
      AND (p.expires_at IS NULL OR p.expires_at>NEW.started_at)
      AND p.id=(SELECT p2.id FROM koin_policies p2
        WHERE p2.scope='PER_USER' AND p2.target_user_id=NEW.user_id AND p2.effective_at<=NEW.started_at
        ORDER BY p2.effective_at DESC,p2.version DESC LIMIT 1)
  ) THEN RAISE(ABORT,'KOIN_USER_POLICY_REQUIRED') END;

  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND (
    NEW.policy_id IS NOT NEW.global_policy_id OR NEW.policy_version<>NEW.global_policy_version
    OR NEW.user_policy_id IS NOT NULL OR NEW.user_policy_version IS NOT NULL
  ) THEN RAISE(ABORT,'KOIN_POLICY_SCOPE_MISMATCH') END;

  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND (
    NEW.policy_id IS NOT NEW.user_policy_id OR NEW.policy_version<>NEW.user_policy_version
  ) THEN RAISE(ABORT,'KOIN_POLICY_SCOPE_MISMATCH') END;

  SELECT CASE WHEN NEW.policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.policy_id
  ) THEN RAISE(ABORT,'KOIN_POLICY_VERSION_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.global_policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.global_policy_id
  ) THEN RAISE(ABORT,'KOIN_GLOBAL_VERSION_SNAPSHOT_MISMATCH') END;
  SELECT CASE WHEN NEW.user_policy_version IS NOT (
    SELECT version FROM koin_policies WHERE id=NEW.user_policy_id
  ) THEN RAISE(ABORT,'KOIN_USER_VERSION_SNAPSHOT_MISMATCH') END;

  SELECT CASE WHEN NEW.effective_winrate_bps IS NOT (
    SELECT target_winrate_bps FROM koin_policies WHERE id=NEW.policy_id
  ) THEN RAISE(ABORT,'KOIN_WINRATE_SNAPSHOT_MISMATCH') END;

  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bps IS NULL OR NEW.payout_factor_bps NOT BETWEEN 8900 AND 9500
    OR NEW.payout_factor_bps%100<>0
    OR NEW.profit_units<>CAST((NEW.stake_units*NEW.payout_factor_bps+9999)/10000 AS INTEGER)
    OR NEW.reward_units<>NEW.stake_units+NEW.profit_units
  ) THEN RAISE(ABORT,'KOIN_WIN_PAYOUT_INVALID') END;

  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bps IS NOT NULL OR NEW.profit_units<>0 OR NEW.reward_units<>0
  ) THEN RAISE(ABORT,'KOIN_LOSS_PAYOUT_INVALID') END;

  SELECT CASE WHEN NEW.distribution_mode='BATCH_QUOTA' AND NOT EXISTS (
    SELECT 1 FROM koin_batches b
    WHERE b.id=NEW.batch_id AND b.status='OPEN' AND b.scope=NEW.policy_scope
      AND b.scope_key=CASE WHEN NEW.policy_scope='GLOBAL' THEN 'GLOBAL' ELSE NEW.user_id END
      AND b.policy_id=NEW.policy_id AND b.global_policy_id=NEW.global_policy_id
      AND b.user_policy_id IS NEW.user_policy_id
      AND b.target_winrate_bps=NEW.effective_winrate_bps
      AND b.batch_size=(SELECT batch_size FROM koin_policies WHERE id=NEW.global_policy_id)
      AND b.rounds_remaining=NEW.batch_slots_before
      AND b.wins_remaining=NEW.batch_wins_before
      AND b.losses_remaining=NEW.batch_losses_before
      AND b.rounds_remaining>0
      AND ((NEW.outcome='MENANG' AND b.wins_remaining>0)
        OR (NEW.outcome='KALAH' AND b.losses_remaining>0))
  ) THEN RAISE(ABORT,'KOIN_BATCH_QUOTA_CHANGED') END;

  SELECT CASE WHEN NEW.distribution_mode='PROBABILITY' AND (
    NEW.batch_id IS NOT NULL OR NEW.batch_slots_before IS NOT NULL
    OR NEW.batch_wins_before IS NOT NULL OR NEW.batch_losses_before IS NOT NULL
  ) THEN RAISE(ABORT,'KOIN_BATCH_SNAPSHOT_INVALID') END;
END;

DROP TRIGGER IF EXISTS koin_round_validate_settlement;
CREATE TRIGGER koin_round_validate_settlement
BEFORE UPDATE ON koin_rounds
BEGIN
  SELECT CASE WHEN OLD.status<>'RUNNING' OR NEW.status<>'SETTLED'
    THEN RAISE(ABORT,'KOIN_ROUND_TERMINAL_IMMUTABLE') END;
  SELECT CASE WHEN
    NEW.id IS NOT OLD.id OR NEW.user_id IS NOT OLD.user_id
    OR NEW.market_symbol IS NOT OLD.market_symbol OR NEW.direction IS NOT OLD.direction
    OR NEW.stake_units IS NOT OLD.stake_units OR NEW.duration_seconds IS NOT OLD.duration_seconds
    OR NEW.policy_scope IS NOT OLD.policy_scope OR NEW.effective_winrate_bps IS NOT OLD.effective_winrate_bps
    OR NEW.policy_id IS NOT OLD.policy_id OR NEW.policy_version IS NOT OLD.policy_version
    OR NEW.global_policy_id IS NOT OLD.global_policy_id OR NEW.global_policy_version IS NOT OLD.global_policy_version
    OR NEW.user_policy_id IS NOT OLD.user_policy_id OR NEW.user_policy_version IS NOT OLD.user_policy_version
    OR NEW.distribution_mode IS NOT OLD.distribution_mode OR NEW.batch_id IS NOT OLD.batch_id
    OR NEW.batch_slots_before IS NOT OLD.batch_slots_before
    OR NEW.batch_wins_before IS NOT OLD.batch_wins_before
    OR NEW.batch_losses_before IS NOT OLD.batch_losses_before
    OR NEW.outcome IS NOT OLD.outcome OR NEW.payout_factor_bps IS NOT OLD.payout_factor_bps
    OR NEW.profit_units IS NOT OLD.profit_units OR NEW.reward_units IS NOT OLD.reward_units
    OR NEW.idempotency_key IS NOT OLD.idempotency_key OR NEW.request_hash IS NOT OLD.request_hash
    OR NEW.started_at IS NOT OLD.started_at OR NEW.completes_at IS NOT OLD.completes_at
    THEN RAISE(ABORT,'KOIN_ROUND_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NEW.settled_at IS NULL OR NEW.settled_at<NEW.completes_at
    THEN RAISE(ABORT,'KOIN_SETTLEMENT_TIMESTAMP_REQUIRED') END;
  SELECT CASE WHEN NOT EXISTS (
    SELECT 1 FROM koin_wallets w WHERE w.user_id=NEW.user_id AND w.locked_units>=NEW.stake_units
  ) THEN RAISE(ABORT,'KOIN_LOCKED_BALANCE_MISMATCH') END;
  SELECT CASE WHEN NEW.outcome='MENANG' AND (
    NEW.payout_factor_bps IS NULL OR NEW.payout_factor_bps NOT BETWEEN 8900 AND 9500
    OR NEW.payout_factor_bps%100<>0
    OR NEW.profit_units<>CAST((NEW.stake_units*NEW.payout_factor_bps+9999)/10000 AS INTEGER)
    OR NEW.reward_units<>NEW.stake_units+NEW.profit_units
  ) THEN RAISE(ABORT,'KOIN_WIN_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bps IS NOT NULL OR NEW.profit_units<>0 OR NEW.reward_units<>0
  ) THEN RAISE(ABORT,'KOIN_LOSS_PAYOUT_INVALID') END;
END;
