# Run 611 — Market runtime quote and upstream entitlement recheck

**Task ID:** G0-611-MARKET-RUNTIME-QUOTE-AND-UPSTREAM-ENTITLEMENT-RECHECK-001  
**Timestamp:** 2026-12-29T21:25:19+07:00 Asia/Jakarta

## Authority and identity

- Reopened Library archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — PASS.
- Embedded manifest: 64 entries, 64 verified, 0 mismatches.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`, HEAD at start `9a4ff51be9252dd290fe15049b2f22e8c58032e9`.
- PR #127 is merged at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`; its BOS product reconciliation is on main.
- Worker `biner`: version 89 at 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.

## CI and candidate review state

- Audit branch Biner CI #4939 / run `52531144458` ran on exact HEAD `9a4ff51be9252dd290fe15049b2f22e8c58032e9`.
- Workflow applied the full migration history through `0033_retire_batch_policy_writes.sql` to an isolated local D1 database.
- Exact command: `npm run check && npm test`.
- Test summary: **444 total, 444 passed, 0 failed, 0 skipped**.
- Existing Worker deployment job: **SKIPPED**.
- Candidate PR #170 remains OPEN / DRAFT / UNMERGED, head `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`; formal review submissions: 0. Its exact-head CI #4898, production-snapshot restore #980, and G0-537 Owner/Admin/Global-50 QA #36 are SUCCESS, but candidate review and merge/release acceptance are still outstanding.
- Audit PR #60 remains OPEN / DRAFT / UNMERGED. No audit-only documentation was merged to main.

## Biquote public contract recheck

Official current references:
- API docs: https://api.biquote.io/docs/
- Terms of Use: https://api.biquote.io/terms.html

The API docs state that public read endpoints are unauthenticated, REST limit is 15,000 requests/minute/IP, HTTP 429 includes `Retry-After: 60`, and HTTP 503 includes `Retry-After`. Strict `allowStale=false` returns 404 when a quote is older than five minutes; a closed market can return 200 with `marketState=closed`. Tick data includes UTC `timestamp`, `source`, `stale`, `quoteAgeSeconds` and `lastQuoteAt`. OHLC documents 1m, 5m, 15m, 30m and 1h intervals, with UTC `openTime`, `isOpen` and optional `backfilled`.

Terms last updated 30 September 2026 permit in-product display/cache only to the extent Biquote can grant the rights. Terms say upstream terms may apply, raw-feed resale/redistribution/public API exposure/bulk downloads/sublicensing are prohibited, sources/instruments may change without notice, and the free service has no SLA or uptime guarantee. No written upstream display permission specific to BINER was found. Therefore the terms do not establish permission for every current underlying source.

The docs' sample response and active-symbol sample name `arwenprime.com`; these are documentation examples, not captured current live per-symbol API responses. Current live `source`, timestamp and quote-age for all four required symbols remain **BELUM DIKETAHUI**.

## Direct runtime probe result

- Web retrieval of the four direct quote URLs returned “URL is not accessible”.
- Container `curl` attempts for `BTCUSDT`, `ETHUSDT`, `XAUUSD`, and `EURUSD` failed before HTTP with `curl: (6) Could not resolve host: biquote.io`.
- Resolver checks for both `biquote.io` and `api.biquote.io` returned no address.
- OHLC probes for the first 10 of 20 symbol/timeframe combinations failed with the same DNS resolution error; the batch was stopped after the shared resolver failure. The remaining 10 were not claimed as tested.
- These are execution-environment DNS/retrieval failures, not evidence of provider outage or invalid symbols. No current 4/4 live quote or 20/20 OHLC result is claimed.

## Source-level integration check on current main

- `src/ui.js` lines 5068–5108 still render four “Feed visual belum tersedia” / “Market Reference belum tersedia” placeholders; no Koin chart timeframe selector or live quote path is present.
- `src/ui.js` lines 4065–4071 skip `/api/market` for authenticated users.
- `src/market-data.js` lines 175–298 still implement the separate legacy Kraken → Binance → CoinGecko ticker path; its bases are PAXG/BTC/ETH/BNB/SOL/XRP, not the exact Koin set.
- `src/index.js` lines 653–662 expose the legacy public `GET /api/market` response only.
- `src/koin-engine.js` lines 187–200 select the win-profit component and stake bounds independently of market data. Market remains visual-only, as required.

## Production D1 read-only snapshot

- Applied migration head: `0028_winrate_multiplier_contract.sql`.
- Tables observed: 24.
- User role/status aggregate: 1 CLOSED Admin, 4 ACTIVE users, 11 CLOSED users; no personal records were read.
- `owner_guard`: 0 rows.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0; `koin_policy_versions`: 0; `koin_policy_audit`: 0.
- D1 Studio operations were SELECT/PRAGMA-only; all write metadata reported `rowsWritten=0`.

## Decision and change boundary

**Market Reference: NO-GO. Overall Gate 0: NO-GO.**

Critical unresolved evidence:
1. Current direct runtime quotes and all 20 OHLC responses, including source/timestamp/freshness.
2. Written upstream display rights and source-change/continuity agreement.
3. BINER-specific stale/closed/missing/disconnected/retry/reconnect behavior and authenticated Member acceptance.
4. Koin live feed integration and timeframe selector remain unimplemented.

No public/auth pages, production Worker, production D1, secrets, bindings, balances, ledger, rounds, settlements, users, domain or traffic were changed. No production deployment or migration was run.

## Next exact task

`G0-612-OWNER-CUSTODY-AND-PR170-REVIEW-READINESS-RECHECK-001`

Continue the independent Owner/auth/release blocker while direct market probes are blocked by DNS and written upstream permission is unavailable. Recheck Owner secret custody/guard and exact candidate review evidence; keep production read-only.
