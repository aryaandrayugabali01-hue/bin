-- BINER v1.1 ZIP payout correction.
-- Migration 0028 is already applied in production; do not rewrite it.
-- This migration tightens new round snapshots and new settlement validation
-- while preserving historical SETTLED rows and their original payout values.

DROP TRIGGER IF EXISTS koin_round_probability_only;
CREATE TRIGGER koin_round_probability_only
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.distribution_mode <> 'PROBABILITY'
      OR NEW.batch_id IS NOT NULL
      OR NEW.batch_position IS NOT NULL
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
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.min_total_multiplier_bp') IS NOT 18900
      OR json_extract(NEW.policy_snapshot_json, '$.payout_rule.max_total_multiplier_bp') IS NOT 19500
    THEN RAISE(ABORT, 'KOIN_ROUND_PAYOUT_SNAPSHOT_INVALID')
  END;
END;

DROP TRIGGER IF EXISTS koin_round_validate_settlement;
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
