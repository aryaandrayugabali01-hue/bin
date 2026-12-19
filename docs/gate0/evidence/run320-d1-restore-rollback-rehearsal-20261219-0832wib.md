# Run 320 — D1 restore and Worker rollback rehearsal

- Task: `G0-RUN320-D1-RESTORE-AND-WORKER-ROLLBACK-REHEARSAL-ON-ISOLATED-COPIES`
- Timestamp: 2026-12-19T08:32:23+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this commit: `17617ff946f2fbc58be0f8083bf12875afebe961`.
- Worker: `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Previous v88 version `e24e7101-f494-4947-844a-e8c5a5b2721d` is still listed.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. Read-only Time Travel bookmark GET returned `0000038f-00000000-00005145-311ce6929fa5e4b64bd0628fe2c6523d`.

## 1. Isolated local D1 export/restore — PASS

GitHub Actions run `50418365147`, validate job `155562145375`:
- `npm run db:local` completed successfully.
- `npm run check && npm test` completed successfully.
- TAP: 413 tests, 413 pass, 0 fail, 0 skipped.
- Log explicitly records `ok 58 - D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers`.
- The test `tests/d1-export-restore-local.integration.test.mjs` asserts every Wrangler invocation includes `--local` and excludes `--remote`; it uses two disposable local persistence roots and synthetic Member/Koin rows. This verifies local export/restore mechanics and immutability, not a production snapshot restore.

## 2. Production snapshot restore workflow — NOT RUN / acceptance stale

The existing `.github/workflows/biner-gate0-production-restore.yml` is manual (`workflow_dispatch`). Its intended sequence is:
1. Export existing production D1 read-only with `wrangler d1 export biner-db --remote` into ephemeral runner storage.
2. Import that SQL into local D1, run `npm run db:local`, export the restored local copy, then run `scripts/verify-restored-production-d1.mjs`.
3. Delete both snapshot files in the workflow's `always()` cleanup.

No `workflow_dispatch` run is recorded for current main; the connected GitHub actions available in this execution do not expose a workflow-dispatch action. The D1 bookmark is evidence of a Time Travel point only, not proof of a tested restore.

The verifier is not aligned with the active ZIP: it requires migrations 0031–0033, a 50% Global seed, a 50,000 Koin stake cap, and batch retirement. Those assumptions conflict with the active ZIP's mandatory BATCH_QUOTA and its unspecified initial Global number/stake bounds. Therefore this workflow cannot produce valid v1.1 backup/restore acceptance until its verifier is reconciled. The static test `tests/production-backup-restore-workflow.test.mjs` only checks workflow text; it is not a restore execution.

## 3. Worker rollback compatibility — incompatibility reproduced

GitHub Actions run `50418365147` log explicitly records:
`ok 91 - Gate 0: a pre-0028 Worker settlement cannot be rolled back onto the post-0028 D1 schema`.

The isolated `tests/gate0-worker-v88-rollback-compat.test.mjs` demonstrates:
- v88-era settlement writes legacy `payout_factor_bp` and is rejected by the post-0028 D1 trigger with `KOIN_ROUND_SNAPSHOT_IMMUTABLE`.
- v89-era settlement writes `win_profit_percent` and `total_multiplier_bp` and is accepted by the local fixture.
- The test verifies one reservation and one settlement ledger event in disposable in-memory SQLite; it does not switch production traffic.

Thus v88 is not a safe rollback target against the current post-0028 D1 schema. A rollback-compatible Worker build or an explicit forward-fix strategy is still required. No actual production rollback was attempted.

## 4. Decision

- Local synthetic D1 export/restore: **PASS**.
- Production snapshot export/restore into isolated local D1: **BELUM DIJALANKAN**.
- Time Travel bookmark availability: **PASS (bookmark only; not restore evidence)**.
- v88 rollback compatibility with current D1: **FAIL / unsafe**.
- v89 local settlement compatibility with post-0028 schema: **PASS in isolated test only**.
- `BACKUP_RESTORE_VERIFIED: PASS`: **NOT ISSUED**.
- `WORKER_ROLLBACK_VERIFIED: PASS`: **NOT ISSUED**.

No production D1 writes, DDL/DML, migration, backup restore, Worker deployment, traffic shift, rollback, balance, ledger, round, settlement, user, session, or secret mutation occurred. Public/auth pages unchanged. Gate 0 remains NO-GO.

Next exact task: `G0-RUN321-MARKET-REFERENCE-AND-MEMBER-DISCLOSURE-AUDIT` — verify live provider/symbol mapping/freshness/error behavior and exact pre-confirmation Member disclosure against the active ZIP.
