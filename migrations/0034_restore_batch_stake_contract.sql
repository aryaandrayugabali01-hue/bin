-- BINER v1.1 ZIP final contract restoration after historical 0033 retirement.
-- Active contract: PROBABILITY and BATCH_QUOTA, separate Global / Per User allocation scopes,
-- Per User overrides Winrate only, payout profit factor 89..95 (total payout 1.89x..1.95x).
-- Stake min/max intentionally remain unspecified by the ZIP; positive amount and account balance apply.

DROP TRIGGER IF EXISTS koin_policy_config_only_winrate;
DROP TRIGGER IF EXISTS koin_policy_distribution_probability_only;
DROP TRIGGER IF EXISTS koin_policy_batches_retired_insert;
DROP TRIGGER IF EXISTS koin_policy_batches_retired_update;
DROP TRIGGER IF EXISTS koin_round_probability_only;
DROP TRIGGER IF EXISTS koin_round_validate_stake_bounds;
DROP TRIGGER IF EXISTS koin_round_validate_settlement;

CREATE TRIGGER koin_policy_distribution_contract
BEFORE INSERT ON koin_policy_versions
BEGIN
  SELECT CASE
    WHEN NEW.scope='GLOBAL' AND (
      NEW.distribution_mode IS NULL OR NEW.distribution_mode NOT IN ('PROBABILITY','BATCH_QUOTA')
      OR (NEW.distribution_mode='PROBABILITY' AND NEW.batch_size IS NOT NULL)
      OR (NEW.distribution_mode='BATCH_QUOTA' AND (NEW.batch_size IS NULL OR NEW.batch_size NOT BETWEEN 2 AND 10000))
    ) THEN RAISE(ABORT,'KOIN_GLOBAL_DISTRIBUTION_CONFIG_INVALID')
  END;
  SELECT CASE
    WHEN NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL)
    THEN RAISE(ABORT,'KOIN_PER_USER_DISTRIBUTION_INHERITS_GLOBAL')
  END;
END;

CREATE TRIGGER koin_policy_batch_validate_insert
BEFORE INSERT ON koin_policy_batches
BEGIN
  SELECT CASE WHEN NEW.rounds_allocated<>0 OR NEW.wins_allocated<>0 OR NEW.status<>'OPEN' OR NEW.closed_at IS NOT NULL
    THEN RAISE(ABORT,'KOIN_BATCH_INITIAL_STATE_INVALID') END;
  SELECT CASE WHEN NEW.quota_remainder_numerator <> ((NEW.batch_size * NEW.target_winrate_bp) % 10000)
    OR NEW.quota_wins <> ((NEW.batch_size * NEW.target_winrate_bp) / 10000) + NEW.quota_rounding_adjustment
    OR NEW.quota_rounding_adjustment NOT IN (0,1)
    OR (NEW.quota_remainder_numerator=0 AND NEW.quota_rounding_adjustment<>0)
    THEN RAISE(ABORT,'KOIN_BATCH_QUOTA_FORMULA_INVALID') END;
  SELECT CASE WHEN NEW.policy_scope='GLOBAL' AND (NEW.target_user_id IS NOT NULL OR NEW.user_policy_version IS NOT NULL)
    THEN RAISE(ABORT,'KOIN_BATCH_GLOBAL_SCOPE_INVALID') END;
  SELECT CASE WHEN NEW.policy_scope='PER_USER' AND (NEW.target_user_id IS NULL OR NEW.user_policy_version IS NULL)
    THEN RAISE(ABORT,'KOIN_BATCH_USER_SCOPE_INVALID') END;
END;

