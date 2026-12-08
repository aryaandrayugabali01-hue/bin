# Biner

BINER is a mobile-first digital-asset wallet and sandbox trading application built with Cloudflare Workers and D1. This repository is the Biner-branded continuation of source code copied from the private Nexus repository.

## Current status — 8 December 2026

- Source migration: Biner-branded source, tests, UI, assets, and independent Cloudflare configuration are in this repository.
- Database: the existing Cloudflare D1 database `biner-db` is initialized. All 20 migrations, through `0020_trade_balance_snapshot.sql`, are recorded as applied.
- Worker: the separate Cloudflare Worker `biner` is deployed and bound to `biner-db`. The Workers.dev subdomain is enabled at `https://biner.premiumdigital-id.workers.dev`. A Biner custom domain/zone has not been configured. External HTTP smoke testing remains unverified.
- Callback: `POST /api/dipay/callback` exists in fail-closed mode and returns HTTP 503; it cannot change balances while the provider contract is unverified.
- Trading: sandbox simulation only. Orders are not sent to a broker or exchange.
- Deposits: the inherited IDR flow still requires Admin approval before crediting the internal ledger. Automatic Dipay invoice/payment processing is not active.
- Dipay: the dashboard screenshot identifies the `dipayuk.com` API-key family, but its base URL, create-invoice schema, webhook payload, and production signature formula are still unknown. Keep credentials in Worker Secrets, not source code.

## Features

- WhatsApp number and password registration/login.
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

`wrangler.jsonc` targets Worker `biner`, the connected Cloudflare account, and the existing `biner-db` D1 UUID. The Worker has been uploaded and deployed with the `DB` binding, and `workers.dev` is enabled at `https://biner.premiumdigital-id.workers.dev`; preview URLs are disabled. No Biner custom-domain route is configured. Public HTTP end-to-end verification remains outstanding.

The GitHub Actions workflow runs validation only. The production Worker was uploaded separately through the Cloudflare account API; later GitHub pushes do not automatically deploy it.

No Cloudflare Worker Secrets are currently bound. Admin/Owner credential secrets and the Dipay API secret must be configured before those integrations can be used.

## Dipay integration

Automatic Dipay invoice creation and payment verification are not enabled. `POST /api/dipay/callback` currently runs fail-closed and returns HTTP 503 without changing the ledger. The temporary callback URL is `https://biner.premiumdigital-id.workers.dev/api/dipay/callback`; do not register it until the `dipayuk.com` API base URL, invoice endpoint, webhook schema, and production signature method are confirmed. See [docs/DIPAY_INTEGRATION_STATUS.md](docs/DIPAY_INTEGRATION_STATUS.md).
