# Run 554 — PR #166 Scope Reconciliation and Four-Symbol Market QA

- Recorded: 2026-12-27T18:02:15+07:00 (Asia/Jakarta)
- Task ID: `G0-554-PR166-SCOPE-RECONCILIATION-AND-FOUR-SYMBOL-MARKET-REFERENCE-ACCEPTANCE-001`
- Authority archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity and exact SHA: PASS.
- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch: `audit/gate0-v11`
- PR #166: OPEN / DRAFT; head `e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d`; base main `242fe22363af465aa926dbb27acfd1e89f68d711`; 84 changed files, 9,520 additions, 701 deletions, 455 commits.
- PR #127: MERGED 2026-12-19T06:30:17Z; merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.

## 1. PR #166 is not aligned with the active BOS contract

Current main / merged PR #127 retains Top Up as an inert disabled placeholder:
- `src/ui.js` on main, lines 5176–5177: “Top Up Segera Hadir” and disabled button.
- PR #166 candidate replaces that with active Top Up UI and Dipay integration.

Exact candidate evidence:
- `src/koin-topup.js` lines 3–5: Dipay API/callback and `IDR_PER_KOIN = 100`.
- `src/config/catalog.js` lines 7–74: 12 symbols; line 89 defines `INTERNAL_NOMINAL_PER_COIN_IDR = 100`.
- `migrations/0041_koin_topup_qris.sql` lines 121–123 and 148 onward: IDR amount columns and `koin_topup_orders`; ledger event type includes `TOPUP_CREDIT`.
- `src/index.js` lines 8, 805, 833 and 1003: imports Dipay handlers, routes the callback, returns topUp.enabled=true from /api/config, and dispatches Top Up API handling.
- `src/ui.js` lines 5199, 5633–5635, 5647 onward: active QRIS disclosure, invoice form, Rupiah display, and Top Up detail view.
- `tests/product-contract-reconciliation.test.mjs` lines 74–85: candidate changes the former disabled-placeholder assertion into an assertion that Top Up is active and rejects the disabled placeholder.

The candidate catalog contains `BTCUSD` and `ETHUSD`, not the required `BTCUSDT` and `ETHUSDT`, and adds XAGUSD, AUDUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, DOGEUSD and LTCUSD. It also introduces IDR nominal conversion metadata. These are explicit scope conflicts, not merely unverified implementation details.

PR #166 exact-head CI:
- Push run #4333: 553/553 PASS.
- Pull-request run #4334: 553/553 PASS.
- The passing candidate test suite includes the changed assertion that accepts active Top Up, so CI success does not establish BOS product-contract acceptance.
- Rollback Run #14 (553/553) was performed at earlier commit `035e443`, not the current PR head `e8df3ad`; exact-current-head rollback evidence remains incomplete.
- PR #166 remains OPEN/DRAFT and was not merged or deployed.

## 2. Exact four-symbol Biquote QA

A dedicated read-only collector was added to the audit branch:
- `scripts/gate0-four-symbol-market-qa.mjs`
- `.github/workflows/gate0-four-symbol-market-qa.yml`
- Workflow run #1: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52098683246
- Artifact ID: `17971249018`
- Exact QA commit: `3be8f585592894ef10238f98b0657ada21f34f25`
- Runtime check time: `2026-12-27T11:02:15.263Z` UTC / `2026-12-27T18:02:15.263+07:00` Asia/Jakarta.
- Batch quote endpoint HTTP 200.
- Mapping 4/4 PASS.
- OHLC 20/20 endpoints HTTP 200; 21/21 valid bars for every symbol/timeframe.
- Overall Market Reference acceptance: **NO-GO**, because two required instruments are closed/stale.

| BOS symbol | Exact Biquote symbol | HTTP | Provider source | Age | State | `allowStale=false` |
|---|---|---:|---|---:|---|---:|
| BTC/USDT | BTCUSDT | 200 | aggr | 0 s | FRESH | 200 |
| ETH/USDT | ETHUSDT | 200 | aggr | 0 s | FRESH | 200 |
| XAU/USD | XAUUSD | 200 | ScoreCM.com | 231,451 s | CLOSED / stale | 404 |
| EUR/USD | EURUSD | 200 | ScoreCM.com | 219,816 s | CLOSED / stale | 404 |

All four exact symbol names were returned by the provider. No BTCUSD/ETHUSD or XAUUSDT substitution was used. No currency conversion was performed.

