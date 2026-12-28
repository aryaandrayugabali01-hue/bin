-- BINER v1.1: maximum stake is 50,000.00 Koin per round.
-- Integer hundredths: 50,000.00 Koin = 5,000,000 cents.
-- Preserve historical rounds; this trigger constrains only newly inserted rounds.
DROP TRIGGER IF EXISTS koin_round_validate_stake_bounds;

CREATE TRIGGER koin_round_validate_stake_bounds
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 5000000
    THEN RAISE(ABORT, 'KOIN_STAKE_OUT_OF_RANGE')
  END;
END;
