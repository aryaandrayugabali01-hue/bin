# Run G0-R684A — synthetic migration control verification

**Timestamp:** 2027-01-01T13:25:31+07:00 (Asia/Jakarta)  
**Environment:** local in-memory SQLite; synthetic schema only; no production records.  
**Purpose:** verify the exact control behaviour of migrations 0031, 0032 and 0033. Full migration order including 0030 is separately covered by current-main Biner CI #53066308875, whose isolated D1 migration step passed.

## Synthetic setup

A minimal migration-0028-compatible schema was created for the specific tables/columns touched by these migrations: `users`, `koin_policy_versions`, `koin_policy_audit`, `koin_rounds`, and `koin_policy_batches`. One historical batch row was inserted before applying migration 0033. No production data, fixture balances or live user records were used.

## Results

| Migration / case | Result |
|---|---|
| 0031 with no ACTIVE Admin/Owner | No Global policy seeded (0 rows) |
| 0031 after adding synthetic ACTIVE Owner | Global policy seeded at 5000 bp (50.00%), PROBABILITY |
| 0031 rerun | Idempotent; one policy audit row remains |
| 0032 stake 5,000,000 cents | Accepted (50,000.00 Koin) |
| 0032 stake 5,000,001 cents | Rejected: `KOIN_STAKE_OUT_OF_RANGE` |
| 0033 new batch INSERT | Rejected: `KOIN_POLICY_BATCHES_RETIRED` |
| 0033 historical batch UPDATE | Rejected: `KOIN_POLICY_BATCHES_RETIRED` |
| 0033 new GLOBAL BATCH_QUOTA policy | Rejected: `KOIN_POLICY_DISTRIBUTION_RETIRED` |

## Interpretation

- Migration 0031 depends on an ACTIVE Admin or Owner actor. Current production has neither, so applying the seed before Owner/Admin custody is established would create no Global 50.00% row.
- Migration 0032 enforces the approved 50,000.00 Koin upper bound in the tested SQL engine.
- Migration 0033 prevents new batch rows, updates to historical batch rows and new BATCH_QUOTA policy inserts in the tested SQL engine.
- This is a targeted SQLite compatibility test, not a Cloudflare D1 production test. It does not replace the isolated Wrangler D1 full-history CI, a populated-data migration rehearsal, backup/restore verification or release acceptance.

**Production status:** unchanged. D1 remains migration 0028; all production reads remain SELECT-only, `rows_written=0`, `changed_db=false`.
