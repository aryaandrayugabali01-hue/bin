-- BINER v1.1: enforce policy precedence and snapshot consistency at the database boundary.
-- The API also checks these invariants in its acceptance statement; this trigger protects
-- direct writes, future handlers, and accidental regressions from producing false snapshots.

DROP TRIGGER IF EXISTS koin_round_policy_snapshot_required;

CREATE TRIGGER koin_round_policy_snapshot_required
BEFORE INSERT ON koin_rounds
WHEN NEW.policy_effective_at IS NULL
  OR NEW.global_policy_effective_at IS NULL
  OR NEW.global_policy_id IS NULL
  OR NOT EXISTS (
    SELECT 1 FROM koin_policies g
    WHERE g.id=NEW.global_policy_id
      AND g.scope='GLOBAL'
      AND g.version=NEW.global_policy_version
      AND g.effective_at=NEW.global_policy_effective_at
      AND g.effective_at<=NEW.starts_at
      AND g.is_active=1
      AND g.is_paused=0
      AND g.version=(
        SELECT MAX(g2.version) FROM koin_policies g2
        WHERE g2.scope='GLOBAL' AND g2.effective_at<=NEW.starts_at
      )
      AND g.distribution_mode=NEW.distribution_mode
      AND (NEW.policy_scope<>'GLOBAL' OR g.target_winrate_bp=NEW.effective_winrate_bp)
  )
  OR (NEW.policy_scope='GLOBAL' AND (
    NEW.user_policy_id IS NOT NULL
    OR NEW.user_policy_version IS NOT NULL
    OR NEW.policy_effective_at<>NEW.global_policy_effective_at
    OR NEW.policy_version<>NEW.global_policy_version
    OR EXISTS (
      SELECT 1 FROM koin_policies p
      WHERE p.scope='PER_USER'
        AND p.target_user_id=NEW.user_id
        AND p.is_active=1
        AND p.version=(
          SELECT MAX(p2.version) FROM koin_policies p2
          WHERE p2.scope='PER_USER'
            AND p2.target_user_id=NEW.user_id
            AND p2.effective_at<=NEW.starts_at
        )
    )
  ))
  OR (NEW.policy_scope='PER_USER' AND (
    NEW.user_policy_id IS NULL
    OR NEW.user_policy_version IS NULL
    OR NEW.policy_version<>NEW.user_policy_version
    OR NOT EXISTS (
      SELECT 1 FROM koin_policies p
      WHERE p.id=NEW.user_policy_id
        AND p.scope='PER_USER'
        AND p.target_user_id=NEW.user_id
        AND p.version=NEW.user_policy_version
        AND p.effective_at=NEW.policy_effective_at
        AND p.effective_at<=NEW.starts_at
        AND p.is_active=1
        AND p.target_winrate_bp=NEW.effective_winrate_bp
        AND p.version=(
          SELECT MAX(p2.version) FROM koin_policies p2
          WHERE p2.scope='PER_USER'
            AND p2.target_user_id=NEW.user_id
            AND p2.effective_at<=NEW.starts_at
        )
    )
  ))
BEGIN
  SELECT RAISE(ABORT, 'Koin round requires a current, active and consistent immutable policy snapshot');
END;
