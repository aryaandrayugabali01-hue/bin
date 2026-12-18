# Run 294 — Live Owner, D1 restore/rollback, and public visual evidence

**Timestamp:** 2026-12-18T13:37:46+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP CRC PASS; MANIFEST 64/64 payload SHA-256 and byte-length checks PASS.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `f4dd425da17290e15822a8aac1d9f18f1018cbde`.
- Existing audit branch at run start: `audit/gate0-v11`; latest evidence commit after screenshot capture: `238af2626b51f3f91ee23eac03c2d7db827590d0`.
- Existing Worker: `biner`; active version v89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, 438272 bytes. Database created `2026-12-08T16:39:40Z`.
- No new infrastructure.

## Owner authentication and live production custody

Live Worker secret-name inventory (names only): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` names are present. Secret values were never read.

Read-only D1 counts: active Admin users = 1; active Owner users = 0; `owner_guard` rows = 0. Owner identity, approver, primary/recovery custodian, bootstrap-key custody, direct credential custody, and reset authority remain BELUM DIKETAHUI.

PR #114's mode-aware preflight fix is merged to main in `f4dd425`, but the production Worker remains v89 and has not received that code. This closes a source preflight mismatch only; it does not create or authorize an Owner identity.

## Actual D1 schema and active ZIP contract comparison

Read-only production counts:

| Item | Rows |
|---|---:|
| Applied migrations | 28, latest `0028_winrate_multiplier_contract.sql` |
| Active Admin users | 1 |
| Active Owner users | 0 |
| `owner_guard` | 0 |
| Legacy `wallets` | 18 |
| `koin_accounts` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_policy_batches` | 0 |
| `koin_policy_audit` | 0 |
| `koin_admin_operations` | 0 |

Live trigger SQL and current main source confirm:
- `koin_policy_config_only_winrate` rejects Global policies that are not `PROBABILITY` or contain a batch size.
- `koin_round_probability_only` rejects any round that is not `PROBABILITY` or has a batch ID/position.
- `src/koin-engine.js` rejects `distributionMode`, `mode`, and `batchSize` request fields, and hard-codes Global `PROBABILITY` (current main lines 338–354).
- Current payout constants are 85–95% and total multiplier 1.85x–1.95x (current main lines 187–190; migration 0028). The active ZIP requires a random factor 0.89–0.95 (89–95%) in 0.01 steps.
- Current source enforces stake bounds 100.00–100,000.00 Koin. The active ZIP's data contract marks the nominal minimum/maximum as BELUM DIKETAHUI; these source limits are not evidenced as approved by the active package.
- Current source accepts the four canonical symbols, but market provider freshness, stale threshold, and full failure-state behavior remain a separate Gate 0 item.

All D1 reads were SELECT-only. Query metadata: `rows_written=0`, `changed_db=false`. No DDL/DML or migration ran.

## Worker v88 source lineage and rollback compatibility

Cloudflare retains v88 as version `e24e7101-f494-4947-844a-e8c5a5b2721d`, created `2026-12-15T03:48:03.657513Z` and deployed `03:48:04.136186Z`. GitHub Actions run #1210 (ID `49457570917`) ran on main SHA `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec`; its `Deploy existing BINER Worker` job succeeded immediately before the v88 upload. The v88 source at that commit writes `payout_factor_bp` during settlement only (`src/koin-engine.js`, lines 171–188). Cloudflare version metadata contains no source commit annotation, so this is a high-confidence temporal/source correlation, not a cryptographic commit binding.

