# BINER Member v1.1

BINER is a mobile-first, closed-loop Koin game platform built on the existing Cloudflare Worker and D1 database. This repository remains the single source of truth for Member, Admin, Owner, and public pages.

## Product and release status

**Product target:** BINER Member v1.1  
**Execution status:** Gate 0 is NOT GO until the Koin ledger, reservation/recovery, round outcome engine, and Admin Winrate persistence pass their invariants and regression tests.

The legacy IDR wallet, IDR deposit/withdrawal, exchange, legacy IDR-wallet Dipay invoice/callback, Long/Short trading, Admin settlement, and MOU features have been retired from the active runtime and deployed to the existing Worker. BINER v1.1 Koin remains closed-loop and non-cash. Top Up is only a disabled “Segera Hadir” placeholder; no payment, QRIS, invoice, checkout or Koin-to-Rupiah conversion is active. Release evidence, route coverage, preserved data, and remaining physical-cleanup limits are recorded in [Legacy Feature Retirement](docs/LEGACY_FEATURE_RETIREMENT.md).

## Active product rules

**Current decision authority:** [docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md](docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md). The direct BOS instruction dated 19 December 2026, reaffirmed 1 January 2027, supersedes the earlier conflicting QRIS Top Up, 12-symbol catalogue and Rp100/Koin claims for those exact scopes.

- Koin is the internal game balance. Initial Member Koin provisioning is **0**.
- Top Up is a disabled “Segera Hadir” placeholder only. It has no payment flow, QRIS, invoice, checkout, API call or ledger mutation. Admin manual provisioning remains a separate audited operation.
- Koin balance/game precision is **0.00**.
- Each round uses one of the approved durations: 15, 30, 45, 60, or 300 seconds.
- Each round has a minimum of 100.00 and maximum of 50,000.00 Koin for new rounds.
- Initial Admin Winrate Global is **50.00%**. Admin changes Global and active, verified Member overrides through 0.00%–100.00% sliders; Per User overrides apply only to the selected Member.
- Outcome distribution is **PROBABILITY only** using the effective Winrate policy. `BATCH_QUOTA` is officially retired from BINER v1.1 by the 15 December 2026 BOS product amendment; no batch allocator or batch-mode configuration is active. Historical `koin_policy_batches` storage is retained only for migration/history compatibility and is not an active execution mode. The selected UP/DOWN direction does not configure or alter the multiplier; asset prices are reference visuals, not the settlement source.
- On MENANG, the system randomly selects a total multiplier from **1.85x through 1.95x inclusive**, in 0.01x increments. The multiplier **includes the original stake**. The profit component is therefore 85%–95% of the stake. On KALAH, the round returns 0 Koin.
- The multiplier is system-only. There is no Admin payout/multiplier setting, no Global or Per User multiplier override, and no API input for changing it.
- Each round stores an immutable snapshot of the effective Winrate and the fixed multiplier rule. Admin Winrate versions and changes are audited.
- Koin has no IDR/Rupiah value or exchange rate. There is no Koin purchase, transfer, cash-out, withdrawal or redemption.
- Market Reference contains exactly four symbols: BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Approved chart timeframes are exactly 1m, 5m, 15m, 30m and 1H. Feed mappings and freshness must be verified and stale/unavailable states shown honestly. Market Reference remains visual only and never determines round outcome, payout or Koin value.
- Koin remains closed-loop, non-transferable and non-withdrawable, with no IDR/Rupiah value or exchange rate.

The direct BOS authority dated 19 December 2026, reaffirmed in the active 1 January 2027 instruction, governs the exact scopes it amends. The 11 December ZIP remains immutable and active for all non-conflicting decisions. See the [active BOS authority](docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md), [reference ZIP manifest](docs/BASELINE_MANIFEST.md) and [execution checkpoint](docs/BINER_EXECUTION_STATE.md). See the [reference ZIP manifest](docs/BASELINE_MANIFEST.md) and [execution checkpoint](docs/BINER_EXECUTION_STATE.md) for implementation and production evidence.

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. The 1 January 2027 read-only production audit shows Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89) at 100% traffic and production D1 `biner-db` at migration 0028. Assignment and Koin Top Up tables are absent; Owner/Owner Guard records are absent. The current repository source and QA candidate are newer than production. No production migration, Worker deployment, traffic change, or secret update is authorized until Gate 0 is GO.

Preserved areas include authentication and sessions, profile, notifications, public landing/privacy/terms pages, Admin Member management and audit, and Owner Admin/system/audit controls.

**Important:** Product requirements are not proof of live implementation. Koin, round, reservation, recovery, the four-symbol/five-timeframe Market Reference feed, ledger credit, and persisted Admin Winrate backends must not be represented as production-active merely because a UI or config field exists. Top Up remains disabled and no Koin/IDR conversion is active. Current production evidence remains in the execution checkpoint.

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
