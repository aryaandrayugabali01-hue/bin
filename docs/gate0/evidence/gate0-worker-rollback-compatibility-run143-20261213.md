# Gate 0 — Worker rollback compatibility precheck (Run 143)

**Task:** `G0-WORKER-ROLLBACK-COMPATIBILITY-144`  
**Timestamp:** 2026-12-13T10:26:56+07:00 (Asia/Jakarta)  
**Mode:** production identity/version metadata GET-only; D1 SELECT-only; no traffic shift or deployment.  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** SHA-256 verified from Library materialization; ZIP integrity PASS; root README and required authority documents reopened.

## Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`.
- Main parent: `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Audit branch before this report: `audit/gate0-v11` at `94bf15c3036a3b95b050529e1546588f61187476`.
- Worker: `biner`; custom domain `biner.my.id` remains bound to this existing Worker (architecture read via Cloudflare Worker diagram).
- D1: `biner-db`; database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB`.
- Account identity and Worker/D1 resources were read from the existing Cloudflare account only.

## Version and deployment comparison

| Field | Current v71 | Previous candidate v70 |
|---|---|---|
| Version ID | `86341029-5724-49d2-8f1d-5a91d4e4109b` | `e351eadc-1f96-475b-b238-1576beef7673` |
| Created | 2026-12-12T23:40:40.570592Z | 2026-12-12T23:27:14.670368Z |
| Deployment ID | `d8e65006-b952-4e01-b5fa-4ec8c6176d65` | `28c72031-a199-4df6-a508-f96a502fe7d3` |
| Traffic in its deployment record | 100% | 100% (historical deployment) |
| Script ETag | `fbf029a05c61b9df5c086966bf1bdd782562b54f542a403634eaced9eae56869` | `9baf1dabb4b688a4ecbb1cd6db7c1d4ae7e234ba4c1fa6063a3e71079388e38d` |
| Runtime | `2026-11-16`, `nodejs_compat`, standard | `2026-11-16`, `nodejs_compat`, standard |
| D1 binding | `DB` → `25ca82bc-ff0a-48ef-8a53-71cfa9832485` | `DB` → `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Secret binding names | `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Same four names |

No secret values were read or recorded. Version metadata does not expose a source Git commit SHA. The v70 upload follows parent commit `431a01a` by about 43 seconds; v71 follows main commit `1098779` by about 37 seconds. This timing is consistent with those source heads but does not prove the exact source-to-version mapping.

## Database compatibility evidence

- D1 metadata reports production database `biner-db`, 19 user-visible tables, and APAC region.
- Live `sqlite_master` inventory: 18 application tables, `d1_migrations`, plus Cloudflare internal `_cf_KV`.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- Main commit `1098779` is a direct child of `431a01a`. Its changed files are source/UI and test files only; no migration or schema file changed between the two commits.
- D1 read-only checks returned 22 migration rows, active roles (1 Admin / 3 Member), six legacy wallet asset groups, and zero rows in `ledger`, `idempotency_requests`, `positions`, `user_notifications`, and `owner_guard`.
- All D1 statements were SELECT-only. Every query reported `rows_written=0` and `changed_db=false`.

## Decision

- **Rollback binding/runtime precheck: PASS.** v70 and v71 use the same D1 UUID, binding name, runtime compatibility date/flags, usage model, and secret binding names.
- **Schema compatibility precheck: PASS WITH LIMITATION.** No migration changed between the two adjacent main commits; exact v70 source commit association is not exposed by Cloudflare metadata.
- **Operational rollback: NOT RUN.** No deployment/traffic mutation was executed. A rollback rehearsal is not proven by matching metadata.
- **Gate 0 overall: NO-GO.** This closes the metadata precheck only; it does not prove operational rollback, production restore, Owner readiness, Koin schema/API/outcome, or complete account isolation.

## Production impact

Public/auth pages: unchanged. Worker version/traffic: unchanged. D1 schema/data: unchanged. Balances, ledger, rounds, settlements, users, sessions, secrets, domain, and zone settings: unchanged. No deployment, rollback, restore, migration, provisioning, or DML was run.
