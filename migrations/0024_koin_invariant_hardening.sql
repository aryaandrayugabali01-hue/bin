-- BINER v1.1 Koin: payout scale, immutable policy snapshot and terminal settlement hardening.
-- Additive forward migration. Never removes legacy history or earlier migrations.

CREATE UNIQUE INDEX IF NOT EXISTS koin_policy_audit_request_unique
ON koin_policy_audit(request_id) WHERE request_id IS NOT NULL;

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
    NEW.payout_factor_bps NOT BETWEEN 8900 AND 9500 OR NEW.payout_factor_bps%100<>0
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
    NEW.payout_factor_bps NOT BETWEEN 8900 AND 9500 OR NEW.payout_factor_bps%100<>0
    OR NEW.profit_units<>CAST((NEW.stake_units*NEW.payout_factor_bps+9999)/10000 AS INTEGER)
    OR NEW.reward_units<>NEW.stake_units+NEW.profit_units
  ) THEN RAISE(ABORT,'KOIN_WIN_PAYOUT_INVALID') END;
  SELECT CASE WHEN NEW.outcome='KALAH' AND (
    NEW.payout_factor_bps IS NOT NULL OR NEW.profit_units<>0 OR NEW.reward_units<>0
  ) THEN RAISE(ABORT,'KOIN_LOSS_PAYOUT_INVALID') END;
END;

CREATE TRIGGER IF NOT EXISTS koin_round_notification_created
AFTER INSERT ON koin_rounds
BEGIN
  INSERT OR IGNORE INTO user_notifications(id,user_id,title,body,type,reference_type,reference_id,dedupe_key)
  VALUES(lower(hex(randomblob(16))),NEW.user_id,'Ronde Diterima',
    'Ronde Koin Anda telah diterima. Saldo Koin dikunci sesuai modal ronde.',
    'info','KOIN_ROUND',NEW.id,'koin-round-created:'||NEW.id);
END;

CREATE TRIGGER IF NOT EXISTS koin_round_notification_settled
AFTER UPDATE OF status ON koin_rounds
WHEN OLD.status='RUNNING' AND NEW.status='SETTLED'
BEGIN
  INSERT OR IGNORE INTO user_notifications(id,user_id,title,body,type,reference_type,reference_id,dedupe_key)
  VALUES(lower(hex(randomblob(16))),NEW.user_id,
    CASE WHEN NEW.outcome='MENANG' THEN 'Ronde Menang' ELSE 'Ronde Kalah' END,
    CASE WHEN NEW.outcome='MENANG'
      THEN 'Ronde selesai. Modal dan nilai kemenangan telah ditambahkan ke Koin tersedia.'
      ELSE 'Ronde selesai. Seluruh modal ronde telah digunakan.' END,
    CASE WHEN NEW.outcome='MENANG' THEN 'success' ELSE 'warning' END,
    'KOIN_ROUND',NEW.id,'koin-round-settled:'||NEW.id);
END;
