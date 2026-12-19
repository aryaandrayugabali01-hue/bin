# Run 299 follow-up — production snapshot restore workflow review

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Existing workflow: `.github/workflows/biner-gate0-production-restore.yml`, blob `df7a3c8cf034fc1b1aa85f40b2aa85fa9297c813`.
- Trigger is `workflow_dispatch` only. It exports `biner-db` with `wrangler d1 export --remote` (read-only), records only byte count/SHA-256, restores the snapshot into isolated local D1, applies current main migrations locally, exports the restored local clone, runs SQLite integrity and foreign-key checks, verifies required tables/migration history/canonical symbols, runs `npm run check` and `npm test`, then deletes both SQL files from ephemeral runner storage.
- Verification script: `scripts/verify-restored-production-d1.mjs`, blob `887c0dfcdba87869ed19324fbaec68ab05cff27c` (see current main source). It checks `PRAGMA integrity_check`, `foreign_key_check`, required tables, migrations through 0030, nonempty user records, absence of the unapproved Global 50% seed, canonical symbols, and reports only aggregate counts/state. It does not print user PII.
- The workflow does not restore to production, write to production D1, deploy the Worker, or provision users. It is aligned with the active Gate 0 requirement to verify a production snapshot in isolated local D1.
- The workflow has not been dispatched in this run. The connected GitHub toolset exposes workflow-run reads/logs but no `workflow_dispatch` write action. Repository Actions secret presence for `CLOUDFLARE_API_TOKEN` / `CF_API_TOKEN` / `CLOUDFLARE_TOKEN` is BELUM DIKETAHUI.
- No production or staging D1 export/import/restore was run by this execution. The separate read-only Time Travel bookmark GET succeeded.
- Decision: backup/restore **PARTIAL** until this existing workflow completes successfully and emits `BACKUP_RESTORE_VERIFIED: PASS` and `WORKER_ROLLBACK_VERIFIED: PASS` evidence.


## Historical restore PR validation cross-check

- PR #101 (`ops(gate0): rehearse production snapshot restore on current main`) merged at 2026-12-15T05:51:19Z as `e624766bce76222d4d1767804b36ce71cd123d77`. Its body explicitly says the manual workflow is dispatched only after merge.
- Post-merge Actions run `49474365660` / run #1292 was a **Biner CI** push run with only `validate` SUCCESS and Worker deploy SKIPPED. It did not run the separate `BINER Gate 0 Production Snapshot Restore` workflow. The exact PR #101 CI run `49474143625` was also a pull_request validation, not a restore workflow run.
- Therefore PR #101 proves the workflow/test contract merged, not that a production snapshot export and isolated restore actually executed. Backup/restore remains PARTIAL.
