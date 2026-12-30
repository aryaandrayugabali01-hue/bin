# Gate 0 Run 629 — Market Reference exact-symbol and provider-rights recheck

**Timestamp:** 2026-12-30T12:27:49+07:00 (Asia/Jakarta)  
**Mode:** public provider GET-only probe; GitHub audit branch; production D1 SELECT-only  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority integrity

- Re-materialized the exact Library ZIP and recomputed SHA-256: exact match.
- `unzip -t`: PASS; 65 archive entries, including the governing README and all 64 manifest payload files.
- BOS 15 December amendment remains PROBABILITY-only, BATCH_QUOTA retired, Global default 50.00%, stake 100.00–50,000.00 Koin, closed-loop non-cash, initial Member Koin 0, manual Admin provisioning, Top Up disabled.
- BOS 19 December payout correction remains controlling: profit component 0.85–0.95 inclusive in 0.01 steps; Admin Winrate is a separate outcome-distribution setting.

## 2. Exact public provider probe

The existing audit-only GitHub Actions probe was strengthened to assert exact symbol metadata, exact BTCUSDT/ETHUSDT crypto-catalogue entries, strict live ticks and all required OHLC intervals. It uses GET only, no secrets and no Cloudflare permissions.

- Workflow run: [52686864519](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52686864519) — SUCCESS.
- Workflow artifact: `gate0-market-reference-probe`, artifact ID `18213238668`.
- Artifact SHA-256: `7d05d3b46057239cf384d9ff561658878bda5bef547365ccbcd7e2eac1df381a`.
- Probe timestamp: `2026-12-30T05:27:49.164Z`.
- Requests: 34; HTTP 200: 34; network errors: 0.
- Exact symbol metadata: 4/4.
- Crypto catalogue entries BTCUSDT and ETHUSDT: 2/2.
- Strict live ticks: 4/4; all responses matched the requested symbol, had UTC timestamp, source `arwenprime.com`, `marketState=open`, `stale=false`, and `quoteAgeSeconds` 0–2.
- OHLC: 20/20, four symbols × five intervals (1m, 5m, 15m, 30m, 1h); all responses matched symbol/interval and contained UTC `openTime`.
- Price values were intentionally not retained in the artifact.

## 3. Provider-rights finding

- Biquote Terms page returned HTTP 200 and the terms hash remained `f52ca14432d36bd7d201840310203258bcadbac7f56137c2279ebb48fd0784ea`.
- Biquote terms permit in-product display, including authenticated users, only to the extent Biquote can grant the rights; original-source terms may also apply. Raw-feed redistribution through a consumer public API/bulk download is prohibited. The free service has no SLA and may change sources/instruments.
- All four live tick responses and exact symbol metadata identify `arwenprime.com` as the source.
- Arwen Prime legal page returned HTTP 200; its terms state prices are derived from liquidity-provider quotes. No explicit external market-data display/redistribution grant was found in the reviewed public legal text. This does not prove that a private agreement is absent.
- Arwen Prime's public Markets page lists BTCUSD and ETHUSD in its crypto CFD table, while Biquote's catalogue exposes BTCUSDT and ETHUSDT. XAUUSD and EURUSD are listed by Arwen Prime. The BTC/ETH instrument alias/source relationship therefore requires written provider confirmation.
- BINER's commercial classification and any written upstream grant covering the exact four symbols and Member display remain **BELUM DIKETAHUI**.

## 4. Current-main and production wiring

Main commit remains `242fe22363af465aa926dbb27acfd1e89f68d711`.

- `src/ui.js:4908–4915`: `loadMemberKoinData()` fetches Koin policy, account, rounds and optional ledger only; it does not call a market endpoint.
- `src/ui.js:5074–5081,5091–5114`: Koin Home/Arena/All Symbols still render quote/chart placeholders; no Koin timeframe selector or provider failure states are wired.
- `src/market-data.js:1–4,175–183,299–345`: legacy module still supports old bases PAXG/BTC/ETH/BNB/SOL/XRP and lacks 30m; GOLD is a PAXG proxy, and EURUSD is not supported by this legacy mapping.
- `src/koin-engine.js:163–190`: server-side outcome selection remains independent of Market Reference. No market price is read by the outcome path.
- `tests/member-koin-ui.test.mjs:55–105` still asserts the Koin feed placeholder; current tests do not prove live Koin UI wiring or stale/disconnect/retry behavior.

## 5. Production D1 read-only recheck

Cloudflare D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- Migration head remains `0028_winrate_multiplier_contract.sql`.
- User role/status aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11.
- `owner_guard` rows=0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/batches all 0.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- Batch table still has only its no-delete trigger; INSERT/UPDATE retirement guards are absent.
- All six SQL statements were SELECT-only; each successful D1 response reported `rows_written=0` and `changed_db=false`.

## 6. Gate 0 decision

**Market Reference technical endpoint coverage: PASS (provider candidate only).**  
**Provider rights/upstream permission: NO-GO / BELUM DIKETAHUI.**  
**Koin Member feed integration and failure-state acceptance: NO-GO.**  
**Outcome isolation: PASS at current-main source level.**

The probe proves current public API availability at one point in time; it does not prove SLA, long-term availability, upstream rights, production UI integration, or robust application recovery. Gate 0 remains **NO-GO**.

## 7. Boundaries

- Audit-only probe script and audit documents changed on `audit/gate0-v11`.
- No public/auth page, production Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round, outcome, settlement or payment state changed.
- No production migration, DDL, DML, provisioning, restore or deployment performed.
- The Biner CI run triggered by the audit-script commit was still in progress at the latest poll; no exact-head CI PASS is claimed.

## Sources

- Biquote API reference: https://api.biquote.io/docs/
- Biquote Terms of Use (last updated 30 September 2026): https://api.biquote.io/terms.html
- Biquote crypto catalogue: https://api.biquote.io/crypto
- Arwen Prime Markets: https://arwenprime.com/en/markets/
- Arwen Prime Legal Documents (Terms last updated 16 October 2026): https://arwenprime.com/en/legal/
