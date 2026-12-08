# Biner

BINER is a mobile-first digital-asset wallet and sandbox trading application built with Cloudflare Workers and D1. This repository is the Biner-branded continuation of source code copied from the private Nexus repository.

## Current status — 9 December 2026

- Source migration: Biner-branded source, tests, UI, assets, and independent Cloudflare configuration are in this repository.
- Database: the existing Cloudflare D1 database `biner-db` is initialized. All 21 migrations, through `0021_google_auth_identities.sql`, are recorded as applied.
- Worker: Cloudflare Worker `biner` is deployed and bound to `biner-db`. Workers.dev URL: `https://biner.premiumdigital-id.workers.dev`. Production version 4 is deployed at 100% with the existing D1 binding.
- Domain: Cloudflare zone `biner.my.id` (ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`) is `active`. Custom Domain `biner.my.id` is enabled and attached to Worker `biner`; the zone has a proxied AAAA record `100::`. Assigned nameservers are `marty.ns.cloudflare.com` and `sharon.ns.cloudflare.com`.
- Callback: `POST /api/dipay/callback` acknowledges the dashboard connectivity payload `{ "event": "test" }` with HTTP 200 and no ledger/balance mutation. Payment notifications remain fail-closed with HTTP 503 until Dipay's production signature, invoice-reference, amount, and currency contract is verified.
- Trading: sandbox simulation only. Orders are not sent to a broker or exchange.
- Deposits: the current IDR flow still requires Admin approval. Automatic Dipay invoice/payment processing is not active.
- Dipay: owner supplied production and sandbox API keys. Neither key is confirmed installed as a Cloudflare Worker Secret. The dashboard's base URL, invoice schema, webhook payload, and production signature method remain unknown.

## Features

- WhatsApp number and password registration/login without invitation codes.
- Google OAuth registration/login using the verified Google account identity. Production Worker secrets are configured; see [Google Auth Setup](docs/GOOGLE_AUTH_SETUP.md) for the redirect URI and consent-screen testing state.
- Invitation-code records are retained for audit history only; all eight existing records are inactive and registration ignores legacy invite fields.
- Separate User, Admin, and Owner sessions and portals.
- Multi-asset wallet, append-only ledger, exchange, and simulated Long/Short trades.
- IDR deposit requests with receipt upload and Admin review.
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

The GitHub Actions workflow runs validation only. The Worker was deployed separately through the Cloudflare account API; GitHub pushes do not automatically deploy it.

The production API key and sandbox API key were provided by the owner but are not confirmed installed as Worker Secrets. Add them through Cloudflare Dashboard → Workers & Pages → `biner` → Settings → Variables and Secrets → Add → Secret. Use names `DIPAY_API_KEY` and `DIPAY_SANDBOX_API_KEY` respectively.

## Dipay integration

Automatic Dipay invoice creation and payment verification are not enabled. The callback URL configured for the custom hostname is `https://biner.my.id/api/dipay/callback`. Connectivity test events `{ "event": "test" }` are acknowledged with HTTP 200 and do not access or modify the ledger; payment callbacks remain fail-closed with HTTP 503 until the `dipayuk.com` API base URL, invoice endpoint, webhook schema, and production signature method are confirmed. See [docs/DIPAY_INTEGRATION_STATUS.md](docs/DIPAY_INTEGRATION_STATUS.md).
