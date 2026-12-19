# Run 329 — G0-RUN329-LIVE-AUTHORITY-CI-D1-RECONCILIATION

**Timestamp:** 2026-12-19T10:31:28+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection + isolated GitHub audit-branch documentation; no production mutation.

## Authority reopened and verified

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: PASS. Manifest payload: **64/64** files match recorded byte sizes and SHA-256 hashes.
- The 11 December ZIP remains immutable. The 15 December amendment governs PROBABILITY-only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00 Koin, initial Member Koin 0, Admin-manual provisioning and disabled Top Up. BOS's direct 19 December correction governs only the payout range: profit component 0.85–0.95 inclusive, step 0.01; total return 1.85x–1.95x including stake. Admin Winrate 0.00%–100.00% is separate and controls MENANG/KALAH.
- Koin remains closed-loop non-cash with no IDR/Rupiah value or conversion. Market Reference is visual only.

## Repository and exact-head validation

- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Current main/base SHA: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Product reconciliation PR #127: branch `fix/product-contract-reconciliation-20261219`, exact head `e2c68c6eeb82bbce48ae269cc93946b5b6c1ee7b`, OPEN/DRAFT. Actions run #50433956503 (run #2104): **SUCCESS**; source packing, dependency install, full migration history on isolated local D1, `npm run check`, and `npm test` passed. Test result: **419 passed, 0 failed, 0 skipped, 0 TODO**. Production deploy job: **SKIPPED**.
- PR #127 contains the dated BOS payout addendum, correction of stale README/package/valuation wording, migration-reference and execution-workflow corrections, regression tests, and authenticated Member-only removal of the dormant Top Up detail route. The disabled “Segera Hadir” placeholder remains. No public/auth render path, Worker API, migration, or deployment configuration is changed by the PR. PR remains unmerged pending Gate 0 and release review.
- Auth/security PR #128: branch `security/csrf-cookie-context-main-20261219`, exact head `5bc6846bd1452f6e6814d72f693c748a5f10aeae`, OPEN/DRAFT. Actions run #50436204059 (run #2107): **SUCCESS**, **412 passed, 0 failed, 0 skipped, 0 TODO**; production deploy job **SKIPPED**. It changes only `src/index.js` and Wrangler/local-D1 auth integration tests. No independent review thread was present at this check; production Owner readiness remains unproven.
- Market candidate PR #124 remains OPEN/unmerged. Its exact-head CI #1941 reports 438/438 passing in isolated local D1. Commercial external-display entitlement, exchange/region rights, exact BTC/USDT and ETH/USDT mapping, production plan and secret remain BELUM DIKETAHUI; no secret was read or changed.

## Cloudflare production identity

- Worker: `biner`, version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**, deployed 2026-12-15T04:30:16.168586Z.
- Domain: `biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker v89 predates current main. Exact deployed source parity with current main is not established in this run.

## Production D1 read-only findings

- 24 application tables are present; applied migration head remains `0028_winrate_multiplier_contract.sql`.
- SELECT-only counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `owner_guard=0`.
- The production settlement trigger already accepts profit 85–95 and total multiplier 18500–19500 basis points, matching the 19 December payout correction.
- Production `koin_policy_config_only_winrate` rejects new BATCH_QUOTA policy rows and `koin_round_probability_only` rejects BATCH_QUOTA rounds. However migration 0033 is not applied and the live `koin_policy_batches` table has no retired INSERT/UPDATE guards yet; historical storage remains writeable at the D1 table boundary. Main source returns HTTP 410 for `GET /api/admin/koin/batches`; prior v89 bundle evidence shows the deployed endpoint still lists historical batch rows.
- Production `koin_round_validate_stake_bounds` still enforces a 100,000.00 Koin maximum (10,000,000 cents). Migration 0032, which changes new-round maximum to 50,000.00 Koin (5,000,000 cents), is not live.
- Migration 0031 Global 50.00% seed and migration 0033 batch-table retirement are also not live.
- Every D1 query was SELECT-only; D1 Studio reported `rows_written=0`. No write was sent; `changed_db=false` by operation scope.

## Gate 0 decision

**GATE0_DECISION: NO-GO.** Source and isolated CI now verify the current product rules, but production remains behind main on Worker v89 and D1 0028. Critical open items:

1. Production migration parity for 0031–0033, subject to Gate 0 and explicit release workflow.
2. Owner singleton/credential custody: production Owner and `owner_guard` are both zero; PR #128 is candidate-only.
3. Public route HTTP/screenshot baseline and same-viewport visual comparison.
4. Market Reference exact symbols/timeframes and external-display licensing/entitlement.
5. Production D1 restore rehearsal and Worker traffic rollback compatibility; Time Travel bookmark presence alone is not a restore test.
6. Live Koin acceptance and A/B ownership cannot be exercised while production Koin accounts, ledger, policies and rounds are empty and no controlled test account exists.

## Change boundary

No public page, auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, secret, domain or traffic was changed. No migration, provisioning, DDL/DML, deployment or settlement was executed. Audit documentation only.

**Next exact task:** `G0-RUN330-OWNER-PR128-REVIEW-AND-RESTORE-ROLLBACK-REHEARSAL` — obtain independent review of PR #128; rehearse the production snapshot restore entirely in isolated local D1; prove the rollback compatibility matrix for current main/production v89 without changing production.
