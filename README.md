# BINER Member v1.1

BINER is a mobile-first, closed-loop Koin game platform built on the existing Cloudflare Worker and D1 database. This repository remains the single source of truth for Member, Admin, Owner, and public pages.

## Product and release status

**Product target:** BINER Member v1.1  
**Execution status:** Gate 0 is NOT GO until the Koin ledger, reservation/recovery, round outcome engine, and Admin Winrate persistence pass their invariants and regression tests.

The legacy wallet, deposit/withdrawal, exchange, Dipay, Long/Short trading, Admin settlement, and MOU features have been retired from the active runtime and deployed to the existing Worker. Release evidence, route coverage, preserved data, and remaining physical-cleanup limits are recorded in [Legacy Feature Retirement](docs/LEGACY_FEATURE_RETIREMENT.md).

## Active product rules

- Koin is the internal game balance. Initial Member Koin provisioning is **0**.
- Koin credit is intended to come from manual Admin provisioning only. Member self-service top-up and payment checkout are disabled.
- Koin balance/game precision is **0.00**.
- Each round uses one of the approved durations: 15, 30, 45, 60, or 300 seconds.
- Each round has a minimum of 100.00 and maximum of 50,000.00 Koin for new rounds.
- Initial Admin Winrate Global is **50.00%**. Admin changes Global and active, verified Member overrides through 0.00%–100.00% sliders; Per User overrides apply only to the selected Member.
- Outcome distribution is **PROBABILITY only** using the effective Winrate policy. `BATCH_QUOTA` is officially retired from BINER v1.1 by the 15 December 2026 BOS product amendment; no batch allocator or batch-mode configuration is active. Historical `koin_policy_batches` storage is retained only for migration/history compatibility and is not an active execution mode. The selected UP/DOWN direction does not configure or alter the multiplier; asset prices are reference visuals, not the settlement source.
- On MENANG, the system randomly selects a total multiplier from **1.85x through 1.95x inclusive**, in 0.01x increments. The multiplier **includes the original stake**. The profit component is therefore 85%–95% of the stake. On KALAH, the round returns 0 Koin.
- The multiplier is system-only. There is no Admin payout/multiplier setting, no Global or Per User multiplier override, and no API input for changing it.
- Each round stores an immutable snapshot of the effective Winrate and the fixed multiplier rule. Admin Winrate versions and changes are audited.
- Market Reference symbols and prices are visual references only. They do not create a Koin valuation, IDR/Rupiah conversion, trade signal, or round outcome. Koin has no cash or economic exchange value.

**Decision precedence:** the immutable reference ZIP establishes the baseline; the approved [15 December amendment](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md) changes only its stated Koin, outcome-mode, Global Winrate, stake and provisioning scopes; the [19 December clarification](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md) changes only the winning-profit range and removes the superseded equal-likelihood and settlement-timing statements. The active profit component is 0.85–0.95 inclusive (step 0.01), with total return 1.85x–1.95x including stake. Admin Winrate is a separate 0.00%–100.00% outcome setting. Sampling distribution, RNG/seed requirements and factor-lock timing remain **BELUM DIKETAHUI** at product level. Use [Koin Winrate and Multiplier Contract](docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md) for technical mapping and acceptance only; it is not a separate product decision.

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. The latest Cloudflare control-plane snapshot on 2026-12-19 shows Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89) at 100% traffic, deployed 2026-12-15. The current main source is newer than this production Worker; see the execution checkpoint before any release. Existing historical D1 data and applied migrations are retained; this is not a data-deletion or schema-migration task.

Preserved areas include authentication and sessions, profile, notifications, public landing/privacy/terms pages, Admin Member management and audit, and Owner Admin/system/audit controls.

**Important:** Koin, round, reservation, recovery, ledger-backed manual credit, and persisted Admin Winrate backends must not be represented as active merely because a UI or config field exists.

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
