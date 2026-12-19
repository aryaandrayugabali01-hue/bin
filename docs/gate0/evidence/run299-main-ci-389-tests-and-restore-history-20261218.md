# Run 299 final — exact main CI log and restore-workflow history

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Main HEAD: `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- Main push run `50277591559`, validate job `155075338736`: **389 tests passed, 0 failed, 0 skipped**, duration 154,866ms. The job applied 30 migrations to isolated local D1, then ran `npm run check && npm test`. Production Worker deploy job `155077127563` was SKIPPED.
- Relevant passing tests in the exact run:
  - `Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics`.
  - `Owner control login provisions or adopts exactly one guard-bound Owner on isolated local D1`.
  - D1 Owner preflight accepts `changed_db=true / rows_written=0`, rejects nonzero/missing rows_written, and fails closed on API errors.
  - `snapshot restore and current migration history run local-only after production export`.
  - `restored snapshot verifies integrity, foreign keys, migration 0030 and canonical symbols`.
  These are test-contract/unit/integration tests using isolated local D1; they are not evidence that the production snapshot restore workflow itself was executed.
- Existing `.github/workflows/biner-gate0-production-restore.yml` is manual-only and was reviewed. No matching restore workflow run appears in the latest 100 Actions runs. The connected GitHub toolset has no workflow-dispatch write action, so it was not started in this run.
- Existing restore-related branches `ops/d1-snapshot-restore-current-main-20261215` and `ops/d1-snapshot-restore-main-0030-20261215` contain only test files guarding the workflow contract; they do not contain a restore execution result.
- Decision: main validation is PASS at 389/389. Actual production snapshot export + local restore verification remains PARTIAL until the manual workflow runs and emits `BACKUP_RESTORE_VERIFIED: PASS`.
- Production boundary: no Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets changed.
