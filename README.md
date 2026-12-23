# BINER Member v1.1

BINER is a mobile-first Member, Admin, and Owner application running on the existing Cloudflare Worker and D1 database. The product combines a closed-loop Koin round engine, a 12-symbol Market Reference, and paid Member Koin Top Up through QRIS Dipay.

**Repository:** https://github.com/aryaandrayugabali01-hue/bin  
**Production domain:** https://biner.my.id  
**Worker:** `biner` · **D1:** `biner-db` · **binding:** `DB`

## Current product authority

The current execution reference archive is `BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`, SHA-256:

`e1194d621f1ad96e9220086e3949d8652acd198f77aa28d5f2460cfbd7641934`

The ZIP contains the immutable 11 December baseline (64/64 files in its embedded manifest independently verified) plus the dated `00_ACUAN_TERKINI/` addenda and changelogs. **Archive filename and internal document revision metadata differ:** the 24 December status document labels itself package revision 7 and bases itself on Revisi 6; the acceptance checklist and RBAC logic note retain Revisi 6 labels. Treat the dated 24 December status and current-scope documents as the highest authority for the decisions they explicitly update. Do not infer that every historical file was rewritten as Revisi 8.

Later explicit BOS decisions supersede an earlier package rule only for the scope they change. In particular, the BOS decision dated **22 December 2026** enables paid Member Koin Top Up through QRIS Dipay. This decision supersedes the earlier disabled/placeholder Top Up rule in the reference package and older repository documentation. The payment feature is a Koin-specific flow; it does not restore the retired legacy IDR wallet, deposit/withdrawal, exchange, or trading modules.

Use source code, migrations, and test results as implementation evidence. Product documentation or a visible UI alone does not prove that a feature is operational.

## Active product rules

- A new Member starts with **0.00 Koin**.
- Member Koin can be credited through **Admin manual provisioning** or **verified paid Top Up through QRIS Dipay**.
- The QRIS invoice amount is calculated server-side under the Top Up conversion rule in the active product authority. The conversion factor is backend-only and is not shown in Member balance, market rows, or game screens; the invoice shows the payable nominal amount.
- Koin is an internal, non-transferable game balance. It cannot be withdrawn, redeemed for cash, transferred between users, or exchanged for an external asset.
- Koin precision is **0.00**. Round stake minimum is **100.00 Koin** and maximum is **50,000.00 Koin**.
- Product durations are **15, 30, 45, 60, and 300 seconds**. Runtime acceptance currently permits only 15s/30s/45s/60s; 300 seconds remains blocked until Hybrid Resolution Feed acceptance.
- Initial Admin Winrate Global is **50.00%**. Admin can set Global Winrate and active, verified Per User overrides from 0.00% to 100.00%.
- Outcome distribution for 15s, 30s, 45s, and 60s is **PROBABILITY only** using the effective Winrate policy. `BATCH_QUOTA` is retired.
- On MENANG, the system selects a total multiplier from **1.85x through 1.95x inclusive**, in 0.01x increments. The multiplier includes the original stake; profit is 0.85x–0.95x of the stake. On KALAH, the round returns 0 Koin.
- The multiplier is system-controlled. It is not an Admin setting and cannot be supplied by the Member.
- Every round must retain its immutable policy and payout snapshot. Mutations, settlement, Top Up credits, and Admin provisioning must be idempotent and auditable.
- Real-money trading execution is disabled. Market Reference is not the settlement source for 15s/30s/45s/60s outcomes.

## Final Market Symbol Master — 12 symbols

The canonical list and order are fixed. Do not use legacy aliases, slash-delimited pairs, or broker suffixes such as `.vxc`.

