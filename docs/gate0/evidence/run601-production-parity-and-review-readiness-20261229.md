# Run 601 — production parity and independent review readiness

**Timestamp:** 2026-12-29T12:30:24+07:00 Asia/Jakarta  
**Task ID:** `G0-601-PRODUCTION-PARITY-AND-INDEPENDENT-REVIEW-READINESS-001`

## Authority and source identity

- Reopened Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: `unzip -t` PASS; 65 entries.
- `MANIFEST.json`: 64/64 declared file hashes and byte lengths verified.
- Root `README.md` is the active package authority. BOS's explicit 15/19 December amendments remain the narrow overrides: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; stake 100.00–50,000.00 Koin; no cash value; winning profit component 0.85–0.95 step 0.01, separate from Admin Winrate.

## GitHub and CI

- Repository: `aryaandrayugabali01-hue/bin`, private, default branch `main`.
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `a6de50dc4e7fed52cdb7e81faadd9065aaad2d16`.
- PR #127 is merged and carries the active product reconciliation.
- PR #170 candidate HEAD: `53d836b6ba83bbe3d2448acc247f0fab680fc382`; PR remains OPEN / DRAFT / UNMERGED.
- Formal PR #170 review submissions: 0. Requested reviewers: none. Independent human security approval remains outstanding.
- Audit branch CI #4847 / run `52448966071`: SUCCESS; validate job PASS; production Worker deploy job SKIPPED.
- PR #170 Biner CI #4835 / run `52442047686`: SUCCESS; validate PASS; deploy SKIPPED.
- PR #170 production-snapshot restore #957 / run `52442043939`: SUCCESS on isolated local D1.
- PR #170 Owner/Admin/Global-50 QA #34 / run `52442043940`: SUCCESS on disposable local D1.

## Cloudflare production identity

- Worker `biner`: latest active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16Z.
- Active Worker version: v89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker secret-name inventory contains only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not retrieved.
- D1 Time Travel bookmark endpoint returned a current bookmark successfully; no restore was performed against production.

## Fresh production D1 read-only evidence

All SQL below used Cloudflare D1 query endpoint with SELECT/PRAGMA only. Every query reported `rows_written=0` and `changed_db=false`.

- `d1_migrations`: 28 applied rows; latest is `0028_winrate_multiplier_contract.sql`. No migration beginning `003` or `004` is applied.
- `users` role/status aggregates: 1 `admin/CLOSED`; 4 `user/ACTIVE`; 11 `user/CLOSED`. Therefore active Admin=0 and active Member=4.
- `owner_guard` table exists, but has 0 rows. `admin_user_assignments` table is absent.
- `users.auth_epoch` and `sessions.auth_epoch` columns are absent.
- Koin rows: accounts=0, ledger=0, rounds=0, policy versions=0, policy audit=0, policy batches=0, Admin operations=0.
- `koin_policy_control` has one singleton row with `is_paused=0`; this is not a Global Winrate seed. Global policy versions remain 0.
- Production `koin_round_validate_stake_bounds` trigger allows up to 10,000,000 cents = 100,000.00 Koin, not the required 50,000.00.
- Production `koin_rounds` still contains legacy `.vxc` symbols, `distribution_mode` CHECK allowing `BATCH_QUOTA`, and `batch_id/batch_position` compatibility columns.
- `koin_policy_batches` exists with 0 rows. The only trigger on that table is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are not present.

## Public retrieval

- This run's web-reader attempts to open `https://biner.my.id/` and `/api/health` returned internal access errors, not HTTP status codes.
- The accepted prior Browser Run baseline remains: 48/48 captures, 28/28 HTTP checks, 24/24 visual pairs. Run 599 Browser Run confirmed sampled public GET routes HTTP 200 and sampled unauthenticated Koin/Admin GETs HTTP 401; OPTIONS returned 404 on 11 endpoints without CORS headers.
- No new screenshot or current HTTP status is claimed in Run 601.

## Decision and impact

- Gate 0 remains **NO-GO**: production Worker/D1 parity, Owner bootstrap, active Admin, assignment/auth-generation schema, 50,000 cap, BATCH_QUOTA write retirement, Global 50.00% seed, formal independent review, market acceptance and release/rollback acceptance are not all complete.
- No public/auth page, production Worker, D1 data, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.
- No production deployment, migration, provisioning, restore, or DML/DDL was performed.

## Next exact task

`G0-602-CANDIDATE-MIGRATION-CHAIN-AND-ROLLBACK-CHANGE-CONTROL-AUDIT-001` — inspect candidate migrations 0031–0040 and the exact rollback workflow against the freshly confirmed production 0028 snapshot; document safe forward/rollback sequencing and remaining independent-review gate.
