# Run 668 — live D1, Owner-first Admin seed, batch retirement and runner recheck

**Timestamp:** 2026-12-31T20:30:14+07:00 (Asia/Jakarta)  
**Task ID:** `G0-668-OWNER-FIRST-ADMIN-SEED-LOCAL-ACCEPTANCE-AND-EXACT-HEAD-RUNNER-RETRY-001`

## Authority and identity

- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; embedded manifest 64/64 file hashes PASS.
- Read root README, `00_PANDUAN/00_MASTER_PLAN.md`, product decisions, 11 December revision notes and Admin Winrate specification. Applied BOS 15 December PROBABILITY-only / 50.00% / 100–50,000 Koin amendment and 19 December payout correction r=0.85–0.95, step 0.01. ZIP was not modified.
- Repository main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`. Audit branch pre-run HEAD: `ed1d2bc7dab19ef4ecf941cf33dac988adf18126`; keep audit-only. PR #170 candidate: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`, open/Draft/unmerged.

## Cloudflare and production D1

- Existing domain: `biner.my.id`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Worker D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`; Owner credential/bootstrap names are absent. No secret values were read.
- Production D1 reports 24 tables; latest applied migration is ID 28, `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11).
- Role aggregates: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0. `owner_guard`=0; active Admin=0.
- Koin aggregates: `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches` each contain 0 rows.
- `admin_user_assignments` and `koin_topup_orders` do not exist. `users` and `sessions` have no `auth_epoch` column.
- Trigger inspection: `koin_policy_config_only_winrate` blocks non-PROBABILITY Global policy inserts and Per User batch fields; `koin_round_probability_only` blocks non-PROBABILITY or batch-linked new rounds; `koin_policy_versions_no_update` and `koin_policy_versions_no_delete` preserve policy rows. `koin_policy_batches_no_delete` exists, but there is no production INSERT/UPDATE retirement guard on `koin_policy_batches`.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum. `koin_round_validate_settlement` enforces winning profit 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December correction.
- All production SQL was SELECT-only / read-only PRAGMA; each query returned `rows_written=0` and `changed_db=false`.

## Candidate source and isolated tests

- PR #170 `src/index.js` blob `461a31dd3958583c60d337c687b30e8943085800` contains direct Owner credential/bootstrap/session checks and first Admin creation with Admin audit, idempotent Global 50.00% PROBABILITY seed and policy audit in a D1 batch.
- Candidate migration `0031_seed_global_winrate_50.sql` blob `a0ed1a0f79921de10ca0b5b094ad61b9aa278f9b` seeds only when an ACTIVE Admin actor exists. Candidate migration `0040_retire_batch_quota_write_paths.sql` blob `a19fc872eaea4a78093f18413eae0505c1d8e10b` adds INSERT/UPDATE guards to the legacy batch table and immutable guards for historical batch policy rows.
- Exact candidate files were fetched and their Git blob hashes verified locally. Node v22.16.0 isolated synthetic SQLite tests: `global-winrate-seed-admin-only.test.mjs` PASS (1/1); `batch-quota-retirement.test.mjs` PASS (1/1). These are unit-level synthetic SQLite checks, not full restored-D1/Worker acceptance.
- Candidate workflow `scripts/run-g0-537-qa-acceptance.mjs` is designed to create a disposable local D1 and local Wrangler Worker, use local-only Owner credentials, create the first Admin, and assert the Global 50.00% policy actor/audit. It was inspected but not executed in this run.

## CI, restore and public baseline

- PR #170 exact-head Biner CI #52916636429, G0-537 #52916630320 and production-snapshot restore #52916630321 were rerun; attempt 10 failed before steps. Job step arrays were null and log downloads returned 404 `BlobNotFound`; no candidate test, snapshot export, restore or rollback rehearsal ran.
- Audit-branch Biner CI #52965159499 attempt 2 also failed before steps; logs returned 404 `BlobNotFound`. Main CI #52756784966 remains SUCCESS with 419/419 tests; deployment was skipped. Main CI is not candidate exact-head evidence.
- GitHub Status currently reports All Systems Operational; the 31 December Actions runner-start incident is marked resolved at 00:19 UTC. The cause of these later repository-specific runner failures remains BELUM DIKETAHUI. https://www.githubstatus.com/
- Cloudflare Browser Rendering retrieved the public root successfully (`Biner | BINER`, 580,918 HTML bytes; HTTP status not exposed by this API response). Requests for `/privacy`, `/terms`, `/login`, and `/register` were rate-limited by the Browser Rendering API (429); these are tool/API rate limits, not origin HTTP statuses. No fresh screenshot was captured.
- Current and historical D1 Time Travel bookmarks, including a bookmark at/before 2026-12-08T17:00:00Z, are available. No restore was invoked; restore and Worker rollback remain NOT VERIFIED.

## Decision and production boundary

**GATE 0: NO-GO.** Owner custody is absent; there is no active Admin; production D1 remains at 0028, lacks auth-generation and Admin assignment schema, has the 100,000 Koin stake cap, and lacks batch-table INSERT/UPDATE retirement guards. Candidate end-to-end Owner/first-Admin acceptance and exact-head CI/restore remain unverified; public fresh full-route screenshots, market-provider rights/coverage, and restore/rollback acceptance remain incomplete.

Public/auth pages, production Worker, D1, bindings, secrets, balances, ledger, rounds, settlements and users were not changed. No production migration or deployment occurred.


## Run 668A — post-incident exact-head retry (2026-12-31T20:31:44+07:00)

- After GitHub Status showed All Systems Operational and the 31 December runner-start incident resolved, reran PR #170 exact-head Biner CI #52916636429, G0-537 #52916630320 and isolated restore #52916630321 (attempt 11).
- All three completed failure within seconds before runner assignment. Job step arrays and `logs_url` are null; log retrieval for jobs `164015099567`, `164015114446`, and `164015114660` returned HTTP 404 `BlobNotFound`. No test, export, restore or rollback step executed.
- New audit-branch Biner CI #52973532681 on HEAD `11ad9085b03c00be95f350bf7f0dd9f6318d9c03` also failed before steps; deployment job was skipped. Another run #52973508778 on an earlier Run 668 documentation commit failed the same way. Their job-log retrieval also returned 404 `BlobNotFound`.
- Current GitHub Status remains All Systems Operational; the public incident does not explain these subsequent failures. Repository/account-specific runner dispatch cause remains BELUM DIKETAHUI.
- Production boundary unchanged: no deploy, migration, D1 write, secret change, provisioning, balance/ledger/round/settlement or public/auth page change.
