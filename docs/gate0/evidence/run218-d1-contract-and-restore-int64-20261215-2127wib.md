# BINER Gate 0 — Run 218 evidence
**Task:** G0-R218-D1-CONTRACT-RESTORE-VERIFIER-INT64  
**Timestamp:** 2026-12-15T21:27:39+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Manifest:** 64/64 entries verified (byte length + SHA-256); archive SHA verified.

## Repository and deployed identity
- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`; prior observed HEAD `261549d61ec3c925c418519e7d58d20a63f03076`.
- Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production metadata and SQL SELECT-only; no production mutations.

## Production D1 recheck
- Catalog: 24 application tables plus Cloudflare `_cf_KV`.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- Counts: users 4; legacy wallets 18; Owner users 0; `owner_guard` 0; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy audit 0; policy batches 0; rounds 0; idempotency requests 0.
- `koin_policy_control` contains one row; its configuration fields were not read in this run.
- Every D1 query returned `rows_written=0`, `changed_db=false`; no DDL/DML/migration was executed.

## Confirmed product-contract conflicts in active main and production schema
- Main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: lines 136–139 hard-code `distributionMode: 'PROBABILITY'` and `batchSize: null`; lines 173–190 use 85–95% profit and 1.85x–1.95x total return; round insert at lines 248–270 writes `PROBABILITY`; Admin policy construction at lines 353–354 selects `PROBABILITY` only.
- Migration `migrations/0028_winrate_multiplier_contract.sql` blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1`: `koin_policy_config_only_winrate` rejects non-PROBABILITY Global mode and non-null Per User mode; `koin_round_probability_only` rejects non-PROBABILITY and any batch identifiers; payout snapshot enforces total multiplier 18,500–19,500 bp.
- Live trigger `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), a range not defined in the active ZIP.
- ZIP requires BATCH_QUOTA support and profit factor 0.89–0.95, equivalent to total multiplier 1.89x–1.95x. The deployed schema/source therefore remain incompatible. Gate 0 stays NO-GO.

## PR #102 restore-verifier correction
- PR #102 remains OPEN/unmerged, based on current main. New exact head: `0f433f7afe82caa492ea66adf7fdaa1b13849307`.
- Commit `b515bf9d1ab9536400a85a442ff726971bc4d989`: `scripts/verify-restored-production-d1.mjs` now calls `setReadBigInts(true)` for table-row reads before hashing, preserving SQLite signed 64-bit integer values.
- Commit `0f433f7afe82caa492ea66adf7fdaa1b13849307`: added `tests/production-backup-restore-int64.test.mjs`, covering identical int64 values and a one-unit difference above `Number.MAX_SAFE_INTEGER`.
- Local isolated harness on Node v22.16.0: **2/2 tests passed**. Direct runtime reproduction confirmed default Node SQLite reads throw `RangeError` for unsafe 64-bit integers; BigInt reads preserve exact values.
- Actions #1315 / run `49563720105` was still IN_PROGRESS at capture. Source pack, dependency install and full local migration-history steps passed; test validation was still running. No exact-head CI pass is claimed yet.
- PR review submissions: 0; inline review threads: 0; requested reviewers: none. The existing Codex review attempt failed due review usage limits; it is not an independent human review.

## Restore / recovery boundary
- Existing restore workflow is `workflow_dispatch` only. Available GitHub access did not provide a manual workflow-dispatch operation in this run.
- Cloudflare documents that an active D1 export blocks database queries; no production export was started. No local restore drill or Worker rollback was claimed.
- Cloudflare D1 export API documentation states D1 Write permission is required for the export endpoint. Treat the workflow token scope as a release/security item for least-privilege review.
- Public baseline and Worker rollback evidence remain incomplete.

## Change declaration
- Public pages: unchanged.
- Main: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions, secrets: unchanged.
- `rows_written=0`; `changed_db=false`.
- Changes this run are limited to PR #102 verifier/test commits and audit-branch evidence/report updates.

## Next exact work
1. Close Actions #1315 on exact PR head `0f433f7afe82caa492ea66adf7fdaa1b13849307`; fix any failure and rerun exact-head CI.
2. Obtain an independent human security review for PR #102.
3. Continue public-route baseline and rollback evidence; plan the local-only restore workflow around the documented D1 export query-blocking behavior.
4. Keep Gate 0 NO-GO until all critical matrix rows have evidence and the active ZIP's BATCH_QUOTA/payout contract is reconciled.


### Run 218 follow-up — exact-head restore verifier CI and export guard

- PR #102 head `0f433f7afe82caa492ea66adf7fdaa1b13849307` completed Actions #1315 / run `49563720105` SUCCESS: source pack PASS; dependency install PASS; full 30-migration history applied to isolated local D1 (0001–0030) PASS; `npm run check` PASS; `npm test` **363/363 PASS**, 0 failures/skips; production Worker deployment job SKIPPED.
- The two new int64 restore-verifier tests were included in the 363-test run. The separate local harness also passed 2/2 on Node v22.16.0.
- Follow-up safety improvement on PR #102: commit `90d7f0976e5760847898e1fe12ae3d56ba40e755` adds required boolean `confirm_production_export` (default false), a preflight job that blocks export unless true, and the documented `--skip-confirmation` flag after manual confirmation. Commit `897782de192faac3877f8615cf80b8e9602e7b3c` adds a regression test for this guard.
- Current PR head is now `897782de192faac3877f8615cf80b8e9602e7b3c`; exact-head CI for this latest workflow/test change had not appeared in Actions at the time of this note. No pass is claimed for the new head.
- PR remains OPEN/unmerged with 0 review submissions, 0 inline threads, and no requested reviewer. No independent human review has occurred.
- The production snapshot workflow was not dispatched; no export, production D1 lock, restore, migration, Worker deploy or rollback was run.


### Run 218 follow-up 2 — policy-control pause state and latest workflow CI (2026-12-15T21:36:40+07:00)

- Read-only `koin_policy_control` schema inspection confirms columns `singleton_id`, `is_paused`, `reason`, `updated_by`, `updated_at`. The sole row has `singleton_id=1`, `is_paused=0`, empty reason; `updated_at=2026-12-15T02:12:53.627Z`. The `updated_by` field was not read. Policy versions and rounds remain zero, so this row alone is not evidence of an active winrate policy.
- Actions #1315 / run `49563720105` on PR head `0f433f7afe82caa492ea66adf7fdaa1b13849307` is confirmed SUCCESS: 30 local migrations, `npm run check`, `npm test` 363/363; production deployment SKIPPED.
- PR #102 now has a follow-up workflow safety guard: `confirm_production_export` must be true, preflight fails otherwise, and the confirmed export uses Wrangler `--skip-confirmation`. Commits: `90d7f0976e5760847898e1fe12ae3d56ba40e755`, `897782de192faac3877f8615cf80b8e9602e7b3c`.
- Current exact head `897782de192faac3877f8615cf80b8e9602e7b3c`; Actions #1316 / run `49564903747` was still IN_PROGRESS at capture, with source pack/install/local migrations complete and validation tests running. No pass claimed for this latest head yet.
- PR #102 still has 0 review submissions and 0 inline review threads; independent human review remains open. No export/restore/rollback was run.
- D1 reads remained SELECT/metadata only: `rows_written=0`, `changed_db=false`.


### Run 218 follow-up 7 — exact-head CI #1316 closeout (2026-12-15T21:45:00+07:00)

- PR #102 exact head `897782de192faac3877f8615cf80b8e9602e7b3c` passed Actions #1316 / run `49564903747`: source pack PASS; dependency install PASS; full 30-migration history applied to isolated local D1 (0001–0030) PASS; `npm run check` PASS; `npm test` **364/364 PASS**, 0 failures/skips. The new export-confirmation test passed as subtest 205. Production Worker deployment job was SKIPPED.
- PR remains OPEN/unmerged; review submissions 0, inline review threads 0, no reviewer requested. This is CI evidence, not an independent human security review.
- No production export, D1 write, migration, Worker deploy or rollback was run.
