# Biner

BINER is a mobile-first digital-asset wallet and sandbox trading application built with Cloudflare Workers and D1. This repository is the Biner-branded continuation of source code copied from the private Nexus repository.

## Current status

- Source migration: copied and rebranded in this repository.
- Production: not deployed. Biner-specific Worker, D1 database, domain, and secrets still need to be configured.
- Trading: sandbox simulation only. Orders are not sent to a broker or exchange.
- Deposits: the inherited flow records deposit requests and requires Admin approval before crediting the internal ledger. No external payment gateway is active yet.
- Dipay: integration is pending confirmation of the exact Dipay product, credential set, request schema, and callback-signature mechanism. Provider credentials must be stored as Worker Secrets, never committed to this repository.

## Features

- WhatsApp number and password registration/login.
- Separate User, Admin, and Owner sessions and portals.
- Multi-asset wallet, append-only ledger, exchange, and simulated Long/Short trades.
- IDR deposit requests with receipt upload and Admin review.
- IDR withdrawal requests with internal balance locking; bank payout remains manual.
- Trade settlement queue, audit logs, notifications, and owner controls.
- D1 migrations and automated regression tests.

## Stack and structure

- Worker: src/index.js and src/ui.js
- Supporting modules: src/market-data.js, src/mou-template.js, src/trade-quote.js
- Static assets: public/
- Database migrations: migrations/
- Tests: tests/

## Local setup

Requirements: Node.js 20+ and npm. Run npm install, copy .dev.vars.example to .dev.vars, then run npm run db:local and npm run dev.

Set unique local credentials in .dev.vars. Production Admin and Owner credentials belong in Worker Secrets: ADMIN_USERNAME, ADMIN_PASSWORD, OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY (legacy bootstrap fallback only).

Open `/admin/login` with the local Admin credentials or `/owner/login` with the local Owner credentials. The first successful login provisions that role's internal control account in the local D1 database. Admin and Owner remain separate portals and sessions.

Run npm run check and npm test to validate the source.

## Cloudflare configuration

wrangler.jsonc is detached from the original Nexus production Worker, database, account ID, and domain. It uses a Biner Worker name and a placeholder D1 identifier for local development only. Before deployment, provision Biner-specific infrastructure, replace the placeholder database ID, and configure Biner's domain and Worker Secrets.

The GitHub Actions workflow currently runs validation only. Production deployment is inactive until Biner-specific infrastructure is configured.

## Dipay integration

The current source has no Dipay payment integration. The callback endpoint path will be documented after the correct Dipay payment product and callback verification scheme are confirmed. The callback URL host also depends on Biner's production domain, which is not configured yet.
