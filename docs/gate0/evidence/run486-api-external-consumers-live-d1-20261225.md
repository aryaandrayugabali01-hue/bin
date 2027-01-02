# Run 486 — API consumers, production D1, and market source recheck

**Timestamp:** 2026-12-25T02:32:09+07:00 (UTC 2026-12-24T19:32:09Z)  
**Mode:** Cloudflare control-plane GET, D1 SELECT/PRAGMA only, GitHub read-only inspection, aggregate Workers Observability query, audit-branch documentation.

## Authority package
- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original filename: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Archive entries: 65; ZIP integrity: PASS (unzip -t, no CRC errors).
- BOS 19 December override remains in force: non-cash Koin, PROBABILITY only, Global 50.00%, stake 100.00–50,000.00 Koin, profit component 0.85–0.95 step 0.01, total return 1.85x–1.95x including stake, Top Up disabled.

## Repository and deployment identity
- Repository: aryaandrayugabali01-hue/bin
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711
- Audit branch before this run: audit/gate0-v11 at 68c215528628e38a40f64f4deeb17066a9522050
- Worker: biner, active version v89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b
- Deployment: f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z, 100% traffic.
- Deployed source commit: 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f
- D1 binding: DB → biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## API source inventory
Deployed-v89 source:
- src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e at commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f.
- src/koin-engine.js blob 4affc928b4700af7db2c58a5f0486c3e5c7fb45f at the same commit.
- src/ui.js blob 851cf271f31aa8fbd5b17cbb80eb60ef197c5c65 at the same commit.
- Current-main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4; src/ui.js blob bb73f7d4692acde9a56854ede8ba950310c8e3b9.

Member Koin routes: GET /api/koin/policy; GET /api/koin/account; POST /api/koin/rounds; GET /api/koin/rounds; GET /api/koin/rounds/{uuid}; GET /api/koin/ledger.

Admin Koin routes: GET /api/admin/koin/overview; GET /api/admin/koin/policies; POST /api/admin/koin/policies/global; POST /api/admin/koin/policies/per-user; POST /api/admin/koin/pause; POST /api/admin/koin/accounts/{uuid}/provision; GET /api/admin/koin/accounts/{uuid}; GET /api/admin/koin/audit. GET /api/admin/koin/batches returns 410 LEGACY_FEATURE_DISABLED.

Legacy finance route guard: POST /api/dipay/invoices, POST /api/dipay/callback, GET /api/dipay/invoices/{uuid}/status and old wallet/deposit/withdrawal/exchange/trading/MOU routes are intercepted before former handlers and return 410 LEGACY_FEATURE_DISABLED. Plain GET /api/market returns a general legacy snapshot; symbol/rates query variants are blocked. It is not the Koin Market Reference API.

Member round and ledger handlers bind to the authenticated session-derived user.id. Admin handlers check role but deployed v89 has no Admin–Member assignment predicate. Current-main shared src/ui.js still contains legacy call-site strings in the old UI block at lines 5372–5374 and 5493–5495; these do not establish active Koin Top Up and are blocked by the legacy route guard. External HTTP consumer identity and legacy callback ownership remain BELUM DIKETAHUI.

## Aggregate request telemetry
Cloudflare Workers Observability aggregate, 24-hour window ending 2026-12-24T19:32:09Z, grouped by path/method/status. No IP, cookie, user-agent or personal-record fields were queried or included.
- GET /api/market → 200: 34 requests.
- GET /api/notifications → 200: 27 requests.
- GET /api/auth/me → 200: 24 requests; 401: 23 requests.
- GET /api/owner/login → 401: 11 requests.
- GET /api/admin/login → 401: 11 requests.
- GET /api/health and GET /api/config returned 200 in the observed window.
- No Koin/Dipay path appeared in the top-200 grouped API routes; this does not prove zero requests.
- One GET /api/ event returned 500; the error template was not exposed in the returned event object, so cause is BELUM DIKETAHUI.
Route aggregates show request activity, not caller identity. GET /api/market activity is not proof of Koin Market Reference use.

