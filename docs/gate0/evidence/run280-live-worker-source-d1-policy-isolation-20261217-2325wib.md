# Run 280 — live Worker source-map, production D1, and Koin isolation recheck

Timestamp: 2026-12-17T23:25:39+07:00 (Asia/Jakarta)

## Authority verification

- Package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Source filename in the package authority: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP integrity: unzip -t PASS.
- Manifest: revision 7, date 2026-12-11, 64 files declared and 64/64 file byte counts and SHA-256 values verified.
- README.md at package root remains the highest authority. No 99_ARSIP_NON_AKTIF content was used as active instruction.

## Current resource identity

- Repository: aryaandrayugabali01-hue/bin.
- Main: 52880de973c59bb2e2f6832b79fca4edd250e80f.
- Audit branch before this run: 0c67781fac88c936917b5ceece7987e009251997.
- Worker: biner, version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Active deployment: f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z, traffic 100% to version 89.
- Version 89 upload metadata: created 2026-12-15T04:30:15.055542Z.
- Worker D1 binding: DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker settings expose binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and DB. No secret values were read. OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY are absent from the deployed binding metadata.
- Domain: https://biner.my.id.

## Deployed Worker source evidence

The Cloudflare Worker content endpoint GET /accounts/{account_id}/workers/scripts/biner/content/v2 returned the deployed module and source map. The source map contains sourcesContent for src/index.js, src/koin-engine.js, and src/ui.js. The deployed source content lengths are 57,313, 35,447, and 560,844 characters respectively.

