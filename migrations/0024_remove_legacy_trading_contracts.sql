-- Retire obsolete leveraged trading position contracts. Production audit confirmed
-- zero rows in both tables; Koin rounds are stored independently in koin_rounds.
DROP TABLE IF EXISTS positions;
DROP TABLE IF EXISTS trade_open_rate_limits;
