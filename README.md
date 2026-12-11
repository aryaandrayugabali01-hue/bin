# BINER Member v1.1

BINER v1.1 is a closed-loop, non-cash Koin simulator built on the existing Cloudflare Worker `biner` and D1 database `biner-db`.

## Active product rules

- Koin is an internal non-cash point. It is not purchasable, transferable, exchangeable, withdrawable, or redeemable for money or economic benefit.
- Koin conversion rule for asset reference values is backend-only: 1 Koin = Rp100, rounded upward to a whole Koin. This conversion is not a Member configuration or UI control.
- Top Up, deposits, withdrawals, cash-out, exchange, and payment-provider flows are outside this release.
- Round terminal outcomes are only `MENANG` and `KALAH`. Technical failures are recovery/reconciliation states, never game outcomes.
- Global Winrate is the default policy. Per User overrides only its target account. A Global pause blocks new rounds for every account.
- Each accepted round stores an immutable policy snapshot. Admin policy changes are versioned and audited.
- Winning returns the stake and adds the win amount; losing consumes the full stake. The win factor is 0.89–0.95 in 0.01 steps.
- Koin amounts use upward rounding to 0.01 at the ledger boundary, per the approved v1.1 contract.

The authoritative product and acceptance specification is the supplied `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`. Older repository documentation is historical unless explicitly reconciled with that package.

## Existing infrastructure

- Repository: `aryaandrayugabali01-hue/bin`
- Production branch: `main`
- Work branch: `qa/gate0-local-d1-migration-check`
- Worker: `biner`
- Domain: `https://biner.my.id`
- D1: `biner-db`, binding `DB`
- Worker entrypoint: `src/index.js`
- Member shell: `src/ui.js`
- Legal/public modules: `src/legal-pages.js`, `src/public-shell.js`
- Database migrations: `migrations/`

Existing authentication, session, role separation, approved public/legal pages, and public MOU bearer-link workflow are protected dependencies. Changes to shared SPA modules require public-route and authentication regression tests.

## Current implementation status

This branch is a work-in-progress Gate 0 / local QA branch, not a production release.

- Migration `0023_koin_engine.sql` is present in the branch; it has not been applied to production.
- A complete Koin engine module and fully integrated Koin/Winrate API are not yet verified as present.
- Legacy wallet, deposit/withdrawal, exchange, Dipay and trading code still exists in the monolithic Worker and must be retired by dependency-aware slices as the Koin endpoints replace each caller.
- Production Worker and production D1 have not been changed by this branch.
- Do not infer GO from UI screens or schema presence. Gate 0 requires passing local migration, ledger, idempotency, recovery, authorization, account-isolation, public-route and regression evidence.

## Development and verification

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev
npm run check
npm test
```

CI applies migrations to its isolated local D1 before running syntax checks and regression tests. Production deployment is restricted to the existing Worker and the existing `main` branch workflow.

## Legacy cleanup policy

- Historical SQL migrations are immutable history. Retire obsolete features through forward migrations and route removal after dependencies are replaced.
- Preserve authentication, session management, role/ownership enforcement, public landing/legal routes, shared public shell, and public MOU workflow.
- Keep one canonical source for each runtime module. Generated duplicate source copies and the packaging script have been removed; Wrangler bundles the canonical `src/index.js` and `src/ui.js` directly.
- Old payment/trading documentation is not an active product specification.
