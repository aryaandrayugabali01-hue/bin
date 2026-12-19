# Run 299 follow-up — D1 Time Travel and existing staging inventory

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, bound to Worker binding `DB`.
- Read-only Cloudflare D1 Time Travel bookmark GET succeeded:
  `0000038b-00000000-00005145-68fcff3610a365dba7d85306005f6125`.
- Cloudflare API spec exposes:
  - POST `/accounts/{account_id}/d1/database/{database_id}/export` (SQL export; supports `no_data`, table filtering, and polling).
  - POST `/accounts/{account_id}/d1/database/{database_id}/import` (init/ingest/poll).
  - GET `/accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark`.
  - POST `/accounts/{account_id}/d1/database/{database_id}/time_travel/restore` (restore by bookmark or timestamp).
- Existing account D1 inventory includes two BINER-named staging DBs: `biner-gate0-final-staging-20261215` UUID `8b43b6b2-9530-4d72-a896-43de49484372` and `biner-gate0-staging-20261215` UUID `81c9ddb6-9d8f-48bf-85e8-d7a6cb57e26c`. Both report zero tables and are not bound by current `wrangler.jsonc`; neither was used.
- The list endpoint's `num_tables` field reports zero for every listed D1 database, including `biner-db`; the direct D1 Studio `sqlite_master` SELECT is the reliable current schema evidence and returned 24 application tables.
- Restore, export and import operations were not invoked. No production or staging D1 write, migration, import, export job, or restore was performed.
- Decision: D1 backup/recovery capability is **PARTIAL**: a current Time Travel bookmark and documented export/import/restore endpoints are available, but no non-production restore rehearsal or export integrity verification has been completed. Production restore remains untested.
- Production boundary: no Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed.