CREATE TRIGGER koin_policy_batch_validate_update
BEFORE UPDATE ON koin_policy_batches
BEGIN
  SELECT CASE WHEN OLD.status<>'OPEN'
    THEN RAISE(ABORT,'KOIN_BATCH_CLOSED_IMMUTABLE') END;
  SELECT CASE WHEN
    NEW.id IS NOT OLD.id OR NEW.scope_key IS NOT OLD.scope_key
    OR NEW.policy_scope IS NOT OLD.policy_scope OR NEW.target_user_id IS NOT OLD.target_user_id
    OR NEW.global_policy_version IS NOT OLD.global_policy_version
    OR NEW.user_policy_version IS NOT OLD.user_policy_version
    OR NEW.target_winrate_bp IS NOT OLD.target_winrate_bp OR NEW.batch_size IS NOT OLD.batch_size
    OR NEW.quota_wins IS NOT OLD.quota_wins OR NEW.quota_remainder_numerator IS NOT OLD.quota_remainder_numerator
    OR NEW.quota_rounding_adjustment IS NOT OLD.quota_rounding_adjustment
    OR NEW.created_at IS NOT OLD.created_at
    THEN RAISE(ABORT,'KOIN_BATCH_SNAPSHOT_IMMUTABLE') END;
  SELECT CASE WHEN NOT (
    (NEW.rounds_allocated=OLD.rounds_allocated+1
      AND NEW.wins_allocated IN (OLD.wins_allocated,OLD.wins_allocated+1)
      AND NEW.status=CASE WHEN OLD.rounds_allocated+1=OLD.batch_size THEN 'CLOSED' ELSE 'OPEN' END
      AND ((OLD.rounds_allocated+1=OLD.batch_size AND NEW.closed_at IS NOT NULL)
        OR (OLD.rounds_allocated+1<OLD.batch_size AND NEW.closed_at IS NULL)))
    OR
    (NEW.rounds_allocated=OLD.rounds_allocated AND NEW.wins_allocated=OLD.wins_allocated
      AND NEW.status IN ('PARTIAL','CLOSED') AND NEW.closed_at IS NOT NULL)
  ) THEN RAISE(ABORT,'KOIN_BATCH_COUNTER_TRANSITION_INVALID') END;
  SELECT CASE WHEN NEW.rounds_allocated>OLD.batch_size OR NEW.wins_allocated>NEW.quota_wins
    THEN RAISE(ABORT,'KOIN_BATCH_COUNTER_OUT_OF_RANGE') END;
END;

CREATE UNIQUE INDEX IF NOT EXISTS uq_koin_rounds_batch_position
  ON koin_rounds(batch_id,batch_position) WHERE batch_id IS NOT NULL;

