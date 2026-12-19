# Run 235 — GLOBAL pause race: SQLite D1 integration regression

**Timestamp:** 2026-12-16T10:28:00+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** ZIP SHA matches; `unzip -t` PASS; MANIFEST.json entries 64/64 verified by byte count and SHA-256.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch at run start `7896ca8e097566c5eda74d848161a102ba2cbca4`.  
**Mode:** production read-only plus isolated non-production candidate CI.

## Active-package requirements verified

The root README and `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` require:
- GLOBAL pause to block every new round, including users with a PER_USER override.
- Both PROBABILITY and BATCH_QUOTA distribution modes, with Global and each Per User batch isolated.
- Winning profit factor 0.89–0.95 inclusive, in 0.01 increments; total return includes stake.
- Server-side immutable policy snapshot and only MENANG/KALAH terminal outcomes.

## Current production evidence — SELECT only

Cloudflare control-plane confirms Worker `biner` version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.

Read-only D1 inspection of `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`):
- Applied migration head: `0028_winrate_multiplier_contract.sql`; 28 migrations applied.
- Users: 1 ACTIVE admin and 3 ACTIVE users; Owner count 0; `owner_guard` count 0.
- `koin_accounts`, `koin_ledger`, `koin_admin_operations`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, and `koin_rounds`: all 0 rows.
- `koin_policy_control`: one row, unpaused.
- Legacy `wallets`: 18 rows.
- Live `sqlite_master` confirms the active round trigger rejects BATCH_QUOTA and enforces 85–95% / 1.85x–1.95x; production symbol CHECK remains legacy .vxc-only.
- Every production SQL statement was SELECT-only; `rows_written=0`; `changed_db=false`.

## Code-level race reproduction and candidate fix

On current main, `src/koin-engine.js` resolves GLOBAL pause before reading the account and later performs an unconditional `INSERT INTO koin_rounds ... VALUES`. The live reservation trigger does not check `koin_policy_control`. A GLOBAL pause committed after `resolvePolicy()` but before the insert can therefore be bypassed by a request that already resolved a PER_USER override.

Existing candidate PR #103 changes round admission to a single conditional `INSERT ... SELECT` requiring the singleton pause-control row to exist and have `is_paused=0`. If the conditional insert creates no row, the handler re-reads control and returns `KOIN_POLICY_PAUSED`; missing control fails closed.

This run extended the candidate's existing D1 integration suite:
- Candidate branch: `fix/koin-global-pause-atomicity`.
- Commit: `15400886ce14569811c31be8c398e7023e9f21c5`.
- File: `tests/koin-engine-d1.integration.test.mjs`.
- The test activates a PER_USER override, resumes Global, injects a GLOBAL pause immediately before the real SQLite statement, and calls the actual `handleKoinRequest()` path.
- Acceptance assertions: HTTP 503 / `KOIN_POLICY_PAUSED`; no round inserted; available/reserved Koin unchanged; no additional ledger event.
- The test uses Node's SQLite engine with the repository's migration SQL in an isolated in-memory database. It is not a production D1 transaction.

## Exact-head CI

- GitHub Actions **Biner CI #1348**, run ID `49710076567`.
- Exact tested head: `15400886ce14569811c31be8c398e7023e9f21c5`.
- `npm run source:pack`: PASS.
- Full migration history applied to ephemeral Wrangler local D1: PASS.
- `npm run check`: PASS.
- `npm test`: **348 passed, 0 failed, 0 skipped, 0 TODO**.
- The Koin SQLite D1 integration subtest passed.
- Production deploy job: SKIPPED.
- Run: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49710076567

PR #103 remains OPEN/DRAFT and unmerged. The safety fix is not deployed and does not resolve BATCH_QUOTA, payout-range, symbol migration, Owner bootstrap, public baseline, or rollback blockers.

## Production boundary

Public/auth pages: unchanged. Main source: unchanged. Production Worker: unchanged. Production D1 schema/data: unchanged. Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged. No migration, provisioning, export, restore, or deployment was performed.

