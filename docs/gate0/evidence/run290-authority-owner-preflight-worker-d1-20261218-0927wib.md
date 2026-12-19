# Run 290 — authoritative ZIP, Owner preflight, Worker and D1 reconciliation

**Started:** 2026-12-18T02:27:20Z / 2026-12-18T09:27:20+07:00 (Asia/Jakarta)  
**Reference:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Archive SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package revision:** 7, 2026-12-11; archive CRC PASS; manifest 64/64 byte counts and SHA-256 PASS.

## 1. Authority resolution

The latest user instruction explicitly reasserts the 11 December package as the sole active product authority. Repository material describing a 15 December amendment is superseded for this execution.

Material conflicts:
- Active ZIP retains `BATCH_QUOTA`; current main and production triggers reject it.
- Active ZIP requires profit factor 0.89–0.95; current main migration 0028 and production trigger accept 0.85–0.95.
- Active ZIP makes GLOBAL the default scope but specifies no initial numeric target; current main migration 0029 seeds 50.00% and UI falls back to 50.00%.
- Active ZIP defines Koin as non-cash with no monetary exchange value; the persisted execution checkpoint still contains an obsolete 1 Koin = Rp100 conversion statement.
- Active data/API contract records stake minimum/maximum as BELUM DIKETAHUI; production trigger 0026 imposes 100.00–100,000.00 Koin.

No product implementation was changed to resolve these conflicts because Gate 0 remains NO-GO. Draft PR #113 removes the unsupported numeric seed and UI fallback, but is unmerged and does not address BATCH_QUOTA or 89–95%.

## 2. Repository and branch

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Existing audit branch `audit/gate0-v11` pre-run HEAD: `2c27bb820b9093bfa23a8add391988a93b2b1ad8`; compare against current main: 808 ahead / 5 behind. It remains the existing audit-only branch.
- Main contains `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` and a checkpoint with superseded rules. The latest user instruction takes precedence for this execution.

## 3. Worker and Owner secrets

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Run 289 source-map evidence matched 9/9 embedded modules to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current Cloudflare version metadata itself has no commit SHA. v88 source lineage remains BELUM DIKETAHUI.
- Live secret-name inventory (names only): ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Missing: OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY. No secret values were read.
- Production D1 role counts: one ACTIVE Admin, three ACTIVE users, zero Owner; `owner_guard` rows = 0.

## 4. Owner preflight bug and non-production fix

Runtime source `src/index.js` supports two valid modes:
1. Direct login: OWNER_USERNAME and OWNER_PASSWORD must both be present.
2. First-time bootstrap: both direct credentials must be absent and BINER_BOOTSTRAP_KEY must be a valid 256-bit hex value.

A partial direct-credential pair is rejected even if a bootstrap key exists. Main's `scripts/check-owner-secrets.mjs` incorrectly required all three names simultaneously, rejecting both valid runtime modes.

A minimal mode-aware fix and synthetic tests were committed to branch `fix/gate0-owner-secret-preflight-modes-20261218`, commit `49c4b9654a61015cd03fff2752464bb2c3152358`, draft PR [#114](https://github.com/aryaandrayugabali01-hue/bin/pull/114). Only `scripts/check-owner-secrets.mjs` and `tests/owner-secret-preflight.test.mjs` changed. Test cases cover direct mode, bootstrap-only mode, partial-pair rejection, no-mode rejection, precedence, and non-access to secret values. CI run 50210292224 subsequently completed SUCCESS with 378/378 tests; deploy was SKIPPED.

## 5. Live D1 evidence (SELECT only)

- Database: `biner-db`; binding: `DB`; UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; storage version: `production`; 24 tables.
- Applied migration watermark: 0028 `0028_winrate_multiplier_contract.sql`; 0029 is not applied.
- Aggregate counts: users 4 (1 Admin, 3 Member); Owner guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; Admin Koin operations 0; legacy wallets 18; legacy ledger 0.
- `koin_policy_control`: one row, `is_paused=0`; no active Global or Per User policy.
- `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA and batch fields.
- `koin_round_validate_settlement` enforces 85–95% profit and 1.85x–1.95x total multiplier.
- `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin, which is not established by the active contract.
- The current PROBABILITY schema path uses materialized available/reserved cents, atomic reserve/settlement triggers, immutable ledger events and idempotency. Production contains no Koin account/round rows, so live account-level behavior is not exercised.
- D1 Studio reported `rowsWritten=0`; no DDL, DML or remote migration was executed.

## 6. CI, backup and rollback

- Current main commit `5702e7ca`: Actions run 50152270248 validation SUCCESS; deploy job SKIPPED.
- PR #113 exact head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`: Actions run 50183500595 validation SUCCESS; source pack, `npm run check`, `npm test`, and full local D1 migrations passed; 377/377 tests, 0 failed; production deploy SKIPPED.
- PR #114 CI run 50210292224 was IN_PROGRESS when recorded.
- D1 current, 7-day and 8-day bookmark lookups returned bookmarks. The 30-day lookup returned HTTP 500 / Cloudflare error 7500; plan tier and effective maximum retention remain BELUM DIKETAHUI. No restore was attempted.
- Cloudflare D1 documentation (updated 2026-12-08) specifies 7-day Free / 30-day Paid retention and warns that restore overwrites the database in place: https://developers.cloudflare.com/d1/reference/time-travel/
- Cloudflare Workers rollback documentation (updated 2026-11-19) states rollback creates a new 100%-traffic deployment but does not roll back connected D1 resources: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- Worker v88 source lineage and an end-to-end rollback rehearsal remain unverified.

## 7. Market and public baseline

- Run 289 remains the last successful live market probe: Kraken/live/not-stale; required XAU/USD and EUR/USD were absent and GOLD was a PAXG proxy. Direct web opens of `/api/market` and `/api/config` failed in Run 290, so no new market feed claim is made.
- The D1 round-symbol constraint contains legacy `.vxc` symbols; mapping to the ZIP's visual-only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD remains BELUM DIKETAHUI.
- Public route/screenshot evidence remains Run 289 (19 GET paths, 16×200, 2×404, 1×410; five desktop screenshots). Numeric pixel-diff/SSIM remains pending; this run did not repeat the public route smoke.

## 8. Production change statement

No public/auth page, Worker deployment, D1 row, migration, balance, ledger, round, settlement, user, session or secret was changed. All production database activity in this run was SELECT-only. `rows_written=0`; `changed_db=false`.

**GATE0_DECISION: NO-GO.** Functional implementation, production migration, Koin provisioning, live rounds and production deployment remain blocked until the critical matrix is fully evidenced.

**Next exact task:** `G0-RUN291-VERIFY-PR114-EXACT-HEAD-CI; RECONCILE-OWNER-PREFLIGHT-AND-LIVE-V89-SECRET-MODES; CONTINUE-LOCAL-D1-ZIP-CONFORMANCE-TESTS`.


## CI completion — PR #114 — 2026-12-18T09:38+07:00

- Draft PR #114 head `49c4b9654a61015cd03fff2752464bb2c3152358` completed GitHub Actions run `50210292224` SUCCESS.
- `validate` job passed source packing, dependency installation, full local D1 migration history, `npm run check`, and `npm test`; exact test output: **378 passed, 0 failed, 0 skipped**. The production Worker deploy job was **SKIPPED**.
- Local isolated reproduction also passed 9/9 targeted Owner preflight tests.
- PR #114 remains Draft/open/unmerged. Production Owner secret names are still absent and no Owner/owner_guard record exists. No production secret, Worker, D1, user or session was changed.
