# Run 344 supplemental — production Owner/auth_epoch and Koin schema proof

- Timestamp: 2026-12-19T23:34:06.266+07:00 (Asia/Jakarta).
- Target: existing production D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; binding `DB`.
- All queries were read-only schema PRAGMA or SELECT aggregate counts. D1 metadata: `rowsWritten=0`; `changed_db=false`.
- `PRAGMA table_info(users)` returned 14 columns: `id,email,display_name,password_hash,role,status,created_at,updated_at,phone,invite_code_used,bank,account_number,account_name,is_verified`. **No `auth_epoch` column exists.**
- `PRAGMA table_info(sessions)` returned 4 columns: `token_hash,user_id,expires_at,created_at`. **No `auth_epoch` column exists.**
- Aggregate counts: Owner users=0; `owner_guard` rows=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; Koin policy versions=0.
- This directly confirms migration 0034 and production Owner/Koin initialization are not live. PR #133 migration 0034 remains a non-production candidate; do not infer production auth-epoch enforcement from its CI.
- No user records, credential values or secrets were read. No DDL/DML, migration, provisioning, Worker deployment, balance, ledger, round, settlement or account change occurred.
