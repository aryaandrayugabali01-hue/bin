# D1 Time Travel readiness — Run 141

- Checked: 2026-12-13T08:41:32.095+07:00 (Asia/Jakarta); UTC 2026-12-13T01:41:32.095Z.
- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, account existing resource only.
- Cloudflare D1 metadata confirms `version=production` and `num_tables=19`.
- Read-only GET `/accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark`: success; current bookmark available.
- Read-only GET to the same endpoint with timestamp `2026-12-12T23:00:00Z`: success; historical bookmark available.
- Raw bookmark values are intentionally not copied into the repository audit record. Re-fetch a bookmark immediately before any approved recovery window.
- No restore endpoint was called. Cloudflare documents restore as destructive and in-place, overwriting the existing D1 database and cancelling in-flight transactions; therefore production restore is not a safe Gate 0 test.
- Cloudflare D1 Time Travel is always enabled for production-storage databases. Documented retention is 7 days on Workers Free and 30 days on Workers Paid; the account plan/retention tier is **BELUM DIKETAHUI**.
- Official documentation: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/api/d1/time-travel/methods/get-bookmark/ and https://developers.cloudflare.com/api/d1/time-travel/methods/restore/
- No D1 write, migration, export, restore, schema change, or data change occurred. `rows_written=0`; `changed_db=false`.
- Result: Time Travel current/historical bookmark availability **PASS**; restore execution/restore verification **PARTIAL / BELUM DIKETAHUI** until a non-production local/QA rehearsal can be run. No production restore is authorized.
- Next: `G0-LOCAL-D1-RESTORE-REHEARSAL-143` — inspect the existing repository/CI environment for a local D1 restore drill using synthetic data only; do not create a Cloudflare D1 or restore production.
