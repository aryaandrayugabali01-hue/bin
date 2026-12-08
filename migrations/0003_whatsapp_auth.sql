-- Biner WhatsApp authentication parity.
-- Additive only: existing accounts and ledger records remain intact.
ALTER TABLE users ADD COLUMN phone TEXT;
ALTER TABLE users ADD COLUMN invite_code_used TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS users_phone_unique
  ON users(phone)
  WHERE phone IS NOT NULL AND length(phone) > 0;
