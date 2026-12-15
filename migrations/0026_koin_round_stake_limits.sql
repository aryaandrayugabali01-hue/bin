-- Enforce the approved per-round Koin stake range at the database boundary.
-- Amounts are stored in integer hundredths: 100.00 Koin = 10000; 100000.00 = 10000000.
CREATE TRIGGER IF NOT EXISTS koin_round_validate_stake_bounds
BEFORE INSERT ON koin_rounds
BEGIN
  SELECT CASE
    WHEN NEW.stake_cents < 10000 OR NEW.stake_cents > 10000000
    THEN RAISE(ABORT, 'KOIN_STAKE_OUT_OF_RANGE')
  END;
END;
