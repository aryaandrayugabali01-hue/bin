# Gate 0 Evidence — D1 Backup and Worker Rollback Readiness

**Task:** `G0-DB-BACKUP-RESTORE-ROLLBACK-102`  
**Captured:** 2026-12-13 03:45 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.

## 1. D1 production recovery capability (read-only)

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare D1 Time Travel bookmark API returned a current bookmark:
  `00000251-00000000-0000513f-948cb2c8af3e34346f0c9ab78a8f20f0`.
- This proves a bookmark is available at capture; it does not prove a successful restore or the account's full retention window.
- No production restore, DDL, DML, migration or backup overwrite was performed.

## 2. Worker deployment rollback inventory (read-only)

- Worker: `biner`.
- Current deployment: `96b26110-9432-4d9d-915b-2e7193fd9c54`, created 2026-12-11T08:55:44.383269Z, source Wrangler, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` (version 65, 100%).
- Previous deployment: `37de8b00-b381-4313-b99f-d1671c47bffd`, created 2026-12-10T18:39:17.040334Z, version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` (version 64, 100%).
- Older available deployment: `e40de573-1cc8-4da0-931d-8e71c96ea512`, version `b8707b65-e8ee-405e-8ebd-bbd156706029` (version 63).
- The prior version remains visible as a candidate rollback target; no rollback action was executed and no isolated Worker rollback drill is evidenced.

## 3. QA restore evidence

- PR #40 exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 / run `49023168432`: SUCCESS.
- `npm run check`: PASS; `npm test`: 420/420 PASS, 0 failures/skips.
- Isolated local D1 migrations, export and restore to in-memory SQLite: PASS; 19 tables, 22 applied migrations, 0 foreign-key violations.
- Production deploy job: SKIPPED.
- This verifies the repository's local D1 migration/export/restore workflow, not a production Time Travel restore.

## 4. Gate 0 result

- D1 bookmark availability: PASS (read-only capability check).
- Local D1 export/restore: PASS (CI #597).
- Production D1 restore drill: NOT TESTED.
- Worker previous version availability: PASS (read-only inventory).
- Isolated Worker rollback drill: NOT TESTED.
- Retention window and operational restore authorization/runbook: BELUM DIKETAHUI.
- Gate 0 recovery/release acceptance remains PARTIAL / NO-GO.
- Public pages, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, roles, sessions and secrets: unchanged.
