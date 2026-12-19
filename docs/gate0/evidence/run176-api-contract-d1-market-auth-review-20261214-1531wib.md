# Run 176 — API contract, D1 schema, Market Reference and Owner security evidence

Timestamp: 2026-12-14T15:31:33+07:00 (Asia/Jakarta)
Authority: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
Package SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## Package integrity
- SHA-256 exact match.
- unzip -t: PASS.
- MANIFEST.json: 64 declared files, 64 verified byte lengths and SHA-256 values, 0 errors.

## Repository and production identity
- Repository: aryaandrayugabali01-hue/bin.
- Main: 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660.
- Existing audit branch: audit/gate0-v11.
- Worker: biner, version 74, ID f6cf84d8-7be2-415f-8a84-3b16fd232206, deployment de6a0a11-a099-4822-ad9d-3cd319a75841, 100% traffic.
- Domain: https://biner.my.id.
- D1 binding: DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Deployed source commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f has identical src/index.js, src/ui.js and src/market-data.js blob hashes to current main.

## D1 read-only queries
Seven D1 Studio SELECT steps were run:
1. sqlite_master table list: 21 rows.
2. d1_migrations: 22 rows, latest 0022_dipay_qris_invoices.sql.
3. users grouped by role/status: Admin 1 ACTIVE, Member 3 ACTIVE.
4. owner_guard count: 0.
5. wallets grouped by asset: 18 rows total, three per BTC/ETH/HT/IDR/TEST/USDT; all available/locked sums zero.
6. ledger/positions/user_notifications counts: 0 each.
7. Koin/round/reservation/policy/outcome table-name search: 0 rows.
Additional aggregate: Google-linked identities are Admin 0, Member 3.
Time Travel bookmark GET: 0000031e-00000000-00005141-501b7603bec94dfdc7ca96c6fd14ae74.
All SELECT results report rowsWritten=0; changed_db=false. No restore or mutation was performed.

## API source audit
Source files: src/index.js blob 7223896e43dfb229afc0d0d1e7d84a41874dbd18; src/ui.js blob bd414ee9187e4690a13b92da92634bc5d75a82a8; src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43.
- Public health/config/market, Member auth/profile/notifications, Admin and Owner control routes were enumerated in API_INVENTORY.md.
- Legacy wallet, deposit, withdrawal, exchange, trading, Dipay, MOU and legacy admin financial routes are retired with HTTP 410 LEGACY_FEATURE_DISABLED.
- No /api/koin, Koin balance/ledger, round, reservation, outcome, settlement, statistics or Admin Winrate API exists on main.
- Current UI has Koin preview controls but no /api/koin call.
- Common error envelope: {ok:false,error:{code,message}}. Default fail status is 400/BAD_REQUEST; uncaught errors map to status or 500/REQUEST_FAILED.
- Auth rate limits use eight failed attempts in 900 seconds; registration keyed by IP, Member login by IP+identifier, control login by IP. No general API limiter or Koin idempotency contract exists.
- No Access-Control-Allow-Origin header or explicit OPTIONS route was found. UI uses same-origin requests with credentials included.

## Market Reference audit
- Legacy providers: Kraken, Binance, CoinGecko. Ticker cache 5 seconds, stale fallback up to 60 seconds, timeout 5 seconds. Chart helper uses Binance then Kraken, 5-second cache, 7-second timeout.
- Legacy Gold uses PAXG proxy; EUR/USD and 30m are unsupported.
- Koin Arena remains a static SVG placeholder and does not fetch the legacy market endpoint. Required Koin symbols/timeframes are not integrated and market data is not used for outcomes.

## Independent Owner security review
PR #51 exact head 26f7988d703a1c1d80f547a6013278b84db911d4 remains OPEN/unmerged. Exact-head CI #874 passed check and 339/339 tests; deploy skipped. Independent review returned two P2 findings:
1. src/ui.js:3373 auto-solves a public 20-bit proof-of-work; it is compute friction, not an independent identity factor for privileged retries.
2. src/index.js:356 validates bootstrap key format but cannot prove CSPRNG provenance. Production BINER_BOOTSTRAP_KEY, OWNER_USERNAME and OWNER_PASSWORD bindings are absent.
The candidate Owner guard/session changes remain unmerged and undeployed. No production secret values were read.

## Change boundary
Public pages/auth pages: unchanged.
Production Worker: unchanged.
Production D1 schema/data: unchanged.
Balances, ledger, rounds, settlements, users, sessions: unchanged.
Secrets: unchanged.
rows_written=0; changed_db=false.

## Decision
Gate 0 remains NO-GO. Critical Koin schema/API/outcome/ledger implementation, Owner provisioning/identity assurance, public visual baseline provenance, external consumer attribution, native D1 restore and production rollback acceptance remain unresolved.
