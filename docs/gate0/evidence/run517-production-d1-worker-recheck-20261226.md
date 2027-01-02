# Run 517 — production Worker and D1 read-only recheck

**Task:** G0-517-PRODUCTION-D1-WORKER-READONLY-RECHECK-001  
**Timestamp:** 2026-12-26T07:30:42+07:00 (Asia/Jakarta)  
**Mode:** production control-plane read-only; D1 SELECT/PRAGMA only; no QA fixture or production mutation.

## Authority and repository identity

- Reopened Library archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` completed with no errors.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch before this evidence commit: `audit/gate0-v11` at `67e82e9e9d5f1fbc2e4721431220508bddb6a1b7`.
- Audit PR #60 remains Draft/open at this branch head. Exact-head Biner CI #3365 / `51864943980` completed SUCCESS: `npm run source:pack`, local D1 migration application, `npm run check`, and `npm test` passed; test summary 429 passed, 0 failed. The production Worker deploy job was SKIPPED.

## Cloudflare Worker and binding snapshot

- Worker: `biner`; active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Custom domain: `biner.my.id`; workers.dev enabled; cron `* * * * *`.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Compatibility date `2026-11-16`; `nodejs_compat` enabled.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is configured. Secret values were not read.

## Production D1 snapshot

- Applied migration count: 28; latest: `0028_winrate_multiplier_contract.sql`.
- Actual SQLite catalog: 24 application tables. The D1 database-list metadata returned `num_tables=0`, which conflicts with the live `sqlite_master` result; use the actual read-only catalog/PRAGMA output for schema evidence.
- User role aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `owner_guard` exists with 0 rows; `admin_user_assignments` is absent.
- `users` has 14 columns and no `auth_epoch`; `sessions` has 4 columns and no `auth_epoch`.
- Koin accounts, Admin operations, Koin ledger, rounds, policy versions, policy audit and policy batches each contain 0 rows.
- Legacy wallets: 18 rows; legacy ledger: 0; idempotency requests: 0; notifications: 0.
- `koin_policy_control` and `system_control` are both unpaused.
- All D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`.

## Production trigger evidence

A SELECT of the 19 `koin_*` trigger definitions confirms:

1. `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The production maximum is still 100,000.00, not 50,000.00; migration 0032 is not live.
2. `koin_round_probability_only` rejects new rounds outside PROBABILITY and rejects non-null batch fields.
3. `koin_policy_config_only_winrate` rejects a new Global policy with non-PROBABILITY mode or batch size.
4. `koin_policy_batches_no_delete` is the only batch-table retirement trigger present. No INSERT or UPDATE retirement trigger is present, so the historical batch table remains writable. Migrations 0033/0040 retirement guards are not live.
5. Reservation and settlement triggers are present: `koin_round_reserve_stake`, `koin_round_apply_settlement`, and `koin_round_validate_settlement`. They enforce reservation, the RUNNING→SETTLED transition, immutable round snapshot and the 85–95 profit / 1.85x–1.95x total-return checks. Production Koin tables are empty, so live settlement acceptance remains BELUM DIKETAHUI.

## Gate 0 decision

**GATE0_DECISION: NO-GO.** This run refreshes production identity, schema, trigger and CI evidence. It does not close production parity, Owner/auth-generation/assignment, public visual baseline, Market Reference entitlement/feed, independent security review, rollback or live acceptance.

PR #170 remains Draft/open at actual GitHub head `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`, with no requested reviewers and zero formal reviews. Exact-head CI #3340 / `51851488482` and isolated snapshot restore #`51851486321` succeeded; these are QA-only. The PR description still references an earlier head and should not be used as current-head evidence.

Public retrieval in this run did not produce a valid screenshot artifact: web retrieval returned an internal error; Browser Rendering screenshot/content requests were rate-limited with HTTP 429, and no new screenshot bytes/hash were retained. The latest accepted route smoke remains the Run 515 result (18/18 status matches); 13 challenge-page screenshots are not valid visual baseline evidence.

## Safety statement

No public page, auth page, Worker version, Worker setting, binding, secret, domain, traffic allocation, D1 schema/data, balance, ledger, round, settlement, user, or account was changed. No production DDL, DML, migration, provisioning, restore overwrite, or deployment was performed.

**Next exact task:** G0-518 — verify the retained schema-aware rollback candidate and the current production restore/rollback evidence chain, then record the precise rollback boundary and remaining independent-review requirement. Continue public screenshot capture only through an approved browser path that returns the actual site rather than the Cloudflare challenge.
