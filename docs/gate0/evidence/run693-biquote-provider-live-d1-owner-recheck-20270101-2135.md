# Gate 0 Run 693 — Biquote provider evidence and live production recheck

**Timestamp:** 2027-01-01T21:35:28.515+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** SHA-256 MATCH; `unzip -t` PASS.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch `audit/gate0-v11` pre-run HEAD `6f0ed787431c8652156da989ac6f33b6cb39b767`.  
**Mode:** read-only GitHub/Cloudflare inspection; public provider documentation research; no production mutation.

## 1. Current production identity

Cloudflare Worker architecture inspection at 2027-01-01T14:35:28.515Z confirms:

- Worker `biner`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%.
- Custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 database metadata: `version=production`, read replication disabled.
- Current D1 Time Travel bookmark: `000003e5-00000000-00005153-bdbfbb3a0dd40c721131a3b5205a2619`.

## 2. Fresh production D1 SELECT evidence

Executed only SELECT/PRAGMA against the existing production D1:

- `d1_migrations` latest applied row: id 28, `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`. Migrations 0029–0033 are not live.
- `sqlite_master`: 26 table objects (24 application tables plus `_cf_KV` and `sqlite_sequence`) and 34 triggers.
- Aggregate row counts: users 17; owner_guard 0; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0; user_notifications 0.
- Live `koin_round_validate_stake_bounds` trigger accepts 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved maximum is 50,000.00 Koin (5,000,000 cents).
- Live `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policies and non-null batch size. `koin_policy_batches` still has only its no-delete trigger; INSERT/UPDATE retirement guards are absent.
- Every successful D1 query reported `rows_written=0` and `changed_db=false`. No PII rows were selected.

Time Travel metadata:
- Nearest bookmark at/before `2026-12-08T17:00:00Z`: `00000000-00000006-0000513b-01e645dd0cb351f09dd9dde66dfdd90c`.
- Nearest bookmark at/before `2026-12-24T00:00:00Z`: `000003a1-0000000c-0000514b-9906565817ad42ab19cbd0da25f0760d`.
- Bookmark availability is not a restore rehearsal. No restore was performed. Actual plan/retention tier and successful application-level recovery remain unverified.

## 3. Provider research — Biquote candidate

Official current Biquote documentation and symbol pages provide a materially better documented candidate than the legacy source:

| Required UI symbol | Biquote API symbol | Public evidence |
|---|---|---|
| BTC/USDT | `BTCUSDT` | Official Crypto instrument page describes BTC / USDT and gives REST/WebSocket endpoint examples. |
| ETH/USDT | `ETHUSDT` | Official Crypto instrument page describes ETH / USDT and gives REST/WebSocket endpoint examples. |
| XAU/USD | `XAUUSD` | Official instrument page describes Gold / US Dollar; source shown as arwenprime.com, OTC. |
| EUR/USD | `EURUSD` | Official instrument page describes Euro / US Dollar; source shown as arwenprime.com, Forex. |

Official API reference states OHLC intervals are `1m`, `5m`, `15m`, `30m`, `1h`, `4h`, `1d`; map UI `1H` to API `1h`. It documents timestamp, `marketState`, `stale`, `quoteAgeSeconds`, `lastQuoteAt`; `allowStale=false` returns 404 after a quote is more than five minutes old. Error handling documents 400, 404, 429, 500 and 503; 429/503 responses provide `Retry-After`. Anonymous REST rate limit is 15,000 requests/minute/IP. SignalR supports tick and candle subscriptions; subscriptions must be restored after reconnect and gaps can be filled from tick history.

**Coverage assessment:** all four required instrument identities and the required five timeframe values are documented by the provider. Exact per-symbol runtime success for all five OHLC intervals has not been tested from this environment, so this is documentation-level coverage, not live acceptance.

## 4. Provider rights and reliability assessment

Biquote Terms of Use (last updated 2026-09-30) state that commercial and non-commercial projects may use and display data to authenticated users, and may cache quotes/OHLC for use within the product. They prohibit resale or redistribution of the raw feed through a public API or data product. Crucially, Biquote says it can grant rights only to the extent it has them; the feed aggregates third-party broker/venue/dealer sources and may remain subject to original-source terms. The public service has no SLA and no warranty of timeliness, accuracy or availability; instruments/sources may change without notice.

The four current instrument pages identify `arwenprime.com` as the quote source. Arwen Prime's public legal documents describe a CFD broker and its trading terms, but no explicit external market-data display licence for BINER was found. Therefore upstream permission for BINER's authenticated Member display remains **BELUM DIKETAHUI**. The free Biquote terms alone do not establish upstream rights or an operational SLA.

Twelve Data remains an alternative only with a business tier/exchange permissions for external display; its terms reserve redistribution rights to specified add-ons or separate written agreement, and non-US data requires additional approval. No BINER account entitlement or written exchange approval is evidenced.

## 5. Current source wiring

Current main source blobs rechecked:

- `src/market-data.js`: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`. Legacy provider module uses Kraken/Binance/CoinGecko and PAXG/BTC/ETH/BNB/SOL/XRP bases; it is not the new Biquote adapter.
- `src/ui.js`: `42ff35cb316b221f7deb80b0598f4f821d11be34`. Member Home/Arena still renders em-dash/“Feed visual belum tersedia” placeholders. The Member Koin refresh does not call the generic `/api/market` endpoint; no live quote/chart integration or 1m/5m/15m/30m/1H selector is present.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`. Outcome is sampled from server-side Winrate policy and does not import or consume market data. Source-level visual/outcome separation remains PASS.

## 6. Owner and PR #183 recheck

Worker secret metadata names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap/login secret names are present; values were not read. Production `owner_guard` count is zero.

PR #183 remains open/unmerged on head `9a6b38ae3a76139cd851538b3b78bce35a551606`; exact-head validation run #53119331234 is SUCCESS (422/422), Worker deployment job SKIPPED. No independent review submission or requested reviewer is recorded. The PR does not change production.

## 7. Gate 0 decision

**GATE 0 remains NO-GO.**

Newly closed evidence gap: Biquote documents the exact four symbol identities and all five required timeframe values. The candidate provider is not accepted for production because upstream source rights, exact per-symbol five-interval runtime responses, and service reliability/operational acceptance remain unverified; the current Member UI is still not wired.

Critical blockers remain:
1. Owner custody and Owner-only Admin provisioning release; current Worker still has the legacy direct Admin-secret path.
2. Production D1 parity: 50,000 Koin cap, Global 50.00% seed and BATCH_QUOTA INSERT/UPDATE retirement guards are not live.
3. Market Reference integration, exact disclosure, per-symbol interval/runtime checks, upstream display permission and stale/error/reconnect acceptance.
4. Production D1 restore and Worker rollback rehearsal; bookmark metadata alone is insufficient.
5. Independent review/release controls and complete live Member/Admin acceptance.

No public page, auth page, Worker, D1, binding, secret, traffic, user, balance, ledger, round, settlement or production configuration was changed.
