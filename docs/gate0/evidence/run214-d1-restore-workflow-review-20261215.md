# Run 214 — D1 snapshot restore workflow audit

- Timestamp: 2026-12-15T19:09:14+07:00 (Asia/Jakarta).
- Authoritative package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 files verified.
- Repository main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production version, APAC, 24 application tables, 438,272 bytes.
- Current D1 Time Travel bookmark is available (read-only GET); no restore/rollback action was invoked.

## Workflow/source audit

Merged PR #101 added:
- `.github/workflows/biner-gate0-production-restore.yml`
- `scripts/verify-restored-production-d1.mjs`
- `tests/production-backup-restore-workflow.test.mjs`

The workflow is `workflow_dispatch` only. It exports production D1 with `wrangler d1 export --remote`, restores the SQL into isolated local D1, applies current-main local migrations, exports the local clone, checks SQLite integrity and foreign keys, checks migration 0030/canonical symbols/Global policy, then runs source pack/check/tests. It blanks Cloudflare token environment variables for local restore and removes snapshot files from ephemeral runner storage. The workflow does not issue production DML/DDL.

## Actual execution status

- PR #101's merged commit is present in main.
- Main CI #1292 passed, but it is the standard `Biner CI` workflow, not a `workflow_dispatch` execution of the production snapshot restore workflow.
- Read-only workflow-run lookup for `workflow_dispatch` on current main and the restore PR commit returned no runs.
- `tests/production-backup-restore-workflow.test.mjs` only inspects workflow/verifier source; it does not execute a production export or snapshot restore.
- The connected GitHub tools expose workflow-run reads but no workflow-dispatch action. No manual dispatch was performed. A production export was not started in this run.

## Contract mismatch inside restore verifier/current main

- The verifier and migration 0029 assume an initial Global policy of 50.00% (`global-winrate-default-50-20261215`, `target_winrate_bp=5000`).
- The exact authoritative ZIP contains no explicit 50%/5000-bp default (0 active-package matches); it only states Global range 0–100% and Global as the default scope.
- The active ZIP contains no minimum/maximum stake decision (0 active-package matches). Current main migration 0026/trigger uses 100–100,000 Koin, which is not authorized by the ZIP.
- The active ZIP explicitly contains BATCH_QUOTA in README, product decision and Admin Winrate specification. Current main migration 0030's `koin_round_probability_only` trigger still rejects BATCH_QUOTA.
- The same migration enforces payout profit 85–95% / total multiplier 1.85–1.95, while the ZIP requires 89–95% / 1.89–1.95.
- Therefore the workflow is a valid restore mechanism candidate, but its current verifier/migration assumptions are not yet aligned to the authoritative package. A successful run would not by itself close product-contract acceptance.

## Decision

- D1 backup/restore capability: **PARTIAL** (Time Travel bookmark and export/restore workflow exist).
- Production snapshot restore verification: **NO-GO / NOT RUN**.
- Worker rollback rehearsal: **NOT VERIFIED**.
- No production D1 export, DML/DDL, migration, restore, Worker deployment, traffic change, user/session/balance/ledger/round/settlement change or secret read occurred.
- Gate 0 remains **NO-GO**.


## 1.1 Exact-current-main CI context

- PR #102 current-main-synced exact head passed Actions #1312 (361/361, full local migrations and check; deployment skipped). This CI run does not execute the manual-only production snapshot restore workflow described above.
- No `workflow_dispatch` run exists for the restore workflow on current main; backup/restore capability remains PARTIAL, actual restore verification remains NOT RUN.
