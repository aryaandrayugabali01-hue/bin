# Run 566 — Owner QA assertion repair and production parity recheck

**Task ID:** `G0-566-OWNER-QA-ASSERTION-REPAIR-AND-PRODUCTION-PARITY-RECHECK-001`  
**Timestamp:** 2026-12-28T01:32:31+07:00 (Asia/Jakarta)  
**Decision:** **NO-GO** — audit and isolated QA only.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `sha256sum`: exact match.
- `unzip -t`: PASS; no archive errors.
- The 19 December BOS correction remains authoritative for profit component 0.85–0.95 inclusive, step 0.01, and total return 1.85x–1.95x including stake. PROBABILITY only; BATCH_QUOTA retired; Koin remains closed-loop non-cash; Top Up disabled.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch: `audit/gate0-v11`
- Audit branch pre-run HEAD: `1a306d96418106ee18c48fca330d4450b5dbf1c0`
- Owner/Admin QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`
- PR #170: OPEN / DRAFT / NOT MERGED; no formal review submissions.
- PR #170 exact head after this run's test-only repair: `846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc`
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Production D1 — read-only evidence

- D1 contains 24 application tables and 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`.
- Applied migration history is exactly 0001–0028. Migrations 0030, 0031, 0032 and 0033 are not live.
- Aggregate account state: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; active Admin=0; active Owner=0.
- `owner_guard` rows=0; `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, legacy `wallets`, and legacy `ledger` each contain 0 rows.
- `koin_policy_control` has one row with `is_paused=0`. No Global policy or policy audit row exists.
- `admin_user_assignments` and `koin_topup_orders` are absent.
- Production schema still constrains `koin_rounds.symbol` to six legacy `.vxc` symbols.
- Production `koin_round_validate_stake_bounds` permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). The 50,000.00 cap in migration 0032 is not live.
- `koin_policy_batches` has only a no-delete trigger. The INSERT/UPDATE retirement guards introduced by migration 0033 are not live. Existing 0028 policy/round triggers reject new BATCH_QUOTA policy/round inserts, but direct batch-table writes are not yet blocked by the production schema.
- Production 0028 payout validation already enforces profit component 85–95 and total multiplier 18,500–19,500 basis points including stake, consistent with the 19 December BOS correction.
- Migration 0031's Global seed selects an ACTIVE Admin/Owner actor. Current production has none, so the migration's actor-selection query would not seed the initial 50.00% Global policy in the current account state.
- Every successful D1 statement was SELECT-only; `rows_written=0`; `changed_db=false`.

## Owner/Admin QA failure analysis and repair

Previous exact head: `f522616b576fc3c6ea7a499354fdae326ac1d9c8`.

- G0-537 workflow run `52146442997` and Biner CI run `52146448152` failed on the same single test: `tests/product-contract-reconciliation.test.mjs`, test #306, line 106.
- The stale assertion searched for `if (priorCounts?.some`, an early-exit branch that no longer exists after the QA harness was changed to a disposable local D1 and local Worker.
- The actual QA script already applies the candidate migration history, verifies exact migration parity, checks that `koin_topup_orders` is absent, and only then starts the local Worker.
- Updated only `tests/product-contract-reconciliation.test.mjs` to assert that migration-list verification, migration parity, and disabled Top Up schema checks all precede Worker startup.
- Commit: `846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc`.
- Exact-head Biner CI run `52153011543` was observed IN_PROGRESS on the repaired head. No PASS is claimed.
- G0-537 local D1 acceptance and the production-snapshot restore rehearsal have not yet been rerun on this repaired head.

## Gate 0 impact

- Baseline identity: refreshed.
- Database/ledger mapping: refreshed with live schema, migration, trigger and aggregate evidence.
- Auth/Owner: production Owner/Admin prerequisites remain absent.
- QA: one stale test assertion repaired; exact-head CI pending.
- Public baseline: no new browser screenshot or canonical-domain HTTP evidence in this run.
- Market Reference: remains NO-GO; Run 565 source/UI parity findings remain current.
- Rollback/restore: exact-head rerun pending.

**Production changes:** none. Public pages: unchanged. Worker deployment/traffic: unchanged. D1 schema/data: unchanged. Users, credentials, sessions, balances, ledger, rounds and settlements: unchanged.


## Run 566 follow-up — D1 Time Travel bookmark capability

- Cloudflare API confirms D1 `biner-db` is on the `production` storage backend.
- Current Time Travel bookmark retrieval succeeded. A historical bookmark lookup at `2026-12-15T00:00:00Z` also succeeded, establishing at least 13 days of accessible history at the observation time.
- Bookmark values are omitted from this evidence file. No restore operation was invoked.
- Cloudflare documentation states retention is 7 days on Workers Free and 30 days on Workers Paid; exact account plan/max retention remain BELUM DIKETAHUI.
- Production D1 remained unchanged.


## Official D1 Time Travel references

- https://developers.cloudflare.com/d1/reference/time-travel/ — Time Travel availability, bookmark behavior and restore semantics.
- https://developers.cloudflare.com/d1/platform/limits/ — current plan-based retention limits (7 days Free / 30 days Paid).


## Run 566 CI completion

- Exact PR #170 head `846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc`.
- Biner CI `52153011543`: SUCCESS.
- `npm run check`: PASS. `npm test`: 494 total, 493 passed, 0 failed, 0 cancelled, 1 skipped, 0 TODO.
- Full candidate migration history applied to isolated local D1 in CI.
- Production deploy job skipped. G0-537 local Owner/Admin acceptance and exact-head production-snapshot restore remain pending.


## Run 566 exact-head workflow trigger

- Existing sentinel updated on the QA branch; new exact head `3de4d5b252b9f227e703e6895e5e7ec42cadd900`.
- G0-537 local Owner/Admin/Global-50 acceptance run `52154097882`: QUEUED.
- Production snapshot read-only export and isolated local restore/rollback run `52154097991`: QUEUED.
- Biner CI run `52154102503`: QUEUED.
- No workflow result is claimed yet. Production resources remain unchanged.
