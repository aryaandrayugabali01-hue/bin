# D1 Backup/Restore and Worker Rollback Audit — Gate 0

**Task ID:** G0-DB-RECOVERY-034  
**Inspection time:** 2026-12-12T14:43:00+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Worker:** biner; active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%.  
**D1:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 1. Production D1 backup/recovery capability

Read-only Cloudflare API results:

- Database metadata: name `biner-db`; storage/version field `production`; created `2026-12-08T16:39:40.339Z`.
- Time Travel current bookmark: `00000209-00000000-0000513f-12f56fb86db97e7a7e934187f73f1355`.
- This confirms the database is on the D1 production storage subsystem and the Time Travel bookmark endpoint is available.
- The account plan/retention days could not be established: read-only account subscriptions and billing profile requests returned HTTP 403 Authentication error. Therefore actual retention is **BELUM DIKETAHUI** (Cloudflare documentation describes 7 days on Workers Free and 30 days on Workers Paid; plan was not inferred).
- No R2 export/long-term backup workflow or scheduled backup job is present in the repository workflow/configuration reviewed.

Official capability references:
- [D1 Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/)
- [D1 Time Travel bookmark/restore API](https://developers.cloudflare.com/api/d1/time-travel/)

Cloudflare documents Time Travel as always on for supported D1 production databases and describes restore as an in-place overwrite. This run only read the current bookmark. No production restore, export, DDL or DML was performed.

## 2. Existing QA export/restore evidence

Candidate PR #40 CI #553 / run `48947979800` completed:
- Existing 22 migrations applied to isolated local D1.
- Local D1 export restored into isolated SQLite.
- Result: 19 tables, 22 migration records, 0 foreign-key violations.
- `npm run check && npm test`: 412/412 passed.
- Production deploy job skipped.

This verifies the repository's local migration/export/restore procedure in CI. It is not a production D1 Time Travel restore test and does not establish remote backup retention.

## 3. Worker rollback capability and candidate

Read-only Cloudflare deployment/version inventory:

| Item | ID / timestamp | Result |
|---|---|---|
| Active deployment | `96b26110-9432-4d9d-915b-2e7193fd9c54`, 2026-12-11T08:55:44.383269Z | Version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% |
| Previous deployment | `37de8b00-b381-4313-b99f-d1671c47bffd`, 2026-12-10T18:39:17.040334Z | Version `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, 100% |
| Previous version detail | `921bb7a3-0e26-43e5-8f6b-85911d1364c7` | API returned version metadata; version remains available for inspection |

The repository's `package.json` has `deploy` but no rollback script. `.github/workflows/deploy.yml` validates PRs and deploys only on a push/workflow_dispatch to main; no automated rollback job is configured.

Cloudflare documents that `wrangler rollback <VERSION_ID>` creates a new deployment using the selected Worker version at 100% traffic. Worker rollback does **not** roll back D1 or other connected storage. A previous Worker may be incompatible with a later database schema, so the target version's code and schema compatibility must be checked before release.

Official references:
- [Workers Rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
- [Workers Versions and Deployments](https://developers.cloudflare.com/workers/versions-and-deployments/)

No rollback command or deployment change was executed in this run.

## 4. Release/restore boundary

- Production D1 current bookmark was read only; no Time Travel restore was invoked.
- No production D1 export or backup file was created.
- No Worker rollback or deployment change was invoked.
- Candidate CI local export/restore passed; this remains isolated QA evidence.
- Retention plan and historical backup retention remain BELUM DIKETAHUI.
- Previous Worker version availability is confirmed, but compatibility with future Koin schema changes is BELUM DIKETAHUI.
- A coordinated rollback plan must pair a Worker version with the compatible D1 bookmark/schema state; Worker rollback alone does not restore database state.

## 5. Gate 0 result

- Existing D1 Time Travel capability: **VERIFIED AVAILABLE**.
- Current D1 bookmark: **VERIFIED**.
- Local D1 migration/export/restore: **PASS in candidate CI**.
- Production restore verification: **NOT RUN (destructive)**.
- Time Travel retention plan: **BELUM DIKETAHUI**.
- Previous Worker version available: **VERIFIED**.
- Worker rollback procedure: **DOCUMENTED, NOT EXECUTED**.
- Worker-to-schema rollback compatibility: **BELUM DIKETAHUI**.

No production public page, auth page, Worker, D1, balance, ledger, round, settlement, user, session or secret was changed. **Gate 0 remains NO-GO.**
