# Run 547 — Koin schema gate regression and production D1 recheck

**Timestamp:** 2026-12-27T10:28:10+07:00 Asia/Jakarta  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** PASS (unzip -t; 65 entries).  
**Product amendments applied:** 15 December 2026 PROBABILITY-only / 50.00% Global default / 50,000.00 Koin cap / Top Up disabled; 19 December 2026 payout component r=0.85–0.95, step 0.01. These later BOS amendments supersede only the corresponding obsolete ZIP values.

## Identity and production snapshot

- Repository: aryaandrayugabali01-hue/bin.
- Current main at recheck: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch before this evidence update: audit/gate0-v11, 67efcfdb8f03edb4623ad9cb2395aee041a27a0a.
- Existing QA candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- Worker: biner, production version 89 at 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- D1: biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 latest applied migration: 0028, 0028_winrate_multiplier_contract.sql, applied 2026-12-15 04:30:11 (D1 migration table).
- Worker settings exposed only binding names ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner bootstrap secret bindings are absent. Secret values were not read.

## Read-only production D1 evidence

Direct Cloudflare D1 SELECT queries inspected sqlite_master, d1_migrations, pragma_table_info, aggregate counts and relevant triggers.

| Check | Current production result |
|---|---|
| Users | 12 total: 1 Admin CLOSED, 11 Member CLOSED |
| owner_guard | Table exists; 0 rows |
| users.auth_epoch / sessions.auth_epoch | Absent |
| admin_user_assignments | Absent |
| Legacy wallets / ledger rows | 0 / 0 |
| koin_accounts / koin_admin_operations / koin_ledger / koin_rounds | 0 / 0 / 0 / 0 |
| Policy versions / policy audit / batch rows | 0 / 0 / 0 |
| koin_policy_control and system_control | Both unpaused; no Global policy version exists |

The production stake trigger koin_round_validate_stake_bounds still enforces 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin, not the approved 50,000.00 maximum. Production still lacks migration 0032.

The current trigger inventory includes only the old INSERT-only policy/round Probability guards and koin_policy_batches_no_delete; it does not include migration 0040's batch INSERT/UPDATE retirement guards. The production policy/round schemas still retain legacy BATCH_QUOTA columns/checks. Migration 0040 is not applied. Production is therefore not at the approved PROBABILITY-only schema parity.

Every production query was SELECT-only. D1 query metadata: rows_written=0, changed_db=false, changes=0. No production data was modified.

## Candidate regression and correction

