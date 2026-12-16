# Gate 0 Evidence — production backup and rollback capability

**Task:** `G0-RELEASE-BACKUP-ROLLBACK-112`  
**Captured:** 2026-12-13T04:02:40+07:00 (Asia/Jakarta)

## D1 point-in-time recovery

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare GET `/accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` returned success and a current bookmark. The bookmark token is intentionally not copied into repository evidence.
- Cloudflare OpenAPI describes this GET as retrieving the current bookmark or the nearest bookmark at/before a supplied timestamp. The corresponding POST `time_travel/restore` restores to a bookmark or timestamp and returns the previous bookmark for undo.
- No restore/export/import was invoked. Production restore is destructive and was not tested. Retention window, backup retention policy and restore RTO/RPO remain BELUM DIKETAHUI.

## Worker rollback availability

- Active deployment: `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` (v65, 100% traffic).
- Previous deployment: `37de8b00-b381-4313-b99f-d1671c47bffd`, version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` (v64, 100% in that historical deployment).
- Cloudflare GET for both version IDs succeeded; v64 remains retrievable as a candidate rollback version.
- No traffic split, deployment, rollback or Worker setting change was performed.

## Decision

D1 point-in-time bookmark and a prior Worker version are present. This proves recovery primitives exist, not that a full production restore/rollback has been rehearsed. Local/QA restore CI remains the only executed restore evidence. Production remains unchanged.