v89 is version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created `2026-12-15T04:30:15.055542Z` and deployed `04:30:16.168586Z`. The post-0028 source shape present at main commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` writes `win_profit_percent` and `total_multiplier_bp`; Cloudflare version metadata likewise has no immutable source commit field.

A new QA-only regression was added:
- PR #115, draft: https://github.com/aryaandrayugabali01-hue/bin/pull/115
- Branch: `qa/gate0-worker-v88-rollback-compat-20261218`
- Head: `80b94be14a136d4311df97be1cb25c9366a39b46`
- File: `tests/gate0-worker-v88-rollback-compat.test.mjs`
- Actions #1739: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50240692592

The test applies the complete migration history to an in-memory SQLite database, creates only synthetic QA rows, proves the v88 settlement write shape is rejected with `KOIN_ROUND_SNAPSHOT_IMMUTABLE` while the round remains RUNNING, then proves the v89 write shape settles and writes one reservation plus one settlement ledger event. Exact-head CI passed 379/379, 0 failed, 0 skipped; full local D1 migrations, source pack, `npm run check`, and `npm test` passed. Production deploy job was SKIPPED. This is a local contract regression, not an actual Worker rollback.

## Existing D1 restore rehearsal path

Current main workflow `.github/workflows/biner-gate0-production-restore.yml` is a safe read-only production export followed by restore/migrations/verification on isolated local D1; ephemeral SQL files are removed at job end. It does not restore or migrate production.

Historical workflow run #4 (ID `49457544219`) failed before export on branch `work/koin-ledger-core-20261214`, commit `27d645a04e5c8e0351607f6a81e7bc63d3577de2`: `CLOUDFLARE_API_TOKEN` was empty and the explicit token-presence check exited 1. No snapshot export or local restore occurred in that run. Current main workflow now supports the three secret-name fallbacks `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, and `CLOUDFLARE_TOKEN`; whether one is actually configured in GitHub Actions remains BELUM DIKETAHUI.

A second deterministic blocker is present: current main migration `0029_seed_global_winrate_50.sql` inserts `global-winrate-default-50-20261215` when an active Admin exists. Production currently has one active Admin. The current restore verifier explicitly rejects that same seed with `UNSPECIFIED_GLOBAL_POLICY_SEED`. Therefore a successful snapshot export followed by current-main local migrations would fail the verifier until the no-seed migration correction is integrated.

Existing draft PR #113 contains the no-seed migration and Admin UI correction, but remains unmerged and is based on an older main SHA. It must be rebased/validated against current main before the restore rehearsal can pass.

## D1 Time Travel observations

- Current bookmark: success.
- Bookmark at `2026-12-11T06:31:56Z` (7-day target): success.
- Bookmark at `2026-12-10T06:31:56Z` (8-day target): success.
- Bookmark at `2026-12-09T06:31:56Z` (9-day target): success.
- `2026-12-08T06:31:56Z` is before the database creation time `2026-12-08T16:39:40Z`; it is not a valid history point. The earlier ~30-day failure is also before database creation and therefore does not establish the account retention plan.

The observed 9-day bookmark is inconsistent with the documented 7-day Workers Free window and consistent with 30-day Workers Paid retention, but the account plan field was not directly queried and the database is only about 9.6 days old. Full 30-day retention is not yet observable.

Cloudflare's official D1 Time Travel documentation (last updated 2026-12-08) states 7-day Free / 30-day Paid retention and warns that restore overwrites the database in place. No restore was invoked.

## Public baseline and visual repeatability

Fresh Browser Rendering GET smoke at 390×844/DPR1:
- `/`: 200
- `/index.html`: 200
- `/privacy`: 200
- `/terms`: 200
- `/admin/login`: 200
- `/owner/login`: 200
- `/api/health`: 200
- `/api/config`: 200

This is an 8-route fresh subset; the last complete route inventory remains Run 289 (19 paths). No auth was attempted.

A same-viewport repeatability comparison was made between the existing v89 mobile capture `home-v89-390x844-20261217-2233wib.jpeg.base64` and the new Run 294 capture:
- Both images: 390×844, DPR1, viewport capture (not full-page), JPEG quality 60.
- New screenshot SHA-256: `074d825cc1e1ab054c007be82e356fb91b55f80be346fea82e6f737cf467375f`; 40722 bytes.
- Global luminance SSIM: `0.9734903253`.
- Mean absolute luminance difference: `2.7941351051`.
- Exact RGB pixel fraction: `0.8927117511`.
- New screenshot artifact: `evidence/public/run294-home-v89-390x844-20261218-1338wib.jpeg.base64`.

This compares two v89 captures, not an approved historical release screenshot. No acceptance threshold is defined in the active ZIP, so visual acceptance remains open; the metric is diagnostic only.

## Production change statement and Gate 0 decision

- Public/auth pages changed: NO.
- Production Worker changed/deployed: NO.
- Production D1 changed: NO.
- Balances, ledger, rounds, settlements, users, sessions, secrets changed: NO.
- Production export, restore, rollback, migration, or provisioning performed: NO.
- D1 write metadata: `rows_written=0`, `changed_db=false`.

**GATE 0: NO-GO.** Critical blockers remain: production Owner custody/configuration, BATCH_QUOTA and payout-range mismatch, unsupported stake-bound assumption, restore verifier blocked by migration 0029 seed and unverified GitHub Actions token availability, v88 rollback incompatibility, and remaining public/market/Member acceptance work.