- Candidate source commit 221b91b947af33048e92f203ce20a1500ae6995f requires all four Koin contract migrations (0031, 0032, 0033, 0040) and fails closed for authenticated Koin API requests if the schema probe is unknown or incomplete (src/index.js, authSchemaCapabilities() and /api/koin/* gate).
- Exact-head CI 52045808205, restore 52045801684, and G0-537 QA 52045801688 failed because the historical schema-bridge test expected /api/koin/account HTTP 200 on migration states 0035 and 0039 even though migration 0040 was missing. The logs show HTTP 503 versus stale expected 200; the 0040 state passed.
- Corrected tests/historic-worker-v89-rollback-compatibility.test.mjs: states 0035 and 0039 now expect HTTP 503 with KOIN_SCHEMA_UPGRADE_REQUIRED; state 0040 expects HTTP 200. This preserves the intended fail-closed runtime contract and aligns the regression test with migration 0040.
- Test correction commit: afaeeb88e090e6026387c46369b905fadffa9062.
- Restore/Owner-QA trigger updated for the exact corrected candidate. Trigger commit and current candidate HEAD: 54964a0a6d3bd205c8bea6cf21d930885a6e63cb.
- The subsequent Biner CI run was queued for the preceding test-only commit afaeeb88...; a completed PASS for the latest 54964a0... head is not yet evidenced. Restore and G0-537 QA outcomes for the corrected head are also pending.

## Market provider terms recheck

- Twelve Data Terms of Use last updated 28 November 2026. Its data licence limits default use to Internal Use; external display/redistribution requires the applicable subscription tier, add-on or separate written agreement. Its business pricing page states that Venture/Enterprise/Enterprise+ plans support commercial customer display subject to exchange licensing; non-US price data needs additional approval and redistribution needs a separate agreement. Basic is not licensed for commercial use.
- Kraken API documentation states that prior permission is required for certain non-personal commercial use of publicly accessible API data, including market data; the listed contact is marketdata@kraken.com.
- Binance API Market Data Terms version 1.0, last updated 4 December 2026, grants a non-commercial CC BY-NC-SA licence; commercial use requires a separate written enterprise data licence.
- No BINER-specific provider entitlement, exchange permission or redistribution agreement is evidenced. Provider licensing remains BELUM DIKETAHUI / NO-GO.

## Decision

**GATE0_DECISION: NO-GO.**

Critical blockers reconfirmed: production D1 remains at 0028 with 100,000.00 Koin cap and incomplete BATCH_QUOTA retirement; no Owner bootstrap binding/guard row, no auth_epoch or Admin assignment schema; all 12 production users are CLOSED (cause BELUM DIKETAHUI); exact-head corrected CI/restore/QA not yet passed; PR #170 remains Draft with zero formal reviews; public visual comparison and full route captures remain incomplete; Market Reference symbols/timeframes/freshness and provider entitlement remain unaccepted.

## Change boundary

- Updated only QA test and restore trigger on existing PR #170 candidate branch.
- Audit evidence/docs are committed only to existing audit/gate0-v11; no audit docs are deployed.
- No public/auth source, production Worker, production D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.


## Run 547 — current-main source contract cross-check

Current-main source file blob: src/koin-engine.js, SHA 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.

- Lines 55–68 use crypto.getRandomValues with rejection sampling for unbiased secure integer selection.
- Lines 104–145 resolve GLOBAL first, block all scopes when the global Koin pause is active, apply an effective PER_USER override only to its target user, otherwise fall back to GLOBAL, and force distributionMode=PROBABILITY.
- Lines 187–198 define the independent winning-profit component as 85–95 inclusive in one-point steps, total return 18,500–19,500 basis points, and stake bounds 100.00–50,000.00 Koin.
- Lines 200–215 validate only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with 15/30/45/60/300-second rounds.
- Lines 241–260 store scope, effective Winrate, policy versions, effective time, target user, PROBABILITY and the separate payout rule in the round snapshot; server outcome uses secureRandomInt(10,000) against effective Winrate basis points.
- Lines 163–184 settle only due RUNNING rounds, choose the 85–95 profit component only for planned MENANG, use integer ceiling arithmetic, and guard the state transition with WHERE status='RUNNING'.
- Lines 347–363 reject client-supplied payout/mode/batch fields and force PROBABILITY for GLOBAL policy writes.

This confirms the current-main source contract for the BOS 19 December payout correction and the 15 December PROBABILITY-only amendment. It is not deployed-source proof: the production Worker remains v89 and production D1 remains 0028. Current-main migration inventory after 0028: 0029_global_winrate_requires_explicit_admin_configuration.sql (no-op), 0030_koin_canonical_market_reference_symbols.sql, 0031_seed_global_winrate_50.sql, 0032_koin_max_stake_50000.sql and 0033_retire_batch_policy_writes.sql; the QA candidate additionally contains 0035_auth_session_generation.sql, 0039_admin_user_assignments.sql and 0040_retire_batch_quota_write_paths.sql. Production parity and live outcome/ledger acceptance remain NO-GO.


## Run 547 — QA D1 preflight and exact fixture recheck (2026-12-27T10:30+07:00 Asia/Jakarta)

The existing QA target is distinct from production: biner-qa-db, UUID 9e9c1359-db5b-4837-a53e-bc63ef38a07a (production biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485). Read-only SELECT confirms 38 migrations with head 0041_koin_topup_qris.sql; 2 active QA users (1 Owner, 1 Admin); one owner_guard row linked to the active Owner; one enabled Global policy at 5,000 bp / 50.00% / PROBABILITY; and one matching POLICY_ENABLED audit row attributed to the Admin. Query metadata: rows_written=0, changed_db=false.

The exact G0-537 acceptance script checks this precise existing fixture and exits with QA_ALREADY_VERIFIED rather than recreating identities when the fixture matches. Workflow #52050668310 is still running its source/regression stage; the remote QA acceptance step has not yet completed. The production D1 remains untouched.


## Run 547 — migration inventory and canonical-symbol parity

The repository tree confirms the following migrations exist on current main after 0028: 0029_global_winrate_requires_explicit_admin_configuration.sql (no-op), 0030_koin_canonical_market_reference_symbols.sql, 0031_seed_global_winrate_50.sql, 0032_koin_max_stake_50000.sql and 0033_retire_batch_policy_writes.sql. The QA candidate additionally contains 0035_auth_session_generation.sql, 0039_admin_user_assignments.sql and 0040_retire_batch_quota_write_paths.sql. Production D1 is still at 0028, so all these migrations remain unapplied there.

The actual production koin_rounds table CHECK currently permits only the legacy .vxc symbols (XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc). Current-main API validation permits the four canonical visual references (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD). Migration 0030 is the source change that expands the table constraint while retaining historical .vxc rows; it is not live in production. This is a further concrete API/schema parity blocker.

Migration 0031 seeds the initial Global 50.00% policy only when an active Admin or Owner actor exists. The production aggregate currently shows 12 users, all CLOSED; therefore the migration's actor subquery would return no row and would not create the Global policy on the current snapshot. The QA database has the required active Owner/Admin fixture and a verified 50.00% Global policy, but this is not production evidence.


## Run 547 — legacy financial API and table recheck

Current-main src/index.js lines 575–615 place legacy wallet, transaction, deposit, withdrawal, exchange, trading, Dipay invoice/callback and old Admin/Owner financial routes behind isLegacyFinancialApiRoute(); routeApi() returns HTTP 410 LEGACY_FEATURE_DISABLED before normal handlers. The production D1 still retains deposit_requests, withdrawal_requests and exchange_trades tables, but each currently has 0 rows. No dipay_invoices, trades or positions table exists in the current D1 schema. Koin accounts, Koin ledger and Koin rounds also have 0 rows.

This is current-main source plus a production read-only count; the deployed v89 endpoint behavior is separately supported by the Run 546 live config and deployed-source evidence. No production write occurred (rows_written=0, changed_db=false).


## Run 547 workflow result update (2026-12-27T10:34:03+07:00 Asia/Jakarta)

- Exact candidate head: 54964a0a6d3bd205c8bea6cf21d930885a6e63cb.
- Biner CI #52050671529: PASS. The workflow ran npm run check && npm test; 493 tests, 492 passed, 0 failed, 1 skipped. The corrected schema bridge now expects 503 / KOIN_SCHEMA_UPGRADE_REQUIRED at migration states 0035 and 0039, and 200 after 0040.
- G0-537 QA #52050668310: PASS. Direct QA acceptance verified the existing biner-qa-db fixture: one active Owner, one active Admin, one owner_guard row, Global Winrate 50.00% / 5000 bp / PROBABILITY enabled, Admin actor and matching POLICY_ENABLED audit. The script returned QA_ACCEPTANCE_ALREADY_VERIFIED and did not recreate the fixture.
- Production-snapshot restore #52050668350: production snapshot export (read-only), exact D1 0028 verification, isolated local restore, candidate migration application, clone integrity and Global-policy checks all completed successfully. The exact-candidate regression suite is still running; final restore PASS and ephemeral snapshot cleanup are pending.
- Production Worker/D1 and all production user/Koin data remain unchanged.


## Run 547 final restore result (2026-12-27T10:35:03+07:00 Asia/Jakarta)

Restore workflow #52050668350 on exact candidate HEAD 54964a0a6d3bd205c8bea6cf21d930885a6e63cb: SUCCESS.

- Production D1 export was read-only: 55,053 bytes; SHA-256 395271c9399669c477ae8ab02a78bb9bd0a985856666ffbe2ad87afc52d61baa.
- Snapshot verifier: exact migration 0028, integrity PASS, foreign-key check PASS; auth_epoch ABSENT; Admin assignments ABSENT; Top Up orders ABSENT; Owner count 0; owner_guard count 0; user count 12.
- Restore and candidate migrations ran only on isolated local D1. Restored local migration history, integrity, foreign keys, canonical Koin symbols, 50,000.00 Koin cap and BATCH_QUOTA retirement all PASS.
- Important: the Global seed did NOT create a policy on the restored production snapshot. Exact verifier output: GLOBAL_WINRATE_SEED_50=NO_ACTIVE_ADMIN_ACTOR; GLOBAL_POLICY_STATE=NOT_CONFIGURED; GLOBAL_POLICY_ROWS=0; ACTIVE_GLOBAL_POLICY_ROWS=0. This is expected from the snapshot's 12 CLOSED users and zero Owner. The restore workflow completed successfully because it records this missing-actor state; this is not Global 50.00% acceptance.
- Exact candidate source/regression suite on the restored clone: 493 tests, 493 passed, 0 failed, 0 skipped. Ephemeral production and restored SQL files plus Wrangler state were removed by the workflow cleanup step.
- Separate biner-qa-db Owner/Admin/Global 50 acceptance remains PASS; prior fresh direct Owner credential / Owner-created Admin rehearsal is documented in Run 537 workflow #51982902703. Current Run 547 QA workflow #52050668310 verified the existing fixture and did not recreate identities.

This closes the exact-head restore and regression subtask, but not Gate 0. Production still has no active Owner/Admin, no Global policy, D1 0028, the 100,000.00 cap and legacy symbol/batch write guards.


## Run 547 closure update (2026-12-27T10:36:30+07:00 Asia/Jakarta)

The corrected-head workflows are now final:
- Biner CI #52050671529: SUCCESS; npm run check and npm test passed; 493 tests, 492 pass, 0 fail, 1 skipped.
- G0-537 QA #52050668310: SUCCESS; QA fixture readback and Global 50.00% / PROBABILITY / Admin-attributed audit PASS. The fresh direct Owner credential/Admin creation rehearsal remains evidenced by earlier workflow #51982902703; this run did not recreate existing QA identities.
- Production snapshot restore #52050668350: SUCCESS; export read-only (55,053 bytes, SHA-256 395271c9399669c477ae8ab02a78bb9bd0a985856666ffbe2ad87afc52d61baa); exact 0028 snapshot, local restore, migrations, integrity/FK, canonical symbols, 50,000 cap, batch retirement and 493/493 local tests PASS; ephemeral snapshot files cleaned. Global seed result remains NO_ACTIVE_ADMIN_ACTOR / NOT_CONFIGURED / 0 rows on the production snapshot clone.

The exact-head CI/QA/restore subtask is CLOSED. Gate 0 remains NO-GO because production has no active Owner/Admin, no Owner guard row, no auth_epoch/assignment schema, no Global policy, D1 0028, 100,000.00 Koin cap, legacy symbol CHECK, and incomplete production parity. PR #170 remains Draft with zero formal reviews; public baseline and Market Reference licensing/data acceptance remain incomplete.

**Next exact task:** G0-548-PRODUCTION-PARITY-OWNER-BOOTSTRAP-PUBLIC-MARKET-INDEPENDENT-REVIEW-001.