**Gate 0 decision: NO-GO.** This run closes the race-regression candidate test gap only.


## Cloudflare control-plane and Owner candidate addendum (2026-12-16T10:33:00+07:00)

- Cloudflare API GET settings confirms Worker `biner` v89, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, and D1 binding `DB` → `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap names are absent; values were not read. Version metadata has no source commit annotation.
- Audit branch exact-head Actions #1350 / run `49710356612` passed 347/347; deploy skipped.
- PR #102 received a new local-Wrangler-D1 concurrency regression for four simultaneous Member bootstrap attempts. First commit `73d550d3db964b8d3eadf37041900a983f8b6946` failed parsing; corrected commit `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d` is being validated by Actions #1352. Review API/threads remain empty.
- Production Worker, D1, secret values, users, sessions and balances remain unchanged.


## Owner bootstrap concurrency validation addendum (2026-12-16T10:35:00+07:00)

- PR #102 exact corrected head `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d`.
- New test in `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` sends four concurrent synthetic Member bootstrap requests against an isolated Wrangler Worker/local D1. It asserts exactly one Owner, one owner_guard, one bootstrap audit, one Owner session, and three preserved/authenticated losing Member sessions.
- Actions #1352 / run `49710822017`: SUCCESS; full local migration history PASS; `npm run check` PASS; `npm test` 366 PASS, 0 FAIL, 0 skipped, 3 TODO. New concurrent bootstrap test PASS. Production deploy SKIPPED.
- Initial test commit `73d550d3db964b8d3eadf37041900a983f8b6946` failed with a JavaScript syntax error; corrected commit `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d` is the exact passing head.
- PR #102 remains open/unmerged with no independent reviews. Production settings have no Owner credential or bootstrap key binding names. Candidate code permits bootstrap if both Owner credential secrets are absent, but Owner control login is unavailable until credentials are configured. The active ZIP does not specify the credential precondition; record as BELUM DIKETAHUI and block Owner activation until resolved.
- Production Worker, D1, secrets, sessions, accounts, balances, ledger, rounds and settlements remain unchanged.


## D1 backup/restore capability addendum (2026-12-16T10:35:00+07:00)

- Cloudflare read-only GET confirms `biner-db` is the existing production database, 24 tables, 438,272 bytes, version `production`.
- GET `/time_travel/bookmark` returned a non-empty bookmark. Cloudflare API exposes `POST /time_travel/restore`.
- No production export, backup, restore, bookmark token disclosure or database write was performed. The isolated local snapshot-restore regression passed in Actions #1350; a Cloudflare D1 QA restore rehearsal remains outstanding.


## Final exact audit branch CI (2026-12-16T10:40:00+07:00)

- Audit branch final head `80803151bf0cc4a513338dc01ee1259e79a44c19`; main comparison 45 ahead / 0 behind.
- Actions #1355 / run `49711504049`: SUCCESS; source pack PASS; full local D1 migration history PASS; `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 skipped, 0 TODO; production deploy SKIPPED.
- Candidate PR #103: 348/348 PASS, no deploy. Candidate PR #102: 366 pass, 0 fail, 3 TODO, no deploy; independent review absent.
- Audit branch changes are documentation/evidence only. No production or main changes.


### Run 235 addendum — public Home screenshot

- Captured and persisted a fresh Browser Rendering screenshot for `https://biner.my.id/` at 390×844 CSS px, DPR 1, mobile/touch, Chrome 159, `networkidle2`, visible `.nx-public-landing`.
- Artifact: `docs/gate0/evidence/public/run235-home-390x844-20261216-1042wib.jpg.base64`; decoded bytes 41,058; SHA-256 `0336e82fecd60ea7d3bb1c52ee91ee6cf62ec5b03e408c13251b260e78078214`; adjacent JSON metadata.
- Reference Run 229 viewport SHA: `cfb59316b58f9fa59bb117a1633f83a1cff423747431990b820763c9cb6fa416`. Hash differs; pixel diff not run. Public baseline remains PARTIAL.
- No public route/page was modified; screenshot is evidence only.
