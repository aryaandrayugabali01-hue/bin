# BINER v1.1

BINER v1.1 is being transitioned to a closed-loop, non-cash Koin game. This repository remains the existing Cloudflare Worker/D1 application; the implementation branch is not a production release.

## Active project authority

The only active product specification is:

`BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`

The Gate 0 findings and current implementation status are recorded in [Gate 0 Audit — 11 December 2026](docs/GATE0_AUDIT_2026-12-11.md).

**Current Gate: NO-GO.** The Koin implementation is under review on `implementation/biner-v1.1-koin`. Do not merge, deploy, or apply remote D1 migrations until the Gate 0 criteria and release acceptance in the specification are proven.

## Infrastructure baseline

| Resource | Existing resource |
|---|---|
| GitHub repository | `aryaandrayugabali01-hue/bin` |
| Production branch | `main` |
| Implementation branch | `implementation/biner-v1.1-koin` |
| Cloudflare Worker | `biner` |
| D1 database | `biner-db` |
| D1 binding | `DB` |
| Domain | `biner.my.id` |

No replacement repository, Worker, D1 database, or domain is part of this work.

## Current verified status

- Production `main` baseline: `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- Implementation branch at the Gate 0 audit: `fdd7b5127bb274f808447ee8c09bb67ead86f73e` before the audit-documentation commits.
- Production Worker version 64 was observed at 100% traffic on 10 December 2026.
- Production D1 migration history is recorded through `0022_dipay_qris_invoices.sql`; Koin tables and migrations 0023/0024 are not present in production.
- The implementation branch contains the Koin engine/API/UI and forward migrations. Branch-specific CI and local D1 integration results are not yet available.
- Koin production allocation amount and provisioning mechanism are **not yet established**. The mockup fixture `125000.00` is not a production allocation.
- The branch includes a scheduled settlement handler and a one-minute cron declaration. The production Worker has not been updated from this branch.

The live production deployment and the implementation branch are therefore different states. Source changes on the implementation branch do not mean the production site has changed.

## Product boundary

Koin is an internal, non-cash game point. It has no purchase, deposit, withdrawal, transfer, exchange, sale, cash-out, or money-conversion feature. Member screens must not show IDR, Rupiah, exchange rates, or monetary value for Koin.

Market Reference is visual/educational only. The server owns policy resolution, outcomes, balance, ledger, and settlement. Winrate controls MENANG/KALAH selection, not the payout factor.

Top Up is not part of this release. The fixture allocation in mockups must not be copied into production data.

## Source layout

- `src/index.js` — Worker routes, session/authentication, role checks, public pages and existing Owner functions.
- `src/koin-engine.js` — Koin policy resolution, Member/Admin Koin APIs, round creation and scheduled settlement.
- `src/ui.js` — public shell, Member screens, Admin and Owner interfaces.
- `src/market-data.js` — existing legacy market-data providers; Koin Market Reference integration still requires verification.
- `migrations/` — additive D1 migrations. Earlier migrations remain part of historical data lineage.
- `tests/` — existing regression tests. Dedicated Koin/database/integration acceptance is still required.
- `wrangler.jsonc` — existing Worker and D1 target configuration; branch cron declaration is not production activation.

## Development and validation

Requirements: Node.js 20+ and npm.

For an isolated local environment:

1. `npm install`
2. `npm run check`
3. `npm test`

Local D1 commands:

- `npm run db:local` — applies the repository migration chain to the local D1 database.
- `npm run dev` — starts the local Worker.

Use an isolated local/test database and test accounts for mutation tests. Production D1, real accounts, balances, ledger, secrets, DNS, and Worker deployment are outside the implementation test environment.

The repository workflow deploys the existing Worker when the configured deployment workflow runs for `main`. Do not push implementation work directly to `main`; a push to that branch may trigger production deployment.

## Documentation status

- [Gate 0 Audit — 11 December 2026](docs/GATE0_AUDIT_2026-12-11.md): current verified source/deployment facts, blockers, and NO-GO decision.
- [Google Authentication Setup](docs/GOOGLE_AUTH_SETUP.md): retained authentication reference; end-to-end regression remains part of Gate 0/QA.
- Other legacy audit, Dipay, wallet/trading, and ShariaEarn documents are historical candidates until they are reconciled with the active specification. They are not implementation instructions for Koin.

## Release control

A release requires Gate 0 GO, all implementation and QA acceptance criteria from the active ZIP, public-page regression proof, account-isolation proof, migration validation on a disposable D1 database, and a verified rollback path. Until then, work remains on `implementation/biner-v1.1-koin`.
