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
