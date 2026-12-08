-- Keep old invitation rows and use counts for audit history, but revoke them for new registrations.
-- The two current codes are stored as SHA-256 hashes only.
UPDATE invite_codes
SET is_active = 0
WHERE code_hash NOT IN (
  'DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=',
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='
);

INSERT OR IGNORE INTO invite_codes (id, code_hash, is_active, use_count)
VALUES
  ('invite-whitelist-01', 'DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=', 1, 0),
  ('invite-whitelist-02', 'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM=', 1, 0);

UPDATE invite_codes
SET is_active = 1
WHERE code_hash IN (
  'DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=',
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='
);

-- Defence in depth: old or newly invented hashes cannot be inserted or reactivated in D1.
CREATE TRIGGER IF NOT EXISTS invite_codes_whitelist_insert
BEFORE INSERT ON invite_codes
WHEN NEW.code_hash NOT IN (
  'DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=',
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='
)
BEGIN
  SELECT RAISE(ABORT, 'BINER_INVITATION_WHITELIST_ONLY');
END;

CREATE TRIGGER IF NOT EXISTS invite_codes_whitelist_activate
BEFORE UPDATE OF code_hash, is_active ON invite_codes
WHEN NEW.is_active = 1 AND NEW.code_hash NOT IN (
  'DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=',
  'bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='
)
BEGIN
  SELECT RAISE(ABORT, 'BINER_INVITATION_WHITELIST_ONLY');
END;
