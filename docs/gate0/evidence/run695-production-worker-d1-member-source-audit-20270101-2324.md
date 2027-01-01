# Run G0-R695 — Production Worker, D1, Member UI and Market Reference Reconciliation

- Timestamp: 2027-01-01T23:24:15+07:00 (Asia/Jakarta)
- Mode: production read-only inspection + public documentation lookup; no production mutation.
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Observed SHA-256: MATCH.
- ZIP integrity: PASS; core README, Master Plan and product/admin decision documents were read. BOS's 15/19 December overrides remain controlling for the exact amended decisions.

## 1. Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`
- Existing audit branch: `audit/gate0-v11`
- Audit branch HEAD before this run: `f448d1914ecc8775254d75536c28f782440fd74d`
- GitHub compare main → audit branch: 2 commits behind, 2,422 commits ahead; merge base `ebcc6e2a4e14e7f3103cfb0f46cbe4fda7c64b10`. Branch is intentionally retained for audit-only documentation; no merge/rebase was performed.
- Cloudflare Worker: `biner`, active deployment v89, 100% traffic, custom domain `biner.my.id`, D1 binding `DB`.
- D1: `biner-db`, database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- The deployed Worker source bundle and source map were read through the Cloudflare script-content API. No source content or secret values were written to the report.

## 2. Deployed Worker source vs current main

The active v89 bundle is behind current main for the Member Koin contract.

### Active Worker v89 source-map findings

- `src/koin-engine.js`, `validateRoundInput` around source-map line 200: stake ceiling remains 100,000.00 Koin and accepted symbols remain six legacy `.vxc` symbols.
- `src/market-data.js`, `REQUIRED_MARKET_BASES`: still requires PAXG, BTC, ETH, BNB, SOL and XRP; no EUR/USD reference feed.
- `src/ui.js`, `memberKoinHomeView` around line 4855: five legacy quote symbols.
- `src/ui.js`, `memberKoinArenaView` around line 4869: six legacy `.vxc` symbols.
- `src/ui.js`, `memberKoinTopUpDetailView` around line 5000: old placeholder says `BELUM TERSEDIA`; the exact disabled `Segera Hadir` placeholder is not present in this deployed UI.
- The deployed preview and direction-confirm functions are separate generated modal surfaces. The exact BOS pre-confirmation disclosure is not present in the deployed version.
- `src/index.js`, `controlLogin` around line 344: direct Admin credential path still reads `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- `src/index.js`, legacy route gate around lines 413–420: legacy financial APIs are rejected before handler execution.
- `src/index.js`, Owner bootstrap around line 651: bootstrap requires `BINER_BOOTSTRAP_KEY`.

### Current main source findings

- `src/koin-engine.js` lines 197–200: 100.00–50,000.00 Koin and exactly BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- `src/ui.js` lines 4986–5005: Home and Arena use the four canonical symbols.
- `src/ui.js` line 5043: one preview/confirmation bottom sheet with direction selection; confirm remains readiness-gated.
- `src/ui.js` line 4819: maps server terminal `MENANG/KALAH` to the UI's `WIN/LOSS` result-modal enum. This mapping is present; no mismatch is asserted for current main.
- `src/ui.js` line 5091: Top Up is a disabled `Segera Hadir` placeholder with no payment action.
- The pre-confirmation disclosure is not text-identical to BOS's required sentence. Current text is abbreviated to “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” The displayed effective policy is separately rendered as value + scope.
- `src/market-data.js` line 9 and `getLiveMarketSnapshot` around line 125 still implement the legacy six-asset ticker provider. Authenticated Member refresh skips the generic `/api/market` task, and Member quote rows remain “Feed visual belum tersedia”. The approved four-symbol Member feed is not integrated.

## 3. Production D1 read-only snapshot

- Application tables: 24.
- Triggers: 34.
- Latest applied migration: 0028 `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Users: 5 active user rows, 11 closed user rows, 1 closed Admin row; no active Owner.
- `owner_guard`: 0 rows.
- `koin_accounts`: 0.
- `koin_admin_operations`: 0.
- `koin_ledger`: 0.
- `koin_rounds`: 0.
- `koin_policy_versions`: 0.
- `koin_policy_audit`: 0.
- `user_notifications`: 0.
- Active Global policy count: 0.
- `koin_policy_control`: singleton row exists, `is_paused=0`.
- `admin_user_assignments`: table not present.
- Legacy `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `wallets`, `ledger` and `koin_policy_batches` row counts: all 0.
- `koin_policy_batches` has only a no-delete trigger in production; INSERT/UPDATE retirement guards from migration 0033 are not live.
- Production round symbol constraints remain legacy `.vxc` symbols; migration 0030 canonical symbol update is not live.
- Production stake trigger remains 100,000.00 Koin; migration 0032 50,000 cap is not live.
- Migration 0031 seeds 50.00% only by selecting an active Admin/Owner actor. Production currently has no active Admin/Owner, so this migration cannot create the required audited seed until Owner/Admin authority is established.
- All D1 calls were SELECT-only. `rows_written=0`; `changed_db=false`.

## 4. Owner and Admin security

- Active Worker secret-name inventory contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not read.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` were not present in the active secret-name listing.
- PR #183 remains open and unmerged. Head: `9a6b38ae3a76139cd851538b3b78bce35a551606`.
- Exact-head CI #53119331234: SUCCESS; validate job PASS; full isolated D1 migration and source/regression checks PASS; prior run evidence records 422/422.
- PR reviews: 0. Codex review attempt failed; no independent review submission exists.
- The connected secondary GitHub account `indrabli00-bot` has read-only permission and cannot provide an independent code review.
- Therefore the production direct-Admin-secret path remains active and the Owner bootstrap custody/review gate remains open.

