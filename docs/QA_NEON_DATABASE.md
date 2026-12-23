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

Cloudflare D1 inventory after cleanup and QA provisioning: 9 databases. `biner-db` remains present and unchanged.

## Unused external database cleanup

The temporary Neon project `BINER QA` (project ID `lucky-night-23478786`) was deleted on 2026-12-24 after confirming that its `biner_qa` database had zero tables in the public schema. It was no longer needed after the isolated D1 QA Worker passed live acceptance. The active QA database is only `biner-qa-db`.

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

## Live QA deployment — verified

- Dedicated Worker: `biner-qa`
- QA Worker tag: `de6dae0d98cc48e0b643fa811cb4e935`
- QA URL: `https://biner-qa.premiumdigital-id.workers.dev`
- Public subdomain: enabled
- Scheduled settlement handler: `* * * * *`
- Worker handlers: `fetch` and `scheduled`
- QA D1 binding: `DB` → `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`

GitHub Actions:
- QA deploy run: `51413647537` — **success**. Source packing, syntax checks, QA-critical regression tests, QA migrations, and deployment of only `biner-qa` passed.
- Live acceptance run: `51414171788` — **success**. QA public page, `/api/health`, `/api/config`, D1 health, Koin schema readiness, sandbox mode, and Top Up schema readiness passed.
- Full branch CI run `51414171776` is separate from the targeted QA acceptance run and was still running at the time of this update. Do not treat the targeted QA acceptance as proof that the entire historical regression suite is green.

Cloudflare verification after deployment:
- Worker `biner-qa` tag: `de6dae0d98cc48e0b643fa811cb4e935`.
- Production Worker `biner` tag remained `5d4bea48959840cbb2876063c5557553`.
- Production D1 `biner-db` remains UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 inventory: 9 databases, including the new QA D1; old two BINER staging databases remain deleted.
- QA Worker secret inventory contains `BINER_BOOTSTRAP_KEY` only. `DIPAY_SANDBOX_API_KEY` is not installed.
- QA `/api/config`: Top Up `schemaReady=true`, `mode=sandbox`, `configured=false`, `ready=false`.

## Manual Member and Owner QA setup

The QA database is intentionally empty. To initialize a test Owner without writing any bootstrap identity into SQL:

1. Open `https://biner-qa.premiumdigital-id.workers.dev`, register a QA Member, and sign in.
2. While signed in, open the browser developer console and execute this request using the one-time QA bootstrap key supplied by the QA operator:

```javascript
fetch('/api/owner/bootstrap', {
  method: 'POST',
  credentials: 'same-origin',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ bootstrapKey: '<QA_BOOTSTRAP_KEY>' })
}).then(async response => ({
  status: response.status,
  body: await response.json()
})).then(console.log);
```

3. Open `/owner`. Create an Admin account in the Owner portal. Sign out, then sign in at `/admin` using the new Admin credentials. The Admin must activate the Global Winrate policy (initial target 50%) and assign/provision a QA Member before Koin rounds can be tested.

The QA bootstrap key is a Worker secret and is intentionally not stored in this repository or this document. It is separate from every production credential. After the Owner account is initialized and verified, rotate/remove the bootstrap secret on QA.

## Remaining QA requirement: Dipay sandbox

Member Koin Top Up is available in the QA UI and the D1 schema is ready. Invoice creation remains unconfigured until `DIPAY_SANDBOX_API_KEY` is installed on Worker `biner-qa`. Configure it using the QA Wrangler file only:

```bash
npx wrangler secret put DIPAY_SANDBOX_API_KEY --config wrangler.qa.jsonc
```

Then repeat an end-to-end sandbox invoice test and confirm:
- The invoice callback URL points to `https://biner-qa.premiumdigital-id.workers.dev/api/dipay/callback`.
- Sandbox payment confirmation never credits Koin.
- The QA Koin ledger remains unchanged after a sandbox callback.

No live Dipay key belongs on the QA Worker. Production payment acceptance remains a separate gated activity.

## Production isolation

No change has been made to:
- `https://biner.my.id`
- Production Worker `biner`
- Production D1 `biner-db`
- Production bindings, secrets, cron schedule, or domain routes

This QA Worker and database are test-only. Their deployment does not authorize a production release.


## Database cleanup verification — 2026-12-24

- Deleted obsolete D1 `biner-gate0-final-staging-20261215` and `biner-gate0-staging-20261215` after zero-row checks in all application tables and completed SQL exports.
- Deleted unused Neon QA project `lucky-night-23478786` after confirming `public_tables=0`.
- Cloudflare D1 inventory now contains 9 databases, including `biner-qa-db`.
- Production D1 `biner-db` remains present. Production Worker `biner` retains its previously verified tag.
