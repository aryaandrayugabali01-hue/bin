# BINER Member v1.1

BINER is a mobile-first, closed-loop Koin game platform built on the existing Cloudflare Worker and D1 database. This repository remains the single source of truth for Member, Admin, Owner, and public pages.

## Product and release status

**Product target:** BINER Member v1.1  
**Execution status:** **Gate 0 remains NOT GO.** Review branch `work/koin-ledger-core-20261214` / PR #58 now contains the Koin ledger, reservation/recovery, server-side round engine, persisted Admin Winrate policies, and Member round API integration. CI run #864 passed 322/322 tests and applied migrations 0001–0023 to an isolated local D1 database. PR #58 remains DRAFT and has not been merged or deployed. Production Worker `biner` and D1 `biner-db` remain on the pre-Koin release; production D1 has 22 applied migrations through 0022.

The legacy wallet, deposit/withdrawal, exchange, Dipay, Long/Short trading, Admin settlement, and MOU features have been retired from the active runtime and deployed to the existing Worker. Release evidence, route coverage, preserved data, and remaining physical-cleanup limits are recorded in [Legacy Feature Retirement](docs/LEGACY_FEATURE_RETIREMENT.md).

## Active product rules

- Koin is the internal closed-loop game balance. Initial Member balance/provisioning is **0.00 Koin**.
- Koin credit is by **manual Admin provisioning only**, backed by immutable ledger and audit records. Member self-service Top Up, deposit, payment checkout, transfer, withdrawal, sale, or redemption are not part of the product.
- Balance and game values use **0.00 Koin** precision. Positive fractional Koin amounts are rounded up to the next 0.01 Koin.
- Approved round durations: **15, 30, 45, 60, and 300 seconds**.
- Approved round stake range: **100.00–50,000.00 Koin**.
- Outcomes are **MENANG** or **KALAH** only. A loss consumes the reserved stake. A win adds a server-selected winning value using a factor from **0.89 to 0.95**; total prize is stake plus winning value.
- Admin Winrate has a **Global default** and a **Per User override**. Per User takes precedence for that Member. Round outcomes and policy snapshots are server-side.
- **No IDR-to-Koin asset price conversion is an active rule.** The proposal `1 Koin = Rp100` from the 14-Dec addendum was not adopted; the addendum is marked historical/non-active and its conversion helper/tests were removed.
- The maximum amount per Admin provisioning request and fractional remainder handling for `BATCH_QUOTA` are **belum diketahui**; dependent paths remain disabled until formally decided.

See the reference package manifest and execution checkpoint for the exact active authority and implementation state.

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. Production deployment is verified at Cloudflare control-plane with version `d2e174cf-23b4-49d8-8257-05aa479f3b4e` and 100% traffic. Existing historical D1 data and applied migrations are retained; this is not a data-deletion or schema-migration task.

Preserved areas include authentication and sessions, profile, notifications, public landing/privacy/terms pages, Admin Member management and audit, and Owner Admin/system/audit controls.

**Production boundary:** Koin ledger, round, reservation/recovery, and persisted Winrate are implemented and CI-tested on PR #58 only. They are **not deployed to production**. Do not represent the production Worker as running these features until a separately approved release, production migration, deployment, and live acceptance have all been verified.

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

The GitHub Actions workflow `.github/workflows/deploy.yml` validates pull requests and pushes to `main`. A push to `main` may deploy the existing Worker when one of `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN` is configured. A passing test job and a successful deployment are separate evidence; confirm both the workflow and Cloudflare's active Worker version and traffic allocation.

## Session continuity

Resume each task from the current checkpoint rather than repeating unchanged baseline work:

- [Agent and contributor rules](AGENTS.md)
- [Persistent execution workflow](docs/EXECUTION_WORKFLOW.md)
- [Reference ZIP baseline manifest](docs/BASELINE_MANIFEST.md)
- [Legacy feature retirement](docs/LEGACY_FEATURE_RETIREMENT.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)
