# BINER Member v1.1

BINER is a mobile-first Koin-based Member platform built on the existing Cloudflare Worker and D1 database. This repository remains the single source of truth for Member, Admin, Owner, and public pages.

## Product and release status

**Product target:** BINER Member v1.1  
**Execution status:** Gate 0 remains NOT GO; consult the execution checkpoint for verified implementation and release blockers. This product-authority update does not approve a production release.

The legacy IDR wallet, IDR deposit/withdrawal, exchange, legacy IDR-wallet Dipay invoice/callback, Long/Short trading, Admin settlement, and MOU features have been retired from the active runtime and deployed to the existing Worker. This retirement does not include the new mandatory Member Koin Top Up through QRIS Dipay, which is a separate Koin-account and Koin-ledger flow. Release evidence, route coverage, preserved data, and remaining physical-cleanup limits are recorded in [Legacy Feature Retirement](docs/LEGACY_FEATURE_RETIREMENT.md).

## Active product rules

The active product contract contains exactly three rules:

- **AC-1:** Member Koin Top Up through QRIS Dipay is active.
- **AC-2:** Market Reference contains exactly 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, and LTCUSD.
- **AC-3:** **1 Koin = Rp100** (0.01 Koin = Rp1 by arithmetic).

Other product clauses in Revisi 8 and earlier amendments are historical only, including chart timeframes, game-round parameters, stake limits, payout/multiplier, initial Koin allocation, Admin manual-credit policy, closed-loop restrictions, and Market Reference FX/settlement rules. **Existing Winrate rules are an explicit exception and remain unchanged**: Global default, Global/Per User controls, percentage range, step, eligibility, and current outcome mechanism are not modified by this task.

Top Up payment-integrity safeguards such as provider verification, signature validation, idempotent credit, ledger consistency, and sandbox/live isolation remain engineering controls for AC-1; they do not add product rules.

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. The 1 January 2027 read-only production audit shows Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89) at 100% traffic and production D1 `biner-db` at migration 0028. Assignment and Koin Top Up tables are absent; Owner/Owner Guard records are absent. The current repository source and QA candidate are newer than production. No production migration, Worker deployment, traffic change, or secret update is authorized until Gate 0 is GO.

Preserved areas include authentication and sessions, profile, notifications, public landing/privacy/terms pages, Admin Member management and audit, and Owner Admin/system/audit controls.

**Important:** Product requirements are not proof of live implementation. The three active rules must not be represented as production-active merely because a UI or config field exists. In the main-branch source snapshot reviewed for this authority cleanup, `/api/config` still reports `topUp: 'DISABLED'`; QRIS Top Up runtime activation is therefore NOT VERIFIED. Other gameplay behavior still present in source is historical implementation residue, not an additional active product rule. Current production evidence remains in the execution checkpoint.

## Stack and repository layout

- Runtime: Cloudflare Workers with D1.
- Worker: `biner`.
- Database: existing D1 `biner-db`, binding `DB`.
- Domain: `biner.my.id`.
- Worker entry: `src/index.js`; application UI: `src/ui.js`.
- Supporting modules and public assets: `src/`, `public/`.
- Database migration history: `migrations/`.
- Regression suite: `tests/`.
- Persistent execution rules and status: `AGENTS.md`, `docs/EXECUTION_WORKFLOW.md`, and `docs/BINER_EXECUTION_STATE.md`.

## Local development and validation

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev
```

Set unique local-only credentials in `.dev.vars`. Production Admin and Owner credentials belong in Worker Secrets: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `OWNER_USERNAME`, and `OWNER_PASSWORD`. The separate control portals are `/admin/login` and `/owner/login`. `BINER_BOOTSTRAP_KEY` is a legacy bootstrap secret, not a Member login credential; keep it server-side.

Validate code and tests:

```sh
npm run source:pack
npm run check
npm test
```

Do not run `npm run db:remote` as part of routine application validation. Production migration or data changes require a separate, verified plan.

## Existing production infrastructure

`wrangler.jsonc` targets the existing Worker `biner`, D1 database `biner-db`, binding `DB`, and domain `biner.my.id`. Continue using these resources. Do not create parallel Workers, databases, domains, repositories, or identity sources.

The GitHub Actions workflow `.github/workflows/deploy.yml` runs validation on pull requests and pushes to `main`, but **does not deploy production on push**. Production D1 migration and Worker deployment are available only through an explicit `workflow_dispatch` release with `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`, an exact current audit-branch commit containing `GATE0_DECISION: GO`, verified D1 backup/restore and Worker rollback evidence, and a change reference. A passing CI job is not production acceptance; verify the active Worker version and traffic allocation separately.

## Session continuity

Resume each task from the current checkpoint rather than repeating unchanged baseline work:

- [Agent and contributor rules](AGENTS.md)
- [Persistent execution workflow](docs/EXECUTION_WORKFLOW.md)
- [Reference ZIP baseline manifest](docs/BASELINE_MANIFEST.md)
- [Legacy feature retirement](docs/LEGACY_FEATURE_RETIREMENT.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)