| # | Symbol | Category | Market Reference provider |
|---:|---|---|---|
| 1 | `XAGUSD` | Metals | Biquote |
| 2 | `XAUUSD` | Metals | Biquote |
| 3 | `AUDUSD` | Forex Majors | Biquote |
| 4 | `EURUSD` | Forex Majors | Biquote |
| 5 | `GBPUSD` | Forex Majors | Biquote |
| 6 | `NZDUSD` | Forex Majors | Biquote |
| 7 | `BCHUSD` | Crypto | Biquote |
| 8 | `BTCEUR` | Crypto | Kraken Spot, exact pair `XBT/EUR` |
| 9 | `BTCUSD` | Crypto | Biquote |
| 10 | `DOGEUSD` | Crypto | Biquote |
| 11 | `ETHUSD` | Crypto | Biquote |
| 12 | `LTCUSD` | Crypto | Biquote |

Composition: **2 Metals, 4 Forex Majors, 6 Crypto**.

Provider boundaries:

- **Biquote** is the Market Reference provider for the 11 symbols other than BTCEUR. Provider-native symbol mapping, live status, Bid/Ask/Mid, spread, source, UTC event timestamp, market state, tick size, and OHLC availability must be verified at runtime.
- **Kraken Spot** is used for BTCEUR through the exact `XBT/EUR` pair. The pair key must be verified through Kraken `AssetPairs`; the implementation must not invent Bid/Ask when only last-trade data is available.
- **Frankfurter** supplies date-matched daily FX reference rates for backend normalization of Market Reference display values only. This is not an instrument feed or a 5-minute resolution source. A rate older than 72 hours is stale.
- **TradingView** is a visual widget only. It is not a source of server-side outcome decisions.

Market Reference symbols and prices are visual references only. Endpoint: `GET /api/koin/market-reference`. The current module and Member UI expose quotes and reference candles. Market Reference must remain separate from outcome resolution. The 5-minute Hybrid mode requires its own server-side Resolution Feed, same-source P0/P1 evidence, fresh timestamps, and the inclusive 2.00-pip decision rule. The 5-minute outcome path remains **NO-GO per symbol** until provider runtime evidence and acceptance pass. Stale data, source changes, disconnects, or provider errors must lead to pending/reconciliation, not an invented outcome or automatic refund.

## Member Koin Top Up — QRIS Dipay

The approved flow is:

1. Member creates a Top Up invoice from the Member Koin area.
2. Worker creates a QRIS invoice with Dipay and stores the provider reference, invoice ID, amount, fee, QRIS payload/image, expiry, sandbox flag, and idempotency key in `koin_topup_orders`.
3. Member pays the displayed QRIS invoice. The browser redirect or a client-side status is not proof of payment.
4. Worker verifies the payment through the authenticated Dipay status API or the signed callback.
5. A verified **LIVE** payment credits the Koin account and immutable `koin_ledger` entry with event `TOPUP_CREDIT`. Duplicate callbacks or retries must not credit Koin twice.
6. A **SANDBOX** payment is recorded for testing and must never credit production Koin.

Current implementation contract:

| Item | Value |
|---|---|
| Member invoice create/list | `POST /api/koin/topups`, `GET /api/koin/topups` |
| Member invoice status | `GET /api/koin/topups/{id}/status` |
| Dipay callback | `POST /api/dipay/callback` |
| Production callback URL | `https://biner.my.id/api/dipay/callback` |
| QA callback URL | `https://biner-qa.premiumdigital-id.workers.dev/api/dipay/callback` |
| Callback origin | Constructed from the Worker host receiving the invoice request |
| Top Up conversion | Backend-only; invoice displays the payable nominal amount |
| Minimum Top Up | **BELUM DIKETAHUI**; must be explicitly approved before invoice creation |
| Required runtime variable | `DIPAY_MIN_TOPUP_KOIN`; no default value is permitted |
| Top Up schema migration | `migrations/0041_koin_topup_qris.sql` |
| Top Up service | `src/koin-topup.js` |
| Member UI | `src/ui.js` |
| Regression tests | `tests/koin-topup.test.mjs` |

