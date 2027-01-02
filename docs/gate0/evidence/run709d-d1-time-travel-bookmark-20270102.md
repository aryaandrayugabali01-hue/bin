# G0-R709D — production D1 Time Travel bookmark availability

**Timestamp:** 2027-01-02T10:31+07:00 (Asia/Jakarta)  
**Database:** `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`  
**Mode:** Cloudflare API GET only.

## Read-only results
- Current bookmark request returned: `000003e8-00000000-00005154-f5c896c85fae677ca08c8924acd089d1`.
- Bookmark request for `2026-12-26T03:30:00Z` returned: `000003b1-00000002-0000514d-5b970d7167b00e7ebbf5ff796c6402ab`.

## Decision
Cloudflare D1 Time Travel bookmark retrieval is available for the production database at the current point and a seven-day-prior timestamp. This confirms bookmark lookup capability only. No restore POST was sent; no production data was modified. A production restore test is not required and must not be performed on the live database. Existing synthetic local restore CI does not prove production backup recovery end-to-end. Gate 0 restore/rollback acceptance remains NO-GO pending a documented non-destructive verification path and tested Worker rollback.
