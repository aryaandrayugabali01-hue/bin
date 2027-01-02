-- Bind each session to the authentication generation captured during credential verification.
-- Revoking or reactivating an account increments users.auth_epoch; any in-flight
-- login that tries to insert a session with an older epoch remains unusable.
ALTER TABLE users ADD COLUMN auth_epoch INTEGER NOT NULL DEFAULT 0 CHECK (auth_epoch >= 0);
ALTER TABLE sessions ADD COLUMN auth_epoch INTEGER NOT NULL DEFAULT 0 CHECK (auth_epoch >= 0);
