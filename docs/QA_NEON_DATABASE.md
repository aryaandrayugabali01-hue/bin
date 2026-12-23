# BINER QA Database — Neon

Status: database provisioned and reachable; application runtime is not yet connected.

## Provisioned QA resource

- Provider: Neon PostgreSQL
- Project: `BINER QA`
- Project ID: `lucky-night-23478786`
- Region: `aws-ap-southeast-1` (Singapore)
- PostgreSQL: 17.12
- Branch: `qa` (`br-shy-flower-bip7usrz`)
- Database: `biner_qa`
- Runtime role: `biner_qa_runtime` (read/write, scoped to `biner_qa`)
- Direct endpoint host: `ep-purple-hill-bi1kji38.c-5.ap-southeast-1.aws.neon.tech`
- Port: `5432`
- Neon connection smoke test: PASS (`current_database()`, runtime role, and server version returned successfully).

No production Worker, production D1 database, production bindings, production secrets, or domain routing were modified.

## Integration boundary

The current BINER Worker source is D1-native. It calls `env.DB.prepare()`, `.bind()`, `.first()`, `.all()`, `.run()`, and `env.DB.batch()`. Its schema migrations are SQLite/D1 SQL. Neon is PostgreSQL, so setting `DATABASE_URL` alone does not make the current source compatible.

The source audit found these database API call counts in the current QA branch:

| Source | prepare | batch |
|---|---:|---:|
| `src/index.js` | 89 | 13 |
| `src/koin-engine.js` | 42 | 2 |
| `src/koin-topup.js` | 19 | 1 |
| `src/admin-member-assignment.js` | 5 | 1 |

The QA branch therefore needs a tested D1-compatible PostgreSQL adapter and PostgreSQL-native migrations before a Worker can safely use Neon. Runtime SQL differences include positional bind parameters, `changes()`, `INSERT OR IGNORE`, and D1 batch transaction semantics. Trigger migrations also need PostgreSQL equivalents.

## Worker connection

The supported Cloudflare path is Hyperdrive connected to the Neon direct (non-pooler) endpoint. Create a Hyperdrive configuration named `biner-qa-neon` using:

- Host: `ep-purple-hill-bi1kji38.c-5.ap-southeast-1.aws.neon.tech`
- Port: `5432`
- Database: `biner_qa`
- Username: `biner_qa_runtime`
- Password: obtain from Neon Console / role credentials; do not commit it or place it in source control.
- PostgreSQL connection pooling: use the direct, non-pooler host; let Hyperdrive manage pooling.
- SQL response caching: disabled for QA.

After creating Hyperdrive, put its ID only in a dedicated `wrangler.qa.jsonc` binding named `HYPERDRIVE`. The QA Worker must have a distinct name (for example, `biner-qa`) and must not inherit the production D1 binding. The current application still expects `env.DB`; it must be wired to the PostgreSQL adapter before deployment.

## Required completion gates

1. Implement and unit-test the PostgreSQL adapter for the exact D1 methods used by BINER, including atomic batch behavior and row-count metadata.
2. Port the current migration set to PostgreSQL, preserving all role, Koin ledger, round reservation/settlement, assignment, auth, audit, and Top Up invariants. Replace SQLite triggers with equivalent PostgreSQL functions/triggers and test them.
3. Run the full regression suite against Neon, deploy only the dedicated QA Worker, then test the Member UI, Owner/Admin, 12-symbol catalog, Koin, Dipay sandbox invoice/callback, idempotency, and ledger behavior end to end.

Neon project provisioning is complete. The Worker adapter, PostgreSQL migrations, Hyperdrive binding, QA deployment, and application end-to-end tests remain pending. This document is not a production release approval.

## Cloudflare staging cleanup — 2026-12-24

Two obsolete BINER D1 staging databases were removed after a full table census and successful D1 SQL exports:

