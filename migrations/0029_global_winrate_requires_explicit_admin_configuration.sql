-- BINER v1.1 active package (11 December 2026): GLOBAL is the fallback scope,
-- not a hard-coded percentage. The package defines a 0-100% target but does not
-- specify an initial numeric Global Winrate value.
--
-- Preserve migration slot 0029 without creating a policy or audit event.
-- The first Global policy must be explicitly configured by an authorized Admin
-- through the authenticated Admin Winrate API. Until an effective Global policy
-- exists, round creation remains fail-closed.
-- SELECT 1 keeps the migration executable without changing D1 state.
SELECT 1;
