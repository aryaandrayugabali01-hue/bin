# Run 92 — G0-DB-BACKUP-RESTORE-092

- **Timestamp:** 2026-12-13T00:34:55.535+07:00 (Asia/Jakarta) / 2026-12-12T17:34:55.535Z (UTC)
- **Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source `BINER_Rencana_Pengerjaan_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- **Package verification:** ZIP integrity PASS; 64/64 manifest payload hashes/byte lengths PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- **Repository:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` parent `9485d91ed58ed3c3feade181565ea123e91e4077`.
- **Production D1 metadata:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, `version=production`, created `2026-12-08T16:39:40.339Z`, 19 tables, 319488 bytes, region APAC, read replication disabled.

## Cloudflare-supported recovery

- Cloudflare D1 Time Travel documentation (updated 2026-12-08) states Time Travel is always on for `version=production` databases and automatically creates bookmarks; restore is available to any minute within the last 7 days on Workers Free or 30 days on Workers Paid. The account plan/retention tier is **BELUM DIKETAHUI**.
- Production D1 reports `version=production`, so it is on the Time Travel-capable storage subsystem. Database age at this run is about 4 days, within the documented minimum 7-day retention window.
- Time Travel replaces legacy snapshot-based backups for alpha databases. Legacy snapshot backups were planned for removal 2025-07-01; they are not the recovery mechanism for this production-version database.
- Restoring a Time Travel bookmark overwrites the database in place and cancels in-flight queries. No production restore was attempted.
- The exact current bookmark and nearest historical bookmark were not queried. Wrangler `d1 time-travel info biner-db` is the documented read-only command, but this execution environment did not expose a safe Wrangler CLI session authenticated to the production account. Current bookmark/restore-point verification remains **BELUM DIKETAHUI**.
- `wrangler.jsonc` has no R2 binding, no scheduled snapshot backup job, and no separate long-term export workflow. Time Travel is automatic; an independent archive beyond the plan retention window is not evidenced.

## Existing QA export/restore evidence

- PR #40 CI #585 / run `49001430921` validation job SUCCESS.
- Workflow step `Apply existing migrations to isolated local D1`: SUCCESS.
- Workflow step `Export local D1 and restore into isolated SQLite`: SUCCESS.
- `npm run check`: PASS; `npm test`: 419/419 PASS; production deploy job SKIPPED.
- This verifies a local export/restore pipeline for the existing schema. It is not a production Time Travel restore and does not prove the current production bookmark.

## Decision

- Production D1 has a supported automatic Time Travel recovery mechanism by `version=production`; documented retention is 7/30 days depending on plan.
- Local export/restore QA is verified. Exact current production bookmark, account retention tier, restore runbook approval, and independent archive beyond Time Travel are not verified.
- **Backup/restore: PARTIAL / NO-GO** until the current bookmark and a non-destructive recovery runbook are documented. No restore will be executed against production during Gate 0.

## Change boundary

Only the Cloudflare D1 metadata GET and CI log reads were performed. No production D1 SQL, restore, backup creation, schema/data write, Worker deployment, user/session/balance/ledger/round/settlement change occurred.


## Run 93 Time Travel bookmark verification — 2026-12-13T00:40:06.207+07:00 (Asia/Jakarta)

- Read-only Cloudflare D1 API GET `/accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` returned current bookmark `00000241-00000000-0000513f-5f42fd3bba100be2867671ff129f9be1`.
- Historical bookmark GET for `2026-12-09T00:00:00.000Z` returned `00000023-0000000a-0000513c-b6ed8618266b1cc65f37a61884b050c2`; GET for `2026-12-12T16:00:00.000Z` returned `00000232-00000002-0000513f-0fe4664a9eeaa6b4d41580cbee9eda38`.
- These prove a current restore point and a historical point approximately 3.7 days earlier are retrievable. The account retention tier remains BELUM DIKETAHUI; the documented minimum 7-day window covers the retrieved historical point.
- Query at `2026-12-08T16:40:00.000Z` returned Cloudflare internal error; earliest post-creation point not confirmed. No restore operation was executed.
- The current bookmark is a recovery reference, not a secret; no D1 data was changed by these GET calls.
