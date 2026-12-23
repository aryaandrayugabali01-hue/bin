-- Enforce the Owner identity singleton at the database boundary.
-- owner_guard already enforces one guard row via PRIMARY KEY + CHECK(singleton_id = 1).
-- This partial unique index prevents a second users row from ever taking role='owner',
-- regardless of application bootstrap flow, request concurrency, or direct SQL writes.
--
-- Deliberately fail closed if legacy data already contains multiple Owners.
-- Do not auto-demote or delete identities as part of a schema migration.
CREATE UNIQUE INDEX IF NOT EXISTS ux_users_single_owner_role
  ON users(role)
  WHERE role = 'owner';