Worker configuration:

- `DIPAY_MODE`: `sandbox` or `live`.
- `DIPAY_SANDBOX_API_KEY`: sandbox credential stored as a Worker Secret.
- `DIPAY_API_KEY`: live credential stored as a Worker Secret.
- `DIPAY_MIN_TOPUP_KOIN`: explicit product minimum, numeric Koin amount. Keep unset until BOS approves the minimum; absence must keep invoice creation disabled/fail-closed.
- Optional settings: `DIPAY_FEE_BY` (`customer` or `merchant`) and `DIPAY_QRIS_TYPE` (`qris` or `qris_custom`).

Keep sandbox and live credentials separate. Never put API keys in source, README, browser code, or client-visible configuration. The `/api/config` Top Up readiness flag requires the migration table, mode-specific key, and explicit `DIPAY_MIN_TOPUP_KOIN` configuration; it is a configuration check, not proof of a successful live payment. Live readiness requires end-to-end payment and callback evidence.

## Implementation status on the current audit branch

The following are present in the audited source branch:

- `src/koin-engine.js` exports an immutable `SUPPORTED_KOIN_SYMBOLS` list containing the exact 12 canonical symbols, and the round validator uses that list.
- `src/market-reference.js` maps the 12 symbols to Biquote/Kraken and marks its result as display-only and not eligible for the round resolver.
- `src/index.js` routes the Market Reference API, authenticated Koin Top Up API, and Dipay callback.
- `src/koin-topup.js` creates invoices, validates provider response/payment fields, verifies the callback HMAC, separates sandbox/live behavior, and credits the Koin account/ledger after verified live payment.
- `migrations/0041_koin_topup_qris.sql` adds the Top Up order table and `TOPUP_CREDIT` ledger event while rebuilding the immutable-ledger triggers.
- Member UI includes the Top Up invoice, QR image, status check, and history views.
- The repository contains Market Reference, Koin engine, and Koin Top Up regression tests.

The following are **not yet proven by the source snapshot alone**:

- Successful live invoice creation, QRIS payment, callback delivery, and exactly-once Koin credit against the real Dipay account.
- Production application of migration 0041 and the resulting production D1 schema.
- Runtime availability, tick-size/spread correctness, timestamp freshness, and candles for all 12 symbols from their real providers.
- Per-symbol acceptance of the 5-minute Resolution Feed.
- A current green CI result for the latest audit-branch HEAD.
- Production release acceptance, backup/restore evidence, and Worker rollback rehearsal.

Latest audit branch at the time of this README update:
`qa/gate0-owner-assignment-auth-merge-20261222-run6`

Latest observed branch HEAD before this README commit:
`64123f8f12b425d7977ad1902c2fc4fdef44db48`

The active QA candidate is branch `qa/d1-direct-test-20261224`, tracked in draft PR #168. The branch is not merged to `main`; its workflow results must be checked against the exact current HEAD. No production deployment is implied by this README update.

## Target: make the application usable

The current QA branch does not have a product-approved minimum Top Up configured, so QRIS invoice creation intentionally remains closed until `DIPAY_MIN_TOPUP_KOIN` is set from a BOS decision. The QA environment also lacks the sandbox API key, so it cannot yet prove a provider-issued invoice or callback credit path.

The shortest safe path to Member-ready production is:

