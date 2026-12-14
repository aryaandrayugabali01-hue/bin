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
- Each round has a minimum of 100 and maximum of 50,000 Koin.
- Admin Winrate has a Global default and a Per User override. Neither is operational until persisted policy, round snapshots, and the outcome engine are implemented and tested.
- Asset reference price conversion is backend-only: 1 Koin = Rp100, using `ceil(asset_price_idr / 100)`. It is separate from Member balance precision and must not become a frontend setting.

See the reference package manifest and execution checkpoint for the exact active authority and implementation state.

## Member terminal UI authority — 2026-12-14

The authenticated Member portal now follows the MT-style black terminal visual authority in [docs/MEMBER_TERMINAL_VISUAL_SPEC_2026-12-14.md](docs/MEMBER_TERMINAL_VISUAL_SPEC_2026-12-14.md).

**Scope:** Member pages after login only. Public landing/content, login, registration, password reset, Admin Console and Owner Console retain their current design. This is a presentation change; product rules, routes, API contracts, Koin/ledger behavior, round logic and security behavior remain unchanged.

**Visual direction:** black `#000000` background, white/gray text, terminal blue/red/teal accents, condensed sans-serif typography, tabular numbers, compact quote rows, chart grid, underlined tabs, thin separators, and hamburger drawer navigation. Member's old navy/gradient/card/bottom-navigation styling is superseded only within the authenticated Member portal.

The exact font used in the screenshots and the availability of a verified live price/chart provider are **belum diketahui**. The UI must show an unavailable state instead of fabricating prices, OHLC, percentages or timestamps. The reference archive is `BINER_Member_v1.1_ACUAN_FINAL_Gaya_Terminal_2026-12-14.zip` (SHA-256: `28dad91e0e3d0edc12c4b4bc5be4855b648385560a46db4809706ffde2e6bd45`).

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. Production deployment is verified at Cloudflare control-plane with version `d2e174cf-23b4-49d8-8257-05aa479f3b4e` and 100% traffic. Existing historical D1 data and applied migrations are retained; this is not a data-deletion or schema-migration task.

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

The GitHub Actions workflow `.github/workflows/deploy.yml` validates pull requests and pushes to `main`. A push to `main` may deploy the existing Worker when one of `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN` is configured. A passing test job and a successful deployment are separate evidence; confirm both the workflow and Cloudflare's active Worker version and traffic allocation.

## Session continuity

Resume each task from the current checkpoint rather than repeating unchanged baseline work:

- [Agent and contributor rules](AGENTS.md)
- [Persistent execution workflow](docs/EXECUTION_WORKFLOW.md)
- [Reference ZIP baseline manifest](docs/BASELINE_MANIFEST.md)
- [Legacy feature retirement](docs/LEGACY_FEATURE_RETIREMENT.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)
