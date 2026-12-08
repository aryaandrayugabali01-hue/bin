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

`wrangler.jsonc` targets the Biner Worker name and the existing `biner-db` D1 database UUID. It currently enables `workers_dev` and does not define a Biner custom-domain route. The D1 database exists and has all 20 migrations applied, but the Biner Worker and public hostname still need to be provisioned/assigned before production traffic or callbacks can be served.

The GitHub Actions workflow currently runs validation only. It does not deploy the Worker.

## Dipay integration

The current source has no Dipay payment integration. The QRIS MPM Issuer notification path is `/v1.0/qr/qr-mpm-notify`, but it is valid only if that is the product enabled for the account. The production callback URL cannot be finalized until Biner's public hostname and the enabled Dipay product are confirmed. See [docs/DIPAY_INTEGRATION_STATUS.md](docs/DIPAY_INTEGRATION_STATUS.md).
