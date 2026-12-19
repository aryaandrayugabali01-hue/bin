# Gate 0 — Worker/D1 rollback baseline

**Task:** G0-ROLLBACK-BASELINE-060  
**Captured:** 2026-12-12T19:31:12+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Production main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Audit branch before this run:** `730ddea7708e8bd145f609fd9f36d2b07aa8db96`

## 1. Worker deployment rollback evidence

Read-only Cloudflare GET inventory:

| Role | Deployment | Version | Traffic | Created |
|---|---|---|---:|---|
| Active | `96b26110-9432-4d9d-915b-2e7193fd9c54` | v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` | 100% | 2026-12-11T08:55:44.383269Z |
| Previous | `37de8b00-b381-4313-b99f-d1671c47bffd` | v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` | 100% | 2026-12-10T18:39:17.040334Z |

Both deployment records and both version records were fetched successfully. The Cloudflare API contract confirms:

- `GET /accounts/{account_id}/workers/scripts/{script_name}/deployments` lists deployments; its first result is the latest deployment serving traffic.
- `POST /accounts/{account_id}/workers/scripts/{script_name}/deployments` creates a new deployment using `strategy: "percentage"` and a `versions` array. Each item has `version_id` and `percentage`; percentages must total 100.
- A rollback candidate request can therefore reference the existing v64 version at 100%. This is a **new deployment referencing an old version**, not deletion of v65.

**Dry-run payload only; not sent:**

```json
{
  "strategy": "percentage",
  "versions": [
    {
      "version_id": "921bb7a3-0e26-43e5-8f6b-85911d1364c7",
      "percentage": 100
    }
  ],
  "annotations": {
    "workers/message": "Gate 0 rollback dry-run only; execution requires approved change control."
  }
}
```

**Unverified:** v64 compatibility with the current production D1 schema and current runtime bindings has not been tested. Availability of a prior version does not by itself prove that activating it is safe.

## 2. Existing deployment workflow and repository scripts

- `.github/workflows/deploy.yml` is the only file in `.github/workflows/` (blob SHA `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`).
- The workflow validates on pull requests. Production deployment runs only after a `push` to `main` or `workflow_dispatch`, after the validation job succeeds.
- No rollback job or rollback workflow is present.
- `scripts/` contains only `pack-source.mjs`; no project-specific backup/restore or Worker rollback helper exists.
- `package.json` defines `deploy`, `db:local`, and `db:remote`, but no rollback or backup script.
- Secret names in the workflow are `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, and `CLOUDFLARE_TOKEN`. Secret values were not read.

## 3. D1 Time Travel read-only evidence

Database: `biner-db`  
UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`  
Metadata GET: 19 tables  
Current bookmark GET: `00000225-00000000-0000513f-b6506cfc90d8c257e76829d450930747`

Timestamp bookmark GETs succeeded for:

| Timestamp (UTC) | Result |
|---|---|
| 2026-12-08 17:00 | Bookmark returned |
| 2026-12-09 00:00 | Bookmark returned |
| 2026-12-10 00:00 | Bookmark returned |
| 2026-12-11 00:00 | Bookmark returned |
| 2026-12-12 00:00 | Bookmark returned |

The request for 2026-12-08 16:40 UTC returned Cloudflare HTTP 500/internal error. It is not treated as proof that a bookmark is unavailable. The database creation timestamp is 2026-12-08T16:39:40.339Z; the earliest successful timestamp checked in this run is 17:00 UTC.

Cloudflare's API contract says the bookmark GET returns the nearest bookmark at or before the requested timestamp. The D1 restore operation is a separate POST endpoint accepting a bookmark or timestamp; its response includes `previous_bookmark`, which is the pre-restore state and can be used to undo a restore.

**Not tested:** production D1 restore, undo restore, retention horizon, or recovery under live traffic. No target bookmark was selected and no restore request was constructed or sent. Retention horizon remains **BELUM DIKETAHUI**.

## 4. Candidate CI and isolated D1 restore evidence

PR #40 remains open, draft, and unmerged. Its current-main validation run #568 (run ID `48964679103`, head `da17d319dc19b5aac3b2475535e663769ab9f2f1`) completed successfully:

- Local D1 migrations applied in an isolated local database.
- Local D1 exported and restored into isolated SQLite: 19 tables, 22 migrations, 0 foreign-key violations.
- `npm run check` passed.
- `npm test`: 415/415 passed, 0 failed.
- Production deploy job was skipped.

This is candidate-branch/local validation only. It is not a production D1 Time Travel restore test and does not make PR #40 production-ready.

## 5. Offline rollback-plan dry-run

Reproducible test: `docs/gate0/evidence/worker-d1-rollback-dry-run.test.mjs`

Command:

```bash
node --test docs/gate0/evidence/worker-d1-rollback-dry-run.test.mjs
```

Result: **5 tests passed, 0 failed**. The checks validate the existing v64 rollback target, Cloudflare deployment payload shape, bookmark evidence, absence of a D1 restore target, and zero network/write operations.

## 6. Gate 0 decision

- Worker rollback candidate: **verified as available**, but compatibility and actual rollback remain untested.
- D1 Time Travel bookmarks: **verified read-only** for the timestamps above; retention and production restore remain unknown.
- Local D1 export/restore: **PASS on candidate PR #40 only**.
- Project-specific production rollback runbook: **documented draft; operational drill not completed**.
- Gate 0 QA/release: **PARTIAL**.
- Overall Gate 0: **NO-GO**.

## 7. Change boundary

No public/auth source, production Worker deployment, production D1 schema/data, balance, ledger, round, settlement, user, session, or secret value was changed or read. No Cloudflare POST/PUT/PATCH/DELETE request was sent. Production database writes: `rows_written=0`; `changed_db=false`.
