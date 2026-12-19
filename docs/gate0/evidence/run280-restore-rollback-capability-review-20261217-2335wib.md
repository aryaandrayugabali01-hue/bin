# Run 280B — backup/restore workflow and Worker rollback capability review

Timestamp: 2026-12-17T23:35:00+07:00 (Asia/Jakarta)

## Production D1 backup/restore workflow

Reviewed main branch files:
- .github/workflows/biner-gate0-production-restore.yml
- scripts/verify-restored-production-d1.mjs
- tests/production-backup-restore-workflow.test.mjs

The workflow is manual workflow_dispatch. It:
1. Exports biner-db from production with Wrangler remote export.
2. Restores the export only into isolated local D1.
3. Applies current main migrations locally.
4. Exports the restored local D1 and verifies SQLite integrity_check and foreign_key_check.
5. Verifies required Koin tables, migration history, canonical symbols, an active Global policy, and then runs source packing, npm run check, and npm test.
6. Removes both SQL snapshot files from ephemeral runner storage.

This is a non-destructive production snapshot procedure by design. It has not been executed in this run. The current GitHub connector exposes workflow-run inspection and rerun operations but no workflow_dispatch action, so the manual workflow could not be started here.

## Active-package compatibility gap in the restore verifier

The verifier requires at least 30 migrations and migration 0030. It also requires an active Global policy. If the migration-created seed exists, it asserts a 50.00% target. The active ZIP defines GLOBAL as the default scope but does not specify a fixed initial target percentage. Therefore the workflow currently verifies the current-main 0030/50% implementation, not full conformance to the active ZIP. Its procedure is useful, but its acceptance assertions need reconciliation before it can serve as the authoritative Gate 0 restore pass.

## Worker rollback inventory

Cloudflare deployment history shows:
- Current deployment f5623454-2c7c-451e-a0c2-fb59e28edff1: version 89 (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), 100%.
- Immediately previous deployment 5e62d3db-d3eb-477b-9684-8654e03190ad: version 88 (e24e7101-f494-4947-844a-e8c5a5b2721d), 100%, created 2026-12-15T03:48:04.136186Z.
- Version 88 metadata is readable and still exists.

This identifies a previous deployment candidate, but no traffic rollback or Worker re-deployment was performed. The exact rollback procedure, acceptance checks after rollback, and recovery rehearsal remain BELUM DIKETAHUI.

## Safety and decision

No production D1 export was started, no Worker deployment/traffic change was made, and no D1 schema/data or user record was changed. Gate 0 remains NO-GO until the local restore workflow is run and its assertions are reconciled with the active ZIP, and Worker rollback is documented and rehearsed safely.