## 5. Legacy financial API surface

The deployed Worker source lists legacy wallet, deposit, withdrawal, exchange, trading and Dipay invoice/callback routes in `LEGACY_DISABLED_API_ROUTES` / `isLegacyFinancialApiRoute`; these routes return the disabled legacy response before their handlers. The authenticated Member route allowlist excludes legacy deposit/withdraw/exchange pages. Legacy UI source remains bundled for non-Member/legacy paths, but the production API surface is disabled and the legacy tables are empty. This does not replace the requirement to complete a full public/auth/member route smoke test.

## 6. Market provider evidence

Official Biquote docs: https://api.biquote.io/docs/

- API base URL: `https://biquote.io`; latest tick endpoint `/api/{symbol}`; OHLC endpoint `/api/{symbol}/ohlc`.
- Canonical mapping documented by provider pages: BTC/USDT → BTCUSDT; ETH/USDT → ETHUSDT; XAU/USD → XAUUSD; EUR/USD → EURUSD.
- OHLC intervals documented: 1m, 5m, 15m, 30m, 1h, 4h, 1d.
- Anonymous limit: 15,000 requests/minute/IP; 429 and 503 responses have retry guidance; stale tick with `allowStale=false` can return 404 after five minutes.
- SignalR stream supports tick/candle events; reconnect requires resubscription. OHLC timestamps are UTC; current open bar is marked `isOpen=true`.
- Terms: https://api.biquote.io/terms.html (last updated 2026-09-30). Terms permit display in commercial/authenticated products only to the extent Biquote can grant rights; upstream source terms may also apply; raw-feed redistribution is prohibited. Upstream rights and any service SLA for BINER remain unverified.
- Public instrument pages identify `arwenprime.com` as quote source; prices are indicative and may be delayed, interrupted, incomplete or wrong.
- The four instrument pages are indexed/current; XAUUSD and EURUSD pages currently report market-closed last quotes, so stale/closed presentation is mandatory.
- Runtime REST/OHLC probe was attempted from the available container but DNS resolution for `biquote.io` failed; raw JSON endpoints were also inaccessible through the web retrieval layer. Thus 4 symbols × 5 timeframe runtime coverage is still BELUM DIKETAHUI.

## 7. CI, release and restore

- Main commit `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`: latest retrieved workflow run #53107088704 SUCCESS; validate job PASS; deploy job SKIPPED.
- PR #183 exact-head run #53119331234: validate PASS; deploy SKIPPED.
- Current `.github/workflows/deploy.yml` is manual `workflow_dispatch` and checks supplied release inputs, but the deploy job has no `environment: production` binding. Repository branch-protection / environment reviewer configuration could not be independently queried through the available connector and remains BELUM DIKETAHUI.
- D1 Time Travel bookmark and prior Worker v88 version exist; no restore/rollback rehearsal has been completed.
- Direct public URL retrieval for `https://biner.my.id` failed through the web retrieval layer. The prior accepted public baseline remains the available evidence; no new screenshot or live smoke is claimed.

## 8. Gate 0 decision

**NO-GO.** Critical blockers: deployed Worker v89 is behind main on stake cap and market symbols; D1 migrations 0030/0031/0032/0033 are not applied; no active Owner or Owner bootstrap secrets; direct Admin-secret authentication remains in production; Member market feed is not integrated; exact pre-confirmation disclosure is not implemented; runtime provider coverage is unverified; restore/rollback and current public smoke evidence are incomplete.

No public/auth page, production Worker, D1 row, binding, secret value, balance, ledger, round, settlement or user record was changed in this run.
