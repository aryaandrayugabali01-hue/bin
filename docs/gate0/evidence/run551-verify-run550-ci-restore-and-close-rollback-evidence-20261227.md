# Gate 0 Run 551 — exact-head CI, restore, rollback and production recheck

**Timestamp:** 2026-12-27T14:26:25+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**main HEAD:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**QA candidate:** `qa/gate0-owner-auth-clean-main-20261224-run468`  
**Exact candidate commit:** `df60c3abf188a8b2c44da5e7860452c911e9b695`  
**PR:** [#170](https://github.com/aryaandrayugabali01-hue/bin/pull/170), Draft/open; zero formal review submissions and zero inline review threads at audit time.

## 1. Authority package

- Materialized the exact Library package again.
- SHA-256 matched the pinned value.
- `unzip -t` passed.
- Package root is `BINER_Rencana_Pengerjaan_Member_v1.1/`; its authoritative `README.md` is nested at that package root. No standalone archive-root README entry exists.
- Applied the BOS 15 December PROBABILITY-only amendment and 19 December payout correction as scoped overrides: BATCH_QUOTA retired; initial Global 50.00%; stake 100.00–50,000.00 Koin; profit component 0.85–0.95 inclusive; no Rupiah conversion.

## 2. Exact-head CI #4254

[GitHub Actions #4254](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52068965520) on the exact candidate commit completed successfully.

- `npm run source:pack`: PASS.
- Full migration history applied to isolated local D1: PASS.
- `npm run check && npm test`: PASS.
- Test totals: 494; 493 passed, 0 failed, 1 skipped.
- Existing Worker deploy job: SKIPPED.

## 3. Exact production-snapshot restore #762

[GitHub Actions #762](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52068962013) completed successfully on the exact candidate commit.

- Production D1 export was read-only.
- Exported snapshot was verified as exactly migration 0028 before local migration.
- Restore, candidate migrations, SQLite integrity check and foreign-key check: PASS on isolated local D1.
- Restored candidate regression suite: 494/494 PASS, 0 failed, 0 skipped.
- Temporary production snapshot and local D1 files were removed from the ephemeral runner.

The exact rollback integration test passed:

`schema-aware Worker retained before migration 0035/0039 is a safe rollback build after migrations`.

It uses one isolated clone beginning at D1 0028, retains the same schema-aware Worker build, applies migrations 0035, 0039 and 0040, then starts the retained Worker against the migrated clone. Assertions passed for Member session continuity, Owner login, Owner-created first Admin, Admin login, exactly one enabled Global 50.00% PROBABILITY policy attributed to that Admin, exactly one matching immutable `POLICY_ENABLED` audit event, Admin assignment, and auth_epoch session revocation. The separate regression also reproduces that production Worker v89 is not rollback-compatible after auth_epoch/assignment migrations.

**Rollback rehearsal status:** PASS on isolated local D1. This is not a production deployment or authorization to migrate production.

## 4. Remote QA #18 — fail-closed schema drift

[GitHub Actions #18](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52068962046) completed with failure at the preflight migration-manifest assertion.

- Source/regression checks: 493 passed, 0 failed, 1 skipped.
- Remote QA D1 has 38 applied migration names; exact candidate repository has 36.
- Extra remote QA migrations: `0038_koin_market_master_v3_symbols.sql` and `0041_koin_topup_qris.sql`.
- The script stopped at `scripts/run-g0-537-qa-acceptance.mjs:153` before fixture acceptance or D1 mutation.
- No QA D1 write was performed. This QA database is not accepted as exact-candidate evidence.

The fail-closed behavior is correct. The 0038/0041 remote QA drift remains unresolved and must not be treated as part of the approved product schema.

## 5. Fresh production Worker and D1 snapshot

Cloudflare Worker architecture was re-read at 2026-12-27T14:27:27+07:00. The active deployment remains v89 at 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. Existing custom domain and D1 binding remain attached.

Cloudflare D1 Studio read-only SELECTs against `biner-db` confirmed:

- 24 application tables.
- `d1_migrations`: 28 rows; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate user states: 1 Admin/CLOSED, 1 Member/ACTIVE, 11 Member/CLOSED (13 total). The prior Run 550 aggregate was 12; reason for the changed aggregate is BELUM DIKETAHUI. No personal records were read.
- `owner_guard` table exists with 0 rows.
- `admin_user_assignments` absent.
- `users.auth_epoch` and `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_ledger`, and `koin_rounds`: 0 rows.
- Existing `koin_policy_versions` and `koin_rounds` table definitions still allow the legacy BATCH_QUOTA mode; `koin_rounds.symbol` still constrains the legacy `.vxc` catalog.
- Production stake bound remains the legacy 100,000.00 Koin trigger recorded in the Run 550 schema inspection; migration 0032 is not live.

Every D1 Studio step was SELECT-only and reported `rowsWritten=0`. No production D1 state was changed.

## 6. Backup and retention evidence

Cloudflare's current [D1 Time Travel documentation](https://developers.cloudflare.com/d1/reference/time-travel/) states 7-day retention on Workers Free and 30-day retention on Workers Paid; restore overwrites the database in place and is destructive. The official [D1 limits page](https://developers.cloudflare.com/d1/platform/limits/) was updated 23 December 2026 and repeats the 7/30-day limits. The [D1 export-to-R2 workflow example](https://developers.cloudflare.com/workflows/examples/backup-d1/) is the documented path for retaining exports beyond the Time Travel window.

A bookmark at least 18 days old was observed in Run 550, but the current account plan and maximum retention remain BELUM DIKETAHUI. No production restore or export-to-R2 configuration change was performed.

## 7. Decision and safety

**GATE 0: NO-GO.**

Closed in this run:
- Exact-head CI #4254.
- Exact production snapshot restore #762.
- Schema-aware rollback rehearsal after migrations 0035/0039/0040.
- First Owner-created Admin and Admin-attributed Global 50.00% acceptance on isolated local D1.

Still open:
- Production D1 remains at 0028 and Worker v89 remains at 100%.
- Owner credentials/Owner singleton absent in production.
- Production auth_epoch and Admin assignment schema absent.
- Production stake cap and symbol catalog remain legacy.
- Remote QA D1 schema drift 0038/0041.
- Public route/visual baseline and pixel comparison incomplete.
- Market feed mapping, freshness and commercial display rights not evidenced.
- PR #170 independent security review not present.
- Production live acceptance and release authorization not complete.

Production Worker, D1, secrets, bindings, domain, public pages, users, balances, ledger, rounds and settlements were **not changed**. No production migration, deployment, provisioning, DML or destructive restore was run.

**Next exact task:** `G0-552-PRODUCTION-PARITY-OWNER-PREFLIGHT-PUBLIC-MARKET-AND-INDEPENDENT-REVIEW-001`.