## Actual production D1 schema
- Latest applied migration: 0028_winrate_multiplier_contract.sql, applied_at 2026-12-15T04:30:11Z.
- 24 application tables plus sqlite_sequence and _cf_KV internal tables.
- users: 12 rows (1 active Admin, 11 User, 0 Owner); owner_guard: 0 rows.
- users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches each contain 0 rows.
- Actual koin_rounds.symbol CHECK allows only XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc and XAGUSD.vxc. Canonical symbols are not accepted by the live schema.
- Live stake trigger enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin); migration 0032 changes the maximum to 5,000,000 cents.
- Live koin_round_probability_only rejects BATCH_QUOTA round inserts and client-provided payout fields. Live koin_policy_config_only_winrate rejects BATCH_QUOTA policy inserts.
- koin_policy_batches has only koin_policy_batches_no_delete; no INSERT or UPDATE trigger exists. Migration 0033 adds both write guards and is not live.
- Main migrations 0030 canonical symbols, 0031 Global 50.00% seed, 0032 50,000 cap and 0033 batch write retirement are pending because production remains at 0028. Migration 0029 is a no-op SELECT 1.
D1 SELECT/PRAGMA metadata: rows_written=0; changed_db=false. No DDL, DML or migration executed.

## Main versus deployed-v89 pause parity
Current-main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 has the atomic round-acceptance predicate at lines 193–200: INSERT ... SELECT requires the singleton policy-control row to exist and is_paused=0 in the same statement. Deployed-v89 src/koin-engine.js blob 4affc928b4700af7db2c58a5f0486c3e5c7fb45f has the earlier insert path and lacks that predicate. PR #103 is closed/unmerged as redundant because the fix is already in current main; do not cherry-pick. Production parity remains open until a reviewed release candidate is accepted.

## Market Reference source findings
Current-main src/ui.js renders the four approved symbols as placeholders at lines 5068 and 5079–5094; no Koin-specific market-data request was found in the Member Arena. Current-main src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43 is a general legacy module, not the Koin reference feed. Provider chain: Kraken → Binance → CoinGecko. Chart support: PAXG, BTC, ETH, BNB, SOL, XRP and GOLD; GOLD is a PAXG proxy, not XAU/USD; EUR/USD is unsupported. Timeframes: 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent. General ticker/chart cache is 5 seconds with stale fallback up to 60 seconds. Provider entitlements, attribution and external-display rights remain BELUM DIKETAHUI.

## Public baseline capture
Cloudflare Browser Rendering POST /content for https://biner.my.id/ returned HTTP 429, error code 2001, Ray ID a6f1ffed8e3bf70b-DFW, Retry-After 16,392 seconds. This is a Browser Rendering API rate limit, not origin downtime. No screenshot or same-viewport comparison was produced.
Aggregate telemetry observed 200 responses for /, /privacy, /terms, /privacy-policy, /terms-of-service, /admin, /admin/login, /owner and /owner/login. /favicon.svg returned 301; /favicon.ico and /robots.txt returned 404. These are telemetry observations, not deterministic smoke tests.

## QA and review
- Main CI run 51418185764: validate PASS, 422/422 tests, production deploy SKIPPED.
- PR #170 exact-head CI 51587208446: validate PASS, 477/477 tests; isolated restore 51587199599 PASS; production deploy SKIPPED. PR remains Draft/unmerged; formal review submissions and inline threads are empty.
- PR #171 exact-head CI 51634650716: validate PASS, 426/426 tests; production deploy SKIPPED. PR remains Draft/unmerged.
- One observed GET /api/ 500 remains unclassified; no PII-bearing telemetry fields were read.

## Gate 0 result
Gate 0 remains NO-GO: public visual baseline, frontend derived-state/Admin mapping, external caller identity, production schema parity, Owner/auth_epoch/assignment parity, Koin Market Reference feed/entitlements/freshness, and rollback/live acceptance evidence remain incomplete.

No public page, Worker version, Worker setting, D1 schema/data, balance, ledger, round, settlement, user, Owner, domain, binding, secret value or traffic was changed.