**Next exact work:** rebase and validate PR #113 against current main; then execute the existing local-only production snapshot restore workflow through GitHub Actions when a supported Actions token is available. Continue Owner custody, market freshness, and approved public baseline verification. Do not deploy or mutate production.


## Run 294 follow-up — Global seed correction merged (2026-12-18T13:41:21+07:00)

- PR #113 was marked ready and squash-merged to main as `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0`.
- The merge removes the unspecified `global-winrate-default-50-20261215` seed, preserves migration slot 0029 as `SELECT 1`, and changes Admin Winrate UI to show `Belum dikonfigurasi` until an authorized Admin explicitly creates Global policy. It also adds local D1 regression coverage with an active synthetic Admin.
- The PR diff touched only the Admin Winrate section of shared `src/ui.js`, migration 0029 and related tests; no public/auth route or component was changed. PR exact-head Actions #1694 passed 377/377 (0 failed/skipped); production deploy was SKIPPED.
- Main push Actions #1744 (`50241883548`) was queued/in progress at this capture. The deploy workflow only runs production deployment on explicit `workflow_dispatch` with Gate 0 GO, backup/restore evidence and rollback acceptance; this merge did not deploy.
- Production D1 remains at migration 0028; migration 0029 was not applied. No production Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- PR #115 rollback regression was updated to use the new no-op migration filename at head `40e8ff1e195132a7317078e3e6db3060bd495fe7`; exact-head Actions #1745 was in progress at capture.
- The 50% seed mismatch is closed in main source, but restore rehearsal remains unverified because the GitHub Actions Cloudflare token secret availability is BELUM DIKETAHUI and the current restore workflow has not been dispatched. BATCH_QUOTA/payout, Owner custody, v88 rollback, market/public/Member acceptance remain critical blockers.


## Run 294 CI follow-up — main validation PASS (2026-12-18T13:43:57+07:00)

- Main merge commit `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0` completed Actions #1744 / run `50241883548`: SUCCESS. `npm run source:pack`, full local D1 migration history, `npm run check`, and `npm test` passed; test summary 381/381, 0 failed, 0 skipped.
- Run #1744 had only the `validate` job. No production deployment job was created or run.
- Production remains Worker v89 / 100% traffic and D1 migration 0028; read-only post-merge SELECT confirms active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0, `rows_written=0`, `changed_db=false`.
- PR #115 head `40e8ff1e195132a7317078e3e6db3060bd495fe7` is still running its exact-head validation after adapting the rollback test to the no-op 0029 migration. Do not merge it until this run finishes successfully.
- Gate 0 remains NO-GO: Owner custody/configuration, BATCH_QUOTA, payout range, rollback safety, restore rehearsal, market freshness and public/Member acceptance remain unresolved.


## Run 294 final follow-up — rollback regression merged and main CI PASS (2026-12-18T13:47:50+07:00)

- PR #115 was squash-merged as main commit `f340abe74cdae8fe4284860327f52dbe3d03f382` at `2026-12-18T06:44:39Z`. The in-memory v88/post-0028 rollback compatibility regression is now permanently in `tests/gate0-worker-v88-rollback-compat.test.mjs`.
- Main Actions #1751 / run `50242431769`: SUCCESS, 382/382 tests, 0 failed, 0 skipped. Source pack and `npm run check && npm test` passed. `Deploy existing BINER Worker` was SKIPPED.
- Current main contains both Gate 0 fixes: PR #113 no-seed Global policy migration/Admin UI correction (`cb9bb6a...`) and PR #115 rollback regression (`f340abe...`). No public/auth source was changed by either PR; PR #113 touched only Admin Winrate UI, migration 0029 and tests; PR #115 added a test file.
- Post-merge production recheck: Worker v89 remains 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 remains at 28 migrations through `0028_winrate_multiplier_contract.sql`, active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0. D1 SELECT metadata: `rows_written=0`, `changed_db=false`.
- The no-seed correction is source-merged but migration 0029 is not applied to production. The restore workflow is still not executed: GitHub Actions token availability is BELUM DIKETAHUI and the connected GitHub tools expose no workflow-dispatch action. No production export/restore/rollback occurred.
- Gate 0 remains NO-GO due Owner custody/configuration, BATCH_QUOTA and payout 85–95 vs 89–95 mismatch, unsupported stake bounds, market symbol/timeframe mismatch and missing source timestamps, restore rehearsal, remaining profile/external-consumer/public/Member acceptance.
