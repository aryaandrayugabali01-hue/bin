-- BINER v1.1 ZIP final: fixed per-round stake minimum/maximum are not specified.
-- Keep the migration ID for existing installations; no hard-coded amount constraint is applied.
-- New round amount is validated as a positive Koin decimal and bounded by the account's available balance.
SELECT 1;