| Database | UUID | App tables checked | Rows in every app table | Export |
|---|---|---:|---:|---|
| `biner-gate0-final-staging-20261215` | `8b43b6b2-9530-4d72-a896-43de49484372` | 9 | 0 | completed |
| `biner-gate0-staging-20261215` | `81c9ddb6-9d8f-48bf-85e8-d7a6cb57e26c` | 9 | 0 | completed |

The application tables checked were `audit_logs`, `idempotency_requests`, `koin_accounts`, `koin_ledger`, `koin_policies`, `koin_policy_batches`, `koin_recovery_events`, `koin_rounds`, and `users`. All had zero rows in both databases. The two D1 SQL exports completed before deletion and their Cloudflare export bookmarks were recorded during this operation.

Post-deletion inventory: 8 D1 databases remain. `biner-db` remains present with UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Other project databases were not modified.

This cleanup frees two D1 database slots but does not change the Neon integration status: the PostgreSQL compatibility adapter, PostgreSQL schema/migrations, Hyperdrive configuration, QA Worker deployment, and end-to-end acceptance are still pending.

## Selected SQLite-compatible QA runtime: Turso / libSQL

The application source currently uses only the D1-style `prepare()` and `batch()` database entry points in `src/index.js`, `src/koin-engine.js`, `src/koin-topup.js`, and `src/admin-member-assignment.js`. It relies on SQLite semantics such as `changes()`, `strftime()`, `INSERT OR IGNORE`, triggers, and D1 migration SQL. For that reason, a SQLite-compatible service is a smaller and safer QA bridge than PostgreSQL.

The branch now contains:

- `src/turso-d1-adapter.js`: maps D1 `prepare/bind/first/all/run/batch/exec` onto libSQL; batch uses the provider's atomic write batch.
- `scripts/migrate-turso.mjs`: applies the existing numbered SQL migrations in order and records them in `d1_migrations`.
- `wrangler.qa.jsonc`: separate Worker `biner-qa`, no production D1 binding, `DB_BACKEND=TURSO`, and Dipay sandbox mode.
- The Worker switches to the libSQL adapter only when `DB_BACKEND=TURSO`; the normal production config continues to use the existing D1 `DB` binding.
- Dipay callback URLs are derived from the incoming Worker URL, so QA invoices point back to the QA Worker while production requests continue to resolve to `https://biner.my.id/api/dipay/callback`.

### Provision and connect the QA database

Run these commands from a trusted development environment with the Turso CLI installed and authenticated:

```bash
turso auth login
turso db create biner-qa
turso db show biner-qa --url
turso db tokens create biner-qa
```

The database URL and token must remain outside Git. Set them in the local shell for the migration run:

```bash
export TURSO_DATABASE_URL='libsql://<database-host>.turso.io'
export TURSO_AUTH_TOKEN='<database-scoped-write-token>'
npm install
npm run db:turso:migrate
```

Then set the same database URL and token as secrets on the isolated QA Worker, along with the Dipay sandbox key:

```bash
npx wrangler secret put TURSO_DATABASE_URL --config wrangler.qa.jsonc
npx wrangler secret put TURSO_AUTH_TOKEN --config wrangler.qa.jsonc
npx wrangler secret put DIPAY_SANDBOX_API_KEY --config wrangler.qa.jsonc
npm run deploy:qa
```

The expected QA URL is `https://biner-qa.premiumdigital-id.workers.dev`. The QA Worker has a different name and database connection from production. The existing source tests also assert that the QA callback resolves to the QA hostname and the production callback remains `biner.my.id`.

### QA acceptance still required

After Turso credentials are configured and the QA Worker deploys, execute the full test suite, then run live browser/API acceptance for Member login and registration, Owner/Admin role separation, 12 symbols, Koin balance and rounds, and Dipay sandbox invoice/callback/ledger idempotency. A green source CI run alone is not end-to-end acceptance.

The Neon PostgreSQL project provisioned earlier remains available as a separate alternative. It is not the selected QA runtime because the current application and migration set are SQLite/D1-native. No Neon schema or Hyperdrive binding has been deployed.
