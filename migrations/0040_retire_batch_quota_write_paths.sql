-- BINER v1.1 amendment: BATCH_QUOTA is retired.
-- Legacy batch tables/columns remain readable for compatibility, but no new policy,
-- round or batch records may use them. Existing historical rows are untouched.
CREATE TRIGGER IF NOT EXISTS koin_policy_versions_probability_only_insert
BEFORE INSERT ON koin_policy_versions
WHEN
  (NEW.scope='GLOBAL' AND (COALESCE(NEW.distribution_mode,'')<>'PROBABILITY' OR NEW.batch_size IS NOT NULL))
  OR
  (NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL))
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

CREATE TRIGGER IF NOT EXISTS koin_policy_versions_probability_only_update
BEFORE UPDATE OF distribution_mode,batch_size ON koin_policy_versions
WHEN
  (NEW.scope='GLOBAL' AND (COALESCE(NEW.distribution_mode,'')<>'PROBABILITY' OR NEW.batch_size IS NOT NULL))
  OR
  (NEW.scope='PER_USER' AND (NEW.distribution_mode IS NOT NULL OR NEW.batch_size IS NOT NULL))
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_probability_only_insert
BEFORE INSERT ON koin_rounds
WHEN NEW.distribution_mode<>'PROBABILITY' OR NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

CREATE TRIGGER IF NOT EXISTS koin_rounds_probability_only_update
BEFORE UPDATE OF distribution_mode,batch_id,batch_position ON koin_rounds
WHEN NEW.distribution_mode<>'PROBABILITY' OR NEW.batch_id IS NOT NULL OR NEW.batch_position IS NOT NULL
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

DROP TRIGGER IF EXISTS koin_policy_batches_retired_insert;
CREATE TRIGGER koin_policy_batches_retired_insert
BEFORE INSERT ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

DROP TRIGGER IF EXISTS koin_policy_batches_retired_update;
CREATE TRIGGER koin_policy_batches_retired_update
BEFORE UPDATE ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_RETIRED');
END;

CREATE TRIGGER IF NOT EXISTS koin_policy_batches_retired_delete
BEFORE DELETE ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_ARCHIVE_IMMUTABLE');
END;
-- Existing BATCH_QUOTA policy rows are archive-only: they cannot be reactivated or converted.
CREATE TRIGGER IF NOT EXISTS koin_policy_versions_legacy_batch_immutable
BEFORE UPDATE ON koin_policy_versions
WHEN OLD.distribution_mode='BATCH_QUOTA' OR OLD.batch_size IS NOT NULL
BEGIN
  SELECT RAISE(ABORT,'BATCH_QUOTA_ARCHIVE_IMMUTABLE');
END;
