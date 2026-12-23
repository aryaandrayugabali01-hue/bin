# BINER QA Environment

Updated: 2026-12-24

## Active QA runtime

- Worker name: `biner-qa`
- QA hostname: `https://biner-qa.premiumdigital-id.workers.dev`
- Runtime: Cloudflare Workers
- Database: Cloudflare D1 `biner-qa-db`
- D1 UUID: `9e9c1359-db5b-4837-a53e-bc63ef38a07a`
- D1 region: APAC
- Worker config: `wrangler.qa.jsonc`
- Binding: `DB` points only to the QA D1 UUID above
- Payment mode: `DIPAY_MODE=sandbox`
- Cron: every minute
- Production Worker: `biner` (separate configuration and resource)
- Production D1: `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`

The QA Worker uses the same D1 runtime semantics as production. No PostgreSQL adapter or alternate database runtime is required for this direct QA route.

## QA database preparation

All 38 migration files present in the repository were applied to `biner-qa-db`, through:

- `0038_koin_market_master_v3_symbols.sql`
- `0039_admin_user_assignments.sql`
- `0040_retire_batch_quota_write_paths.sql`
- `0041_koin_topup_qris.sql`

The database contains the expected tables including `users`, `owner_guard`, `system_control`, `admin_user_assignments`, `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_control`, `koin_policy_versions`, and `koin_topup_orders`.

Post-migration counts at verification time:
- Migration history: 38 records.
- Users: 0.
- Koin rounds: 0.
- Koin accounts: 0.
- Koin ledger entries: 0.
- Top Up orders: 0.

The `0010_align_user_wallets_with_shariaearn.sql` migration contains a historical, narrowly scoped reversal for one specific demo account. That record is unrelated to a fresh QA database. The equivalent schema preparation and safe wallet asset alignment were applied to QA, while the historical account-specific reversal was skipped. The migration filename was recorded in the QA migration ledger. This is an explicit QA-only adaptation; it does not modify the repository's migration file or production history.

## Old D1 staging cleanup

The following old staging databases were exported and checked before deletion. Each had zero records in all 9 application tables.

| Deleted database | UUID | Export |
|---|---|---|
| `biner-gate0-final-staging-20261215` | `8b43b6b2-9530-4d72-a896-43de49484372` | completed |
| `biner-gate0-staging-20261215` | `81c9ddb6-9d8f-48bf-85e8-d7a6cb57e26c` | completed |

Cloudflare D1 inventory after cleanup: 8 databases. `biner-db` remains present and unchanged.

## Neon alternative retained

A separate empty PostgreSQL project remains provisioned as an alternative:
- Neon project: `BINER QA`
- Project ID: `lucky-night-23478786`
- Region: Singapore (`aws-ap-southeast-1`)
- Database: `biner_qa`
- PostgreSQL: 17.12
- Runtime role: `biner_qa_runtime`

Neon is not the active QA database. The current BINER source and migration set are D1/SQLite-native, so direct D1 QA is the lower-risk route.

## QA deployment pipeline

The dedicated branch `qa/d1-direct-test-20261224` has a separate QA configuration and workflow path.

On push to that branch, the workflow:
1. Runs source packing, validation and regression tests.
2. Applies pending migrations only to `biner-qa-db`.
3. Deploys only the Worker `biner-qa` using `wrangler.qa.jsonc`.

The production release job remains limited to manual dispatch on `main` and its existing Gate 0 approval checks.

## QA secrets required

Set secrets on the QA Worker only; do not commit values:
- `DIPAY_SANDBOX_API_KEY` — required for invoice creation in Dipay sandbox.
- `BINER_BOOTSTRAP_KEY` or the approved direct Owner credential pair `OWNER_USERNAME` + `OWNER_PASSWORD` — required to initialize Owner access on the empty QA database.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` — required only if Google OAuth is part of the acceptance run.

Use Wrangler with the QA configuration, e.g.:

```bash
npx wrangler secret put DIPAY_SANDBOX_API_KEY --config wrangler.qa.jsonc
npx wrangler secret put BINER_BOOTSTRAP_KEY --config wrangler.qa.jsonc
```

Never place production Dipay credentials on the QA Worker.

## Acceptance status

Database schema preparation is complete. QA Worker deployment and application acceptance are not yet verified.

Required live QA checks:
- Public page opens on QA hostname.
- Member registration and login work.
- Owner bootstrap and Admin/member separation work.
- All 12 canonical symbols are shown and accepted by the backend.
- 15/30/45/60-second rounds work; 5-minute rounds remain disabled pending Hybrid Resolution Feed QA.
- Top Up creates Dipay sandbox invoices, callback resolves to QA hostname, sandbox callback cannot credit Koin, and live-only ledger credit is not exercised in QA.
- Idempotency, ledger, settlement, and scheduled recovery work.

This document is not production release authorization. No change to `biner.my.id`, Worker `biner`, production D1 `biner-db`, production bindings, or production secrets is implied.
