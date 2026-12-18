-- BINER v1.1: only probability-based round outcomes are supported.
-- Keep historical batch policy/round rows readable, but prevent any new batch policy or batch record.
-- koin_round_probability_only from migration 0028 already rejects non-PROBABILITY round inserts.

DROP TRIGGER IF EXISTS koin_policy_distribution_probability_only;
CREATE TRIGGER koin_policy_distribution_probability_only
BEFORE INSERT ON koin_policy_versions
WHEN (
  NEW.scope='GLOBAL' AND (
    NEW.distribution_mode IS NOT 'PROBABILITY'
    OR NEW.batch_size IS NOT NULL
  )
) OR (
  NEW.scope='PER_USER' AND (
    NEW.distribution_mode IS NOT NULL
    OR NEW.batch_size IS NOT NULL
  )
)
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_DISTRIBUTION_RETIRED');
END;

DROP TRIGGER IF EXISTS koin_policy_batches_retired_insert;
CREATE TRIGGER koin_policy_batches_retired_insert
BEFORE INSERT ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_BATCHES_RETIRED');
END;

DROP TRIGGER IF EXISTS koin_policy_batches_retired_update;
CREATE TRIGGER koin_policy_batches_retired_update
BEFORE UPDATE ON koin_policy_batches
BEGIN
  SELECT RAISE(ABORT, 'KOIN_POLICY_BATCHES_RETIRED');
END;
