-- Biner migration 0017
-- Active registration codes are exactly ibiner and binerlive.
-- Only SHA-256 digests are stored in D1; revoked entries remain for audit.

DROP TRIGGER IF EXISTS invite_codes_whitelist_insert;
DROP TRIGGER IF EXISTS invite_codes_whitelist_activate;

UPDATE invite_codes
SET is_active = 0
WHERE code_hash NOT IN (
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM=',
  '+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI='
);

INSERT OR IGNORE INTO invite_codes (id, code_hash, is_active, use_count)
VALUES ('invite-whitelist-03', '+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI=', 1, 0);

UPDATE invite_codes
SET is_active = 1
WHERE code_hash IN (
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM=',
  '+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI='
);

CREATE TRIGGER invite_codes_whitelist_insert
BEFORE INSERT ON invite_codes
WHEN NEW.code_hash NOT IN (
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM=',
  '+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI='
)
BEGIN
  SELECT RAISE(ABORT, 'BINER_INVITATION_WHITELIST_ONLY');
END;

CREATE TRIGGER invite_codes_whitelist_activate
BEFORE UPDATE OF code_hash, is_active ON invite_codes
WHEN NEW.is_active = 1 AND NEW.code_hash NOT IN (
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM=',
  '+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI='
)
BEGIN
  SELECT RAISE(ABORT, 'BINER_INVITATION_WHITELIST_ONLY');
END;