OHLC timeframes tested for every exact symbol: `1m`, `5m`, `15m`, `30m`, `1h`.
- All 20 endpoints returned HTTP 200 and 21 valid bars.
- BTCUSDT / ETHUSDT latest 1m bar age: 10 seconds; other tested intervals: 130 seconds.
- XAUUSD / EURUSD latest bars are approximately 60–65 hours old. Historical bars being returned does not mean the current quote is fresh.

## 3. Provider contract and technical handling

Official references checked 2026-12-27:
- API docs: https://api.biquote.io/docs/
- Terms: https://api.biquote.io/terms.html
- BTCUSDT: https://api.biquote.io/crypto/btcusdt
- ETHUSDT: https://api.biquote.io/crypto/ethusdt
- XAUUSD: https://api.biquote.io/commodities/xauusd
- EURUSD: https://api.biquote.io/forex/eurusd

Documented behaviour:
- Latest tick fields include UTC timestamp, marketState, stale, quoteAgeSeconds and lastQuoteAt.
- A closed market can return HTTP 200 with its last known quote; this is not a fresh quote.
- `allowStale=false` returns 404 when the quote is older than five minutes.
- 429 responses include Retry-After; 503 indicates the market-data store is unavailable.
- OHLC supports 1m, 5m, 15m, 30m and 1h.
- SignalR updates have no sequence numbers; older updates can be dropped under load. Clients must re-subscribe after reconnect and fill gaps from history.
- Biquote terms allow in-product display and caching, including in commercial products, but prohibit raw-feed redistribution through a public API or bulk data product. Data is indicative, may be delayed/interrupted/incomplete/wrong, and underlying source terms may also apply.
- Rights for the upstream sources labelled `aggr` and `ScoreCM.com` have not been independently verified.
- Provider strict stale cutoff is documented as five minutes. The final BINER UI freshness/display threshold remains BELUM DIKETAHUI pending explicit acceptance; no threshold was silently adopted.

Market Reference remains visual only and must not determine round outcomes, payouts or Koin value.

## 4. Production snapshot — read-only

Cloudflare API recheck:
- Worker: `biner`.
- Latest deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic (version 89).
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migration history ends at `0028_winrate_multiplier_contract.sql`.
- Owner rows: 0; owner_guard rows: 0; Admin assignment table: absent; users/sessions auth_epoch columns: absent; Top Up table: absent.
- Aggregate roles: 1 Admin/CLOSED, 2 Member/ACTIVE, 11 Member/CLOSED.
- Koin aggregate: accounts 0, ledger 0, rounds 0, policy versions 0, policy audit 0, policy batches 0; policy control singleton 1.
- Active stake validation trigger still permits up to 10,000,000 cents = 100,000.00 Koin, not the approved 50,000.00 Koin.

Every D1 query was SELECT-only. D1 query metadata: `rows_written=0`, `changed_db=false`.

## 5. Public baseline recheck

Latest exact-head public visual baseline remains Run #12:
- Workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52074401259
- Head: `e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d`
- Fixed viewports: desktop 1365×900 DPR 1; mobile 390×844 DPR 2.
- Captures: 24/48.
- workers.dev: 24/24 PASS.
- Canonical `https://biner.my.id`: 0/24; Playwright captures show HTTP 403 “Just a moment...” on all 12 routes at both viewports.
- Raw HTTP route smoke: 82/86 gating requests; four root/auth-entry routes return 403. Other canonical paths return 200 in the raw HTTP probe, so the raw HTTP and browser-capture results disagree. The discrepancy is unresolved and needs edge/WAF/browser-path investigation.
- Direct web-reader attempts against the canonical domain were inaccessible and are not counted as new HTTP evidence.

## 6. Decision and safety

**GATE 0: NO-GO.**

Blocking items include:
- PR #166 product-scope conflict (active Top Up, IDR conversion and 12-symbol catalog).
- XAU/USD and EUR/USD stale/closed; four-symbol runtime freshness not accepted.
- Canonical-domain browser baseline blocked by HTTP 403 challenge and raw/browser result discrepancy.
- Owner/bootstrap/auth parity absent in production.
- Production stake cap remains 100,000.00 Koin.
- Production Koin accounts/ledger/rounds and Global policy version/audit rows are absent.
- Exact-current-head rollback and independent review remain incomplete.

Safety:
- Public pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Bindings/secrets: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- No production deployment, migration, provisioning, payment, DML or destructive restore.
