# Run 189 — Live Cloudflare, D1 and Member source snapshot

**Timestamp Asia/Jakarta:** 2026-12-15T01:08:57.038+07:00

## Authoritative package
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS; manifest: 64/64 file SHA-256 and size checks PASS.

## GitHub and release identity
- Repository `aryaandrayugabali01-hue/bin`; current main `fefb0ed4431aa173a57d5ac056f73456219f48c6`.
- Worker v78 deployed by main workflow #1014 / run `49353711980` from commit `cf1d55440356a43f84a80813817e36593dce071a`; deploy succeeded. Current main documentation checkpoint workflow #1015 / run `49354031801` passed validation and skipped deployment.
- Main branch protection=false; repository rulesets list empty. Deployment workflow deploys runtime-affecting main pushes and allows main workflow_dispatch; no environment approval gate is defined.
- Audit branch `audit/gate0-v11`; screenshot rename commit `c6f733dfb17b3664a551b4a716948f6ea88ab09c`. PR #60 draft/open; PR #62 draft/open/no reviews; PR #67 converted to draft.

## Cloudflare Worker and domain
- Worker `biner`; active deployment `95ad55a9-1b2e-457f-9d81-8324a861a312`; active version 78 / `58a582fe-4618-42bc-af7e-71df975fc125`; 100% traffic; deployment created `2026-12-14T17:56:32.404644Z`.
- Custom domain `biner.my.id`, service `biner`, environment `production`, enabled=true; zone ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; compatibility date `2026-11-16`; `nodejs_compat`.
- Secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner secret binding name appears. Values were not read. Version metadata has no `workers/commit_sha` annotation.

## Public and API smoke
- `GET /`: HTTP 200, title `Biner | BINER`.
- Screenshot: `docs/gate0/evidence/public-root-v78-1440x900-20261215.jpg`; JPEG 176,334 bytes; viewport 1440×900; deviceScaleFactor 1; full page; SHA-256 `c2b7523f0cb64d3089b5b7f6f875855a1faea3cbd7ccbfa1fb6cbbae06157f77`.
- `GET /privacy-policy`: HTTP 200. `GET /api/health`: HTTP 200; database=true; KOIN_PREVIEW; realExecution=false; legacyFeatures=DISABLED; Koin engine and Admin Winrate NOT_CONFIGURED.
- `GET /api/config`: HTTP 200; initial provisioning 0 / ADMIN_MANUAL; min/max 100/50,000; precision 2; rounds disabled; durations 15/30/45/60/300; GLOBAL/PER_USER NOT_CONFIGURED.
- Other routes were not fully refreshed because Browser Rendering returned HTTP 429. Source contract: root/index/admin/owner/auth shells; privacy and terms aliases; manifest; favicon redirect; bundled assets; MOU 410; unknown routes 404. Do not claim untested v78 live status.
- Public root metadata/footer still describes digital-asset wallet/trading/transaction services. This is recorded as frozen public-copy risk; no public source changed.

## Production D1 — SELECT only
- Size 319,488 bytes; 19 application tables (20 sqlite_master tables including Cloudflare `_cf_KV`), 23 indexes, 15 triggers.
- 22 applied migrations, latest `0022_dipay_qris_invoices.sql`.
- Aggregates: 1 ACTIVE Admin, 3 ACTIVE Member, 0 Owner; `owner_guard` 0 rows; `ledger` 0; `positions` 0; `user_notifications` 0; `system_control.is_paused=0`.
- Legacy wallets: 18 rows, 3 each BTC/ETH/HT/IDR/TEST/USDT; all available/locked units zero. Wallets store integer `available_units` and `locked_units`. Migration 0010's historical USDT example uses 10^8 units per USDT; this is not a Koin scale.
- Legacy ledger stores integer available/locked deltas, has unique user/idempotency key and no-update/no-delete triggers. Legacy positions are OPEN/CLOSED LONG/SHORT. `idempotency_requests` uses user/operation/key and PROCESSING/COMPLETED states.
- No Koin balance, ledger, reservation, round, policy or outcome schema. Koin unit scale, reservation/debit, atomic settlement and recovery semantics remain BELUM DIKETAHUI.
- Time Travel bookmark GET succeeded: `0000033d-00000000-00005141-1d21b8ed4cdb5fc2f419c08e485ae1ca`; this is not restore verification.
- Every D1 query was SELECT only; `rows_written=0`; `changed_db=false`.

## Owner / CSRF
- Active Worker v78 has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names.
- D1 has 0 Owner users and 0 owner_guard rows. Active `currentUser()` validates session token hash, expiry and ACTIVE status but does not check owner_guard for Owner sessions.
- Active bundle lacks `CROSS_ORIGIN_FORBIDDEN`, `BOOTSTRAP_KEY_CONFIGURATION_INVALID`, `OWNER_CREDENTIAL_CONFIGURATION_INVALID`, and `OWNER_SESSION_CONSUME_FAILED` candidate markers. PR #62 remediation remains draft/unmerged; CI #967 passed 303/303 but review list is empty.

## Member frontend and Market Reference
- Nine renderer functions are present in `src/ui.js`; Koin screens render placeholders and call no Koin API. Bottom nav order is Home → Arena → Log → Profil.
- Current Koin symbols are `.vxc` instruments rather than BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Koin Arena has no required 1m/5m/15m/30m/1H timeframe selector or live market fetch.
- Arena preview and confirm use separate modal templates. Log includes Top Up tab and a “Pratinjau Detail Top Up” route, not an inert disabled `Segera Hadir` placeholder.
- Generic legacy market providers are Kraken → Binance → CoinGecko; bases PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; Gold uses PAXG proxy; no EUR/USD; no 30m interval. Koin Arena does not call this provider.

## Decision
**GATE 0 NO-GO.** API/DB/Auth/Owner/CSRF/Outcome/Market/Public baseline/restore/release-control blockers remain. No production writes, migrations, provisioning, round, ledger, settlement, or deployment were performed.


## Run 189 correction — v79 runtime attribution and screenshot artifact integrity (2026-12-15T01:16:13.355+07:00)

- Main advanced to `38c5998dcdb11eb49f3b150d4f19836ef637239c`; existing workflow #1028 deployed Worker v79 at `2026-12-14T18:08:22Z`. The live `/api/market` snapshot timestamp `2026-12-14T18:09:16.663Z` therefore belongs to v79, not v78.
- Valid accepted public screenshot is now `docs/gate0/evidence/public-root-v79-1440x900-viewport-20261215.jpg`, 14,933 bytes, SHA-256 `cbb16be1be9bb6105c13214e6ea332cec617ec2aff973c7d86645c645c23b6e9`; its stored GitHub blob was re-read and verified. Earlier v78/v79 full-page and v79 quality18 screenshot artifacts were truncated and removed; earlier hash/size claims for those artifacts are invalid.
- The valid v79 screenshot is a quality-2 JPEG due the GitHub binary payload limit; viewport/device settings are 1440×900 / DPR1. No prior valid same-viewport baseline exists, so visual diff remains not run.


## Run 189 correction — authoritative v79 deployment identifiers (2026-12-15T01:17:51.656+07:00)

- Fresh Cloudflare deployment listing supersedes earlier mistyped IDs: deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`; version number 79; traffic 100%; created `2026-12-14T18:08:22.110488Z`.
- Main commit `38c5998dcdb11eb49f3b150d4f19836ef637239c`, workflow #1028, remains the deployment source correlation. Earlier v79 deployment/version IDs written in this run are superseded by the exact IDs above.