1. **Finish local verification.** Run source packing, syntax checks, all tests, and apply migrations through 0041 to a clean local D1. Confirm the Koin engine, Admin Winrate, assignment scope, Owner controls, Top Up ledger, and recovery invariants.
2. **Complete provider acceptance.** Run sandbox invoice creation, QRIS display, payment status, signed callback, duplicate callback, amount/reference mismatch, expiry, timeout, and reconciliation tests. Confirm that sandbox never credits production Koin. Run live Dipay acceptance only after the live credential and callback are approved. Verify all 12 Market Reference provider mappings and failure/freshness states. Keep 5m disabled until its separate resolution acceptance passes.
3. **Prepare production safely.** Re-read the actual production D1 migration head, take and verify a restorable backup, rehearse Worker rollback, confirm the correct migration order through 0041, and configure mode-specific Dipay Worker Secrets. Do not infer that a migration or secret is active from repository source.
4. **Run release gates and deploy.** Gate 0 must be explicitly GO, regression/CI must be green on the exact release commit, Owner/Admin/Member acceptance must pass, and the production change must have an approved reference. Deploy only through the repository's controlled release workflow.
5. **Complete live acceptance.** Verify Member register/login, initial zero Koin, Admin assignment and provisioning, Member QRIS Top Up with one-time ledger credit, round lifecycle/settlement/recovery, 12-symbol Market Reference, Owner Pause/Resume, health/config response, and mobile/desktop UI on the actual production Worker.

**Member-ready acceptance target:** a Member can register/login, see the correct 12-symbol catalogue, create and pay a QRIS Top Up, receive Koin exactly once after verified LIVE payment, see the ledger/history, and use only the round durations and symbols whose server-side readiness gates have passed. Admin and Owner controls must enforce their server-side permissions. No feature is considered production-ready from a visible button or config flag alone.

## Runtime and release boundaries

- Runtime: Cloudflare Workers with D1.
- Worker: `biner`.
- Database: existing D1 `biner-db`, binding `DB`.
- Domain: `biner.my.id`.
- Worker entry: `src/index.js`; application UI: `src/ui.js`.
- Migrations: `migrations/`; tests: `tests/`.
- Use the existing repository, Worker, D1 database, bindings, domain, and identity source. Do not create parallel infrastructure.
- The latest production snapshot recorded in the execution checkpoint is dated **19 December 2026**: Worker version 89 at 100% traffic and D1 migration head 0028. This is historical evidence, not a live re-query on the date of this README update. Migration 0041 is not proven applied to production; re-check the current live state before release.
- The GitHub Actions workflow `.github/workflows/deploy.yml` validates PR/push workflows and uses a separately authorized `workflow_dispatch` release path. Production release requires the exact audit commit containing `GATE0_DECISION: GO`, verified D1 backup/restore evidence, Worker rollback evidence, migration approval, Worker deployment approval, and a change reference.
- A passing CI job is not production acceptance. Verify the actual Worker version, traffic allocation, D1 migration head, and end-to-end live behavior separately.

## Stack and local development

Requirements: Node.js 20+ and npm.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run dev
```

Use unique local-only credentials in `.dev.vars`. Production Admin/Owner credentials and Dipay API keys belong in Worker Secrets. The separate control portals are `/admin/login` and `/owner/login`. `BINER_BOOTSTRAP_KEY` is a legacy, one-time bootstrap credential only; it is not a normal Owner login flow and should be rotated/removed after Owner initialization. Keep bootstrap and payment credentials server-side.

Validate:

```sh
npm run source:pack
npm run check
npm test
```

Use local D1 for migration and regression work. Do not run `npm run db:remote` as routine application validation. Remote migration, production data changes, and Worker deployment require the controlled release process described above.

## Project references

- [Agent and contributor rules](AGENTS.md)
- [Persistent execution workflow](docs/EXECUTION_WORKFLOW.md)
- [Reference ZIP baseline manifest](docs/BASELINE_MANIFEST.md)
- [Current execution checkpoint](docs/BINER_EXECUTION_STATE.md)
- [Historical legacy feature retirement record](docs/LEGACY_FEATURE_RETIREMENT.md)
- [Product amendment — 15 December 2026](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md)
- [Product clarification — 19 December 2026](docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md)

Historical legacy retirement documents describe the retired wallet/deposit/withdrawal/trading product. For the later approved Koin-only QRIS Dipay Top Up flow, this README and the corresponding current source/migration/tests take precedence.