Verified deployed src/index.js behavior:
- Line 593 chooses biner_owner_session for every /api/owner/* path. There is no first-time bootstrap exception selecting biner_session.
- Lines 651–659 implement /api/owner/bootstrap, require OWNER_USERNAME/OWNER_PASSWORD configuration checks and BINER_BOOTSTRAP_KEY, and receive the already-authenticated user selected by the Owner-only namespace.
- The deployed source does not contain CROSS_ORIGIN_FORBIDDEN protection.
- The deployed source does not contain requireKoinAdminUser or an Owner-session fallback for /api/admin/koin/*.

Verified deployed src/koin-engine.js behavior:
- Lines 136–138 hard-code distributionMode to PROBABILITY.
- Lines 187–190 set MIN_WIN_PROFIT_PERCENT=85 and MAX_WIN_PROFIT_PERCENT=95.
- The deployed Koin engine contains no BATCH_QUOTA implementation.

This is a direct deployed-source inspection, not an inference from mocks or current main. Current main commit 52880de973c59bb2e2f6832b79fca4edd250e80f is later than the active version-89 upload and is not the deployed Worker source.

## Current main and PR evidence

- Main commit 52880de973c59bb2e2f6832b79fca4edd250e80f includes Owner singleton guard, Owner bootstrap session selection, and Origin/Fetch-Metadata protection.
- Main CI run 50046923240 (run number 1542) completed successfully. Its validation job applied full migrations to isolated local D1 and ran npm run check && npm test. Deploy-production was skipped.
- PR #106 remains open, head f58488b1a4a72fd44190e2e11cef0e393114cf99 against main 52880de973c59bb2e2f6832b79fca4edd250e80f. Exact-head CI run 50054849405 (run number 1547) passed; deploy-production was skipped.
- PR #106 formal review list and review-thread list are empty. Codex review metadata says code_review completed without findings, but security_review status is null. This is not evidence of a completed formal security review.
- PR #107 was opened as a draft test-only PR from qa/gate0-koin-isolation-20261217. It adds tests/gate0-koin-account-isolation.test.mjs for Member A/B account and statistics, round list, and ledger isolation, including foreign user_id query-parameter tampering. Head commit: 6e6425090bb1c78b3ee76637361170670a3ebc7c. CI had not yet appeared at the time of this report. The PR is not merged.

## Production D1 read-only snapshot

Actual tables include users, sessions, owner_guard, koin_accounts, koin_admin_operations, koin_ledger, koin_policy_audit, koin_policy_batches, koin_policy_control, koin_policy_versions, and koin_rounds.

Counts:
- Applied migrations: 28; newest recorded migration ID is 28.
- Users: 1 admin, 3 user, 0 owner.
- owner_guard: 0.
- koin_accounts: 0.
- koin_ledger: 0.
- koin_rounds: 0.
- koin_policy_versions: 0.
- koin_policy_batches: 0.
- koin_policy_audit: 0.
- Legacy wallets: 18.

The production SELECT results report rows_written=0 and changed_db=false. No DDL, DML, migration, provisioning, or restore was run.

## Product-contract drift in current main

- Current src/koin-engine.js resolves GLOBAL/PER_USER but always returns PROBABILITY. Its tests explicitly assert that BATCH_QUOTA is unsupported.
- Current main payout code remains 85–95%, not the ZIP-required 89–95%.
- Migration 0028 installs a PROBABILITY-only policy/round contract. Migration 0030 expands canonical market symbols but reinstalls a trigger that rejects non-PROBABILITY round distribution; it does not deliver BATCH_QUOTA.
- Migration 0029 seeds a Global 50.00% policy. The active ZIP specifies GLOBAL as the default scope but does not specify a fixed initial 50.00% target. The initial target value remains BELUM DIKETAHUI from the active package.
- Migrations 0029 and 0030 exist on main but are not applied in production; production is at migration 28.

## Public baseline and QA

- Direct web retrieval of /, /privacy, and /terms returned internal access errors in this run. No new screenshot or HTTP status was obtained; prior screenshot evidence remains retained and the public baseline stays PARTIAL.
- PR #106 and main CI validation passed; both production deployment jobs were skipped.
- PR #107 validation is pending/not yet visible.
- No production public page, Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, or session was changed.

## Gate 0 decision

GATE 0 remains NO-GO. Critical production evidence shows an unreachable first Owner bootstrap, absent Owner secret bindings, no deployed CSRF guard, no Owner fallback to Koin Admin APIs, PROBABILITY-only outcome, 85–95% payout, and no Koin operational records. Koin A/B account/list/ledger/statistics test coverage is being added in PR #107 and remains pending CI.

Next exact task: verify PR #107 exact-head CI and add any missing Koin/Admin policy ownership regression tests; then refresh the Gate 0 decision matrix and continue the production backup/restore and Worker rollback evidence.


## Post-report PR #107 validation result

- PR #107 head 6e6425090bb1c78b3ee76637361170670a3ebc7c completed CI run 50102286347 (run number 1578) successfully.
- The validation job completed the full local D1 migration history, source packing, npm run check, and npm test.
- Test summary from the exact-head job log: 364 tests, 364 passed, 0 failed.
- Deploy existing BINER Worker job was SKIPPED.
- PR #107 remains draft/open and is not merged. The six new A/B checks cover account/statistics, round list, and ledger reads for both Member identities using a synthetic D1 mock and assert foreign user_id query parameters do not alter session-owned binds. This closes service-level unit coverage but does not replace full Worker + local D1 integration coverage.


## PR #107 second validation — SQLite D1 A/B integration added

- PR #107 head after integration assertions: e12080db57332a2addb9b8aaf10b0e0dc916f777.
- Added Member A/B reads for /api/koin/account (including aggregate statistics), /api/koin/rounds list, and /api/koin/ledger to tests/koin-engine-d1.integration.test.mjs. Each request includes the opposite Member's user_id query parameter and asserts only the authenticated Member's own data is returned. The existing in-memory SQLite D1 integration fixture already provisions separate A/B accounts, settles distinct outcomes, and reconciles each ledger.
- Exact-head CI run 50103136341 (#1583) completed SUCCESS: full local migration history, source packing, npm run check, npm test; 364 passed, 0 failed. Deploy-production SKIPPED.
- The PR also retains the six synthetic query-bind tests in tests/gate0-koin-account-isolation.test.mjs. PR #107 remains draft/open and unmerged. These tests are QA-only and use in-memory SQLite or a synthetic D1 mock, not production D1.


## Production D1 schema/trigger verification

Read-only sqlite_master inspection of production biner-db confirms the actual migration-28 schema:
- koin_policy_versions table CHECK permits PROBABILITY or BATCH_QUOTA structurally, but trigger koin_policy_config_only_winrate rejects any Global policy whose mode is not PROBABILITY or whose batch_size is non-null.
- koin_rounds table CHECK permits PROBABILITY or BATCH_QUOTA structurally, but trigger koin_round_probability_only rejects any non-PROBABILITY mode, batch_id, or batch_position. It also enforces payout snapshot bounds min_total_multiplier_bp=18500 and max_total_multiplier_bp=19500.
- koin_rounds symbol CHECK is still limited to legacy .vxc symbols, and payout columns remain bounded to 85–95. Migration 0030 with canonical symbols has not been applied.
- The two production triggers were read directly from sqlite_master; they are not inferred from current main migration files. Query metadata: rows_written=0.


## PR #107 third validation — Per User precedence, disable fallback and Global pause

- PR #107 head 19df04e6824efc46d862a2dd3fc61317fd145923 passed CI run 50104316052 (#1587): 364 tests passed, 0 failed; full local migrations, source packing, npm run check and npm test passed; deploy-production SKIPPED.
- The SQLite D1 integration test now differentiates policy values: Global=100%, Member A Per User=75%; A resolves to 75% while B remains Global 100%. It then sets Global=0%, confirms Global pause blocks a new round for Member A despite the active Per User override, resumes Global, disables Member A's override, and confirms both A and B fall back to Global 0%.
- A/B account/balance, aggregate statistics, round-list and ledger read tampering assertions remain passing. PR #107 remains draft/open and unmerged.
