# BINER Member v1.1

BINER is a mobile-first, closed-loop Koin game platform built on the existing Cloudflare Worker and D1 database. This repository remains the single source of truth for Member, Admin, Owner, and public pages.

## Product and release status

**Product target:** BINER Member v1.1  
**Execution status:** Gate 0 is NOT GO until the Koin ledger, reservation/recovery, round outcome engine, and Admin Winrate persistence pass their invariants and regression tests.

The current main source contains an unconditional retirement gate for legacy wallet, money-movement, trading and MOU routes. Production parity was not independently verified in this Revision 6 audit, so the live Worker must not be assumed to match main. Historical release notes and cleanup limits are recorded in [Legacy Feature Retirement](docs/LEGACY_FEATURE_RETIREMENT.md).

## Active product rules

- Koin is the internal game balance. Initial Member Koin provisioning is **0**.
- Koin credit is intended to come from manual Admin provisioning only. Member self-service top-up and payment checkout are disabled.
- Koin balance/game precision is **0.00**.
- Each round uses one of the approved durations: 15, 30, 45, 60, or 300 seconds.
- Each round has a minimum of 100.00 and maximum of 50,000.00 Koin for new rounds.
- Initial Admin Winrate Global is **50.00%**. Only Admin configures Global and Per User through 0.00%–100.00% sliders; Per User is limited to active, verified Members assigned to that Admin.
- `BATCH_QUOTA` is retired; no batch allocator or batch policy is active. Durations 15s/30s/45s/60s use PROBABILITY with the effective Winrate snapshot. Exactly 5m is a later, narrowly scoped Revision 6 exception: gated server-side Hybrid resolution using the immutable 12-symbol Market Master and a 2.00-pip threshold. If the 5m feed gates fail, the round is `RECONCILIATION_PENDING`, not Probability fallback. Direction and market price do not configure the multiplier or create Koin value.
- On MENANG, the server applies an allowed profit component from **0.85 through 0.95 inclusive**, in 0.01 increments. Total return including stake is **1.85x–1.95x**. Product authority does not specify the sampling distribution or exact factor-lock timing. On KALAH, the round returns 0 Koin.
- The multiplier is system-only. There is no Admin payout/multiplier setting, no Global or Per User multiplier override, and no API input for changing it.
- Each round stores an immutable snapshot of the effective Winrate and the fixed multiplier rule. Admin Winrate versions and changes are audited.
- Koin has no cash/economic exchange value and cannot be purchased, sold, transferred, withdrawn, redeemed or exchanged. The exact 12-symbol Master is immutable from Member/Admin/Owner controls. The backend-only `INTERNAL_NOMINAL_PER_COIN_IDR=100` constant is used only to normalize reference prices into two-decimal Koin display values; it is not a purchase price, cash balance or conversion rate and must never be shown as Rp/IDR/equivalent to Members. For 15s/30s/45s/60s, market references do not determine outcomes. Exactly 5m uses the gated Hybrid resolver; market direction can determine the outcome only when the validated same-source P0/P1 movement reaches at least 2.00 pips. Below threshold, Probability applies only if all feed gates pass. Feed failure/source change/stale data produces `RECONCILIATION_PENDING`.

See [Revision 6 Reference Audit](docs/REV6_REFERENCE_AUDIT_2026-12-21.md), [Revision 6 baseline manifest](docs/BASELINE_MANIFEST.md), [BINER v1.1 Product Clarification — 19 December 2026](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md), and [Product Amendment — 15 December 2026](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md) for current authority and source gaps.

## Current runtime boundaries

The source applies an unconditional legacy API retirement gate. Retired wallet, money-movement, trading, MOU, and Owner finance routes return HTTP 410 before D1 access, regardless of any environment variable value. There is no runtime switch that can reactivate these routes. The 19 December 2026 Cloudflare control-plane snapshot recorded Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89) at 100% traffic, deployed 15 December. This is historical evidence only; the Revision 6 audit did not re-read current production control-plane or D1 state. Current live Worker version/traffic and D1 migration head are BELUM DIKETAHUI until verified. Existing historical D1 data and applied migrations are retained; this is not a data-deletion or schema-migration task.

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
- [Revision 6 reference/source audit](docs/REV6_REFERENCE_AUDIT_2026-12-21.md)
- [Legacy feature retirement](docs/LEGACY_FEATURE_RETIREMENT.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)
