# Gate 0 — Local D1 restore rehearsal evidence (Run 142)

- Timestamp: 2026-12-13T09:29:29+07:00 (Asia/Jakarta).
- Task ID: `G0-LOCAL-D1-RESTORE-REHEARSAL-143`.
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Archive: 7,873,015 bytes; 65 ZIP entries; `ZipFile.testzip()` PASS. Root authority is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` (548 lines); 64 manifest entries are the active package files. `99_ARSIP_NON_AKTIF/` remains historical only.

## Current production identity (read-only)

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`.
- Audit branch before this run: `audit/gate0-v11` at `cb57e7003566736ba9b6add504c9de0d0287cf39`.
- Worker: `biner`; latest deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100% traffic.
- Domain: `https://biner.my.id` (custom domain mapping was last verified in Run 141; no domain setting was changed in this run).
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Cloudflare reports `version=production`, 19 tables in metadata, 319,488 bytes.
- Fresh SELECT-only D1 Studio inventory: 18 application tables plus `d1_migrations` and internal `_cf_KV`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`; no table name matches Koin, round, or Winrate. Every query reports `rowsWritten=0`; database state unchanged.
- Current Time Travel bookmark GET succeeded. The raw bookmark is intentionally not copied into the audit repository.

## Existing GitHub Actions restore path

### Current main workflow

- File: `.github/workflows/deploy.yml`.
- Blob SHA: `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`.
- Current main workflow runs source packaging, dependency installation, `npm run check && npm test`. It does **not** run local D1 migrations or export/restore rehearsal.
- Main `package.json` exposes `db:local` as `wrangler d1 migrations apply biner-db --local`; `db:remote` is separate and explicitly uses `--remote`.
- `wrangler.jsonc` maps `DB` to the existing `biner-db` UUID and migrations directory `migrations/`.

### Candidate-only restore workflow

- PR #40: draft/open/unmerged, head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, mergeable=false at inspection.
- Candidate workflow blob SHA: `61b723f58074d871ff9315348fa06da1a9e59fed`.
- Candidate workflow adds two validation steps: apply migrations to isolated local D1 using `npm run db:local`, then export that local D1 and restore the SQL into an in-memory SQLite database.
- GitHub Actions run #597, run ID `49023168432`, validate job ID `150789380190`: SUCCESS. GitHub checked out PR merge ref `393c037156a9ed21354271acbc3ec235f41fc4ec` (PR #40 merged for test against base `1f05f2d08072441ac14f5890cfcab4c39efcd66b`).
- Job log explicitly reports Wrangler `Resource location: local` and the local state path `.wrangler/state/v3/d1`; it states that remote execution requires adding `--remote`.
- Local restore result from the CI log: **19 tables, 22 migration rows, 0 foreign-key violations**. The test verifies required tables `users`, `wallets`, `ledger`, `positions`, `sessions`, `system_control`, `owner_guard`, and `d1_migrations`.
- Same validation job completes `npm run check && npm test`: **420/420 passed, 0 failed, 0 skipped**.
- Deploy job `Deploy existing BINER Worker`: **SKIPPED** for this pull-request run.

## Interpretation and limits

- **PASS:** an isolated local D1 migration → SQL export → in-memory SQLite restore rehearsal exists and passed on the PR #40 candidate workflow.
- This is a synthetic local schema rehearsal created from the branch's migrations. It is **not** a restore of a production D1 export or Cloudflare Time Travel snapshot, and it does not prove production data recovery, retention, RTO/RPO, or Worker rollback compatibility.
- The restore workflow exists only in the unmerged PR #40 candidate; current `main` CI does not include it. PR #40 is draft/unmerged and mergeable=false. Therefore the candidate evidence cannot be treated as a main/release acceptance gate.
- Production Time Travel restore was not invoked. No production D1 export/import, restore, DDL, DML, migration, Worker deploy/rollback, traffic shift, provisioning, balance/ledger/round/settlement/user/session change, or secret read occurred.

## Result

- Local synthetic D1 restore rehearsal: **PASS at candidate CI level**.
- Main-branch restore CI coverage: **NOT PRESENT**.
- Production D1 restore / Time Travel recovery rehearsal: **NOT RUN**.
- Worker rollback rehearsal and compatibility: **BELUM DIKETAHUI**.
- Overall Gate 0: **NO-GO**; this evidence closes only the local QA restore subtask.

## Next exact task

`G0-WORKER-ROLLBACK-COMPATIBILITY-144` — compare current and previous deployed Worker version metadata and D1 binding compatibility using read-only Cloudflare GETs; document the rollback candidate without creating a deployment or changing traffic.
