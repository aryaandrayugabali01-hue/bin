# Biner

BINER is a mobile-first digital-asset wallet and sandbox trading application built with Cloudflare Workers and D1. This repository is the Biner-branded continuation of source code copied from the private Nexus repository.

## Current status — 9 December 2026

- Source migration: Biner-branded source, tests, UI, assets, and independent Cloudflare configuration are in this repository.
- Database: the existing Cloudflare D1 database `biner-db` is initialized. Migrations through `0022_dipay_qris_invoices.sql` are recorded as applied.
- Worker: Cloudflare Worker `biner` is deployed and bound to `biner-db`. Workers.dev URL: `https://biner.premiumdigital-id.workers.dev`. Confirm its active version and traffic percentage in Cloudflare after each deployment.
- Domain: Cloudflare zone `biner.my.id` (ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`) is `active`. Custom Domain `biner.my.id` is enabled and attached to Worker `biner`; the zone has a proxied AAAA record `100::`. Assigned nameservers are `marty.ns.cloudflare.com` and `sharon.ns.cloudflare.com`.
- Dipay QRIS: backend invoice creation, status lookup, HMAC-SHA256 callback verification, sandbox isolation, and idempotent live wallet credit are implemented. Worker version 14 includes these changes.
- Credentials: `DIPAY_API_KEY` and `DIPAY_SANDBOX_API_KEY` are not yet configured as Worker Secrets. The keys previously shown in the conversation/screenshot must be rotated before use.
- Payment readiness: automatic QRIS payments are not yet ready for acceptance testing until the rotated sandbox key is saved as a Worker Secret and the dashboard `Simulasi Bayar` flow passes end-to-end.
- Trading: internal Admin-settled simulation only. Orders are not sent to a broker or exchange. Margin is still debited from the user's USDT wallet (not a separate demo balance); P/L is entered during Admin settlement and is not auto-calculated from an exit quote.
- Withdrawals: external bank payouts remain manual.

## Features

- WhatsApp number and password registration/login without invitation codes.
- Google OAuth registration/login using the verified Google account identity. Production Worker secrets are configured; see [Google Auth Setup](docs/GOOGLE_AUTH_SETUP.md) for the redirect URI and consent-screen testing state.
- Invitation-code records are retained for audit history only; all eight existing records are inactive and registration ignores legacy invite fields.
- Separate User, Admin, and Owner sessions and portals.
- Multi-asset wallet, append-only ledger, exchange, and simulated Long/Short trades.
- IDR deposits via legacy Admin-reviewed transfer proof or Dipay QRIS invoice.
- Dipay invoice status polling and callback verification; sandbox callbacks never credit the production wallet.
- IDR withdrawal requests with internal balance locking; bank payout remains manual.
- Trade settlement queue, audit logs, notifications, and owner controls.
- D1 migrations and automated regression tests.

## Stack and structure

- Worker source: `src/index.js` and `src/ui.js`
- Supporting modules: `src/market-data.js`, `src/mou-template.js`, `src/trade-quote.js`
- Public source assets: `public/`; Worker-delivery bundles: `src/static-assets-core.js` and `src/static-assets-extra.js`
- Database migrations: `migrations/`
- Tests: `tests/`

## Local setup

Requirements: Node.js 20+ and npm. Run `npm install`, copy `.dev.vars.example` to `.dev.vars`, then run `npm run db:local` and `npm run dev`.

Set unique local credentials in `.dev.vars`. Production Admin and Owner credentials belong in Worker Secrets: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` (legacy bootstrap fallback only).

Open `/admin/login` with the local Admin credentials or `/owner/login` with the local Owner credentials. The first successful login provisions that role's internal control account in the local D1 database. Admin and Owner remain separate portals and sessions.

Run `npm run check` and `npm test` to validate the source.

## Cloudflare configuration

`wrangler.jsonc` targets Worker `biner`, the connected Cloudflare account, and the existing `biner-db` D1 UUID. The Worker is deployed with the `DB` binding. Workers.dev is enabled and preview URLs are disabled. The active Cloudflare zone has the apex custom domain `biner.my.id` attached to Worker `biner`.

The GitHub Actions workflow `.github/workflows/deploy.yml` packs the source, runs `npm run check` and the full regression suite, then deploys the existing Worker `biner` on pushes to `main` when one of `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN` is configured. If no supported secret is present, the deploy step is skipped with a notice. This was verified on 9 December 2026 for run #187: both `validate` and `Deploy existing BINER Worker` completed successfully. Verify each subsequent run and Cloudflare deployment before treating a push as production.

Dipay credentials belong in Cloudflare Worker Secrets only. Because the previous production and sandbox keys were exposed in a conversation screenshot, rotate both in the Dipay dashboard before adding the new values. Add the rotated values through Cloudflare Dashboard → Workers & Pages → `biner` → Settings → Variables and Secrets → Add → Secret:

- `DIPAY_API_KEY` — rotated production key.
- `DIPAY_SANDBOX_API_KEY` — rotated sandbox key.

Set non-secret Worker variables as needed:
- `DIPAY_MODE=sandbox` for the first payment acceptance test; change to `live` only after sandbox passes.
- `DIPAY_FEE_BY=customer` (default) or `merchant`.
- `DIPAY_QRIS_TYPE=qris` (default) or `qris_custom` only after merchant QRIS Custom activation is confirmed.

## Dipay integration

The merchant API contract uses `GET https://www.dipayuk.com/api/create`, `GET /status`, and API key query parameter `apikey`. Backend Biner endpoints are:

- `POST /api/dipay/invoices` — create QRIS invoice and store it in D1.
- `GET /api/dipay/invoices/:id/status` — refresh status for the authenticated invoice owner.
- `POST /api/dipay/callback` — verify `X-Dipay-Signature` as HMAC-SHA256 of the raw JSON body.

The callback URL is `https://biner.my.id/api/dipay/callback`. Live payment credits the saved IDR amount once only after signature, invoice ID, reference, amount, total, status, and sandbox mode match. Sandbox payments update the invoice status but never change production wallet balance or ledger. Legacy manual deposit requests remain supported through `POST /api/deposits`.

See [Dipay integration status and sandbox checklist](docs/DIPAY_INTEGRATION_STATUS.md) before enabling live mode.


## Persistent execution and session continuity

BINER work uses a persistent, evidence-based workflow. Every new session resumes from the latest checkpoint instead of repeating the same full ZIP inspection and repository audit.

Start here:
- [AI agent and contributor rules](AGENTS.md)
- [Persistent execution workflow](docs/EXECUTION_WORKFLOW.md)
- [Reference ZIP baseline manifest](docs/BASELINE_MANIFEST.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)

The reference ZIP is pinned by SHA-256. If the supplied archive hash is unchanged, its integrity audit is reused; only changed source, dependencies, configuration, migrations, and relevant evidence are rechecked. Gate status must be based on actual code, D1, tests, and deployment evidence, not on a plan or visual preview.
