-- BINER v1.1: persist the exact effective policy identity and timestamps on every round.
PRAGMA foreign_keys = ON;

ALTER TABLE koin_rounds ADD COLUMN policy_effective_at TEXT;
ALTER TABLE koin_rounds ADD COLUMN global_policy_effective_at TEXT;
ALTER TABLE koin_rounds ADD COLUMN global_policy_id TEXT REFERENCES koin_policies(id) ON DELETE RESTRICT;
ALTER TABLE koin_rounds ADD COLUMN user_policy_id TEXT REFERENCES koin_policies(id) ON DELETE RESTRICT;

-- Every newly accepted round must have complete Global and selected-policy provenance.
CREATE TRIGGER IF NOT EXISTS koin_round_policy_snapshot_required
BEFORE INSERT ON koin_rounds
WHEN NEW.policy_effective_at IS NULL
  OR NEW.global_policy_effective_at IS NULL
  OR NEW.global_policy_id IS NULL
  OR NOT EXISTS (
    SELECT 1 FROM koin_policies g
    WHERE g.id=NEW.global_policy_id AND g.scope='GLOBAL'
      AND g.version=NEW.global_policy_version
      AND g.effective_at=NEW.global_policy_effective_at
  )
  OR (NEW.policy_scope='GLOBAL' AND (
    NEW.user_policy_id IS NOT NULL OR NEW.user_policy_version IS NOT NULL
    OR NEW.policy_effective_at<>NEW.global_policy_effective_at
    OR NEW.policy_version<>NEW.global_policy_version
  ))
  OR (NEW.policy_scope='PER_USER' AND (
    NEW.user_policy_id IS NULL OR NEW.user_policy_version IS NULL
    OR NOT EXISTS (
      SELECT 1 FROM koin_policies p
      WHERE p.id=NEW.user_policy_id AND p.scope='PER_USER'
        AND p.target_user_id=NEW.user_id
        AND p.version=NEW.user_policy_version
        AND p.effective_at=NEW.policy_effective_at
    )
  ))
BEGIN
  SELECT RAISE(ABORT, 'Koin round requires a complete immutable policy snapshot');
END;

-- Extend the existing immutable-terms guard to include the policy identity and effective timestamps.
DROP TRIGGER IF EXISTS koin_round_terms_immutable;
CREATE TRIGGER IF NOT EXISTS koin_round_terms_immutable
BEFORE UPDATE OF user_id,symbol,direction,stake_minor,duration_seconds,starts_at,ends_at,
  policy_scope,effective_winrate_bp,policy_version,global_policy_version,user_policy_version,
  policy_effective_at,global_policy_effective_at,global_policy_id,user_policy_id,
  distribution_mode,batch_id,batch_slot,planned_outcome,planned_factor_bp,planned_win_minor,idempotency_key
ON koin_rounds
BEGIN
  SELECT RAISE(ABORT, 'Koin round terms and policy snapshot are immutable');
END;

CREATE INDEX IF NOT EXISTS idx_koin_rounds_global_policy_snapshot
  ON koin_rounds(global_policy_id,global_policy_version,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_policy_snapshot
  ON koin_rounds(user_policy_id,user_policy_version,created_at DESC);

-- Policy audit entries in the shared audit log are append-only as well.
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_logs_no_update
BEFORE UPDATE ON audit_logs
WHEN OLD.entity_type='KOIN_POLICY'
BEGIN
  SELECT RAISE(ABORT, 'Koin policy audit records are immutable');
END;
CREATE TRIGGER IF NOT EXISTS koin_policy_audit_logs_no_delete
BEFORE DELETE ON audit_logs
WHEN OLD.entity_type='KOIN_POLICY'
BEGIN
  SELECT RAISE(ABORT, 'Koin policy audit records are immutable');
END;