CREATE TRIGGER koin_round_distribution_contract
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE WHEN NEW.distribution_mode='PROBABILITY'
    AND (NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL)
    THEN RAISE(ABORT,'KOIN_PROBABILITY_BATCH_FIELDS_INVALID') END;
  SELECT CASE WHEN NEW.distribution_mode='BATCH_QUOTA' AND NOT EXISTS (
    SELECT 1 FROM koin_policy_batches b
    WHERE b.id=NEW.batch_id AND b.status='OPEN'
      AND b.rounds_allocated+1=NEW.batch_position
      AND b.rounds_allocated<b.batch_size
      AND b.policy_scope=NEW.policy_scope
      AND b.target_user_id IS NEW.target_user_id
      AND b.global_policy_version=NEW.global_policy_version
      AND b.user_policy_version IS NEW.user_policy_version
      AND b.target_winrate_bp=NEW.effective_winrate_bp
      AND b.batch_size=CAST(json_extract(NEW.policy_snapshot_json,'$.batch.batch_size') AS INTEGER)
      AND json_extract(NEW.policy_snapshot_json,'$.batch.id')=b.id
      AND json_extract(NEW.policy_snapshot_json,'$.batch.position')=NEW.batch_position
      AND json_extract(NEW.policy_snapshot_json,'$.batch.quota_wins')=b.quota_wins
  ) THEN RAISE(ABORT,'KOIN_BATCH_POSITION_CONFLICT') END;
  SELECT CASE WHEN NEW.distribution_mode='BATCH_QUOTA' AND NEW.planned_outcome='MENANG' AND NOT EXISTS (
    SELECT 1 FROM koin_policy_batches b WHERE b.id=NEW.batch_id AND b.wins_allocated<b.quota_wins
  ) THEN RAISE(ABORT,'KOIN_BATCH_QUOTA_EXHAUSTED') END;
  SELECT CASE WHEN NEW.distribution_mode='BATCH_QUOTA' AND NEW.planned_outcome='KALAH' AND NOT EXISTS (
    SELECT 1 FROM koin_policy_batches b
    WHERE b.id=NEW.batch_id AND (b.batch_size-b.rounds_allocated)>(b.quota_wins-b.wins_allocated)
  ) THEN RAISE(ABORT,'KOIN_BATCH_QUOTA_EXHAUSTED') END;
  SELECT CASE WHEN NEW.distribution_mode NOT IN ('PROBABILITY','BATCH_QUOTA')
    THEN RAISE(ABORT,'KOIN_ROUND_DISTRIBUTION_MODE_INVALID') END;
  SELECT CASE WHEN NEW.payout_factor_bp IS NOT NULL
      OR NEW.win_profit_percent IS NOT NULL OR NEW.total_multiplier_bp IS NOT NULL
      OR NEW.win_amount_cents<>0 OR NEW.total_payout_cents<>0
    THEN RAISE(ABORT,'KOIN_ROUND_PAYOUT_MUST_BE_SETTLED_BY_SYSTEM') END;
  SELECT CASE WHEN json_extract(NEW.policy_snapshot_json,'$.distribution_mode') IS NOT NEW.distribution_mode
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.mode') IS NOT 'RANDOM_PER_WIN'
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.includes_stake') IS NOT 1
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.min_profit_percent') IS NOT 89
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.max_profit_percent') IS NOT 95
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.min_total_multiplier_bp') IS NOT 18900
      OR json_extract(NEW.policy_snapshot_json,'$.payout_rule.max_total_multiplier_bp') IS NOT 19500
    THEN RAISE(ABORT,'KOIN_ROUND_PAYOUT_SNAPSHOT_INVALID') END;
END;

CREATE TRIGGER koin_round_batch_allocate
AFTER INSERT ON koin_rounds
WHEN NEW.distribution_mode='BATCH_QUOTA'
BEGIN
  UPDATE koin_policy_batches
  SET rounds_allocated=rounds_allocated+1,
      wins_allocated=wins_allocated+CASE WHEN NEW.planned_outcome='MENANG' THEN 1 ELSE 0 END,
      status=CASE WHEN rounds_allocated+1=batch_size THEN 'CLOSED' ELSE 'OPEN' END,
      closed_at=CASE WHEN rounds_allocated+1=batch_size THEN NEW.created_at ELSE NULL END
  WHERE id=NEW.batch_id AND status='OPEN';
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
    OR NEW.batch_id IS NOT OLD.batch_id OR NEW.batch_position IS NOT OLD.batch_position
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
    OR NEW.win_profit_percent NOT BETWEEN 89 AND 95
    OR NEW.total_multiplier_bp IS NULL
    OR NEW.total_multiplier_bp <> 10000 + (NEW.win_profit_percent * 100)
    OR NEW.total_multiplier_bp NOT BETWEEN 18900 AND 19500
    OR NEW.win_amount_cents <> CAST((OLD.stake_cents * NEW.win_profit_percent + 99) / 100 AS INTEGER)
    OR NEW.total_payout_cents <> OLD.stake_cents + NEW.win_amount_cents
    OR NEW.total_payout_cents <> CAST((OLD.stake_cents * NEW.total_multiplier_bp + 9999) / 10000 AS INTEGER)
  ) THEN RAISE(ABORT, 'KOIN_WIN_PAYOUT_INVALID') END;
END;
