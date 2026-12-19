# BINER Gate 0 Run 334 — execution evidence

Timestamp: 2026-12-19T15:31:21+07:00 (Asia/Jakarta)  
Task ID: `G0-RUN334-AUTHORITY-MARKET-OWNER-PUBLIC-BASELINE`  
Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
Verified SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
Archive layout: one top-level directory `BINER_Rencana_Pengerjaan_Member_v1.1/`; the package-root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`. Archive has 65 ZIP entries including the top-level directory; the existing manifest contains 64 files. The ZIP was not modified.

## 1. Current source and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `0585fea76ab3b957595946a0a293020cf2a555dc`.
- Audit branch: `audit/gate0-v11`; screenshot evidence commit `e30b2096d2fbd2422e882d6faf89c15a5d9fd76c`.
- Worker: `biner`, version 89 ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, production UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head `0028_winrate_multiplier_contract.sql` (migration id 28).
- SQL catalog: 24 application tables. Koin tables exist. Production Koin accounts, ledger, rounds, policy versions, policy batches and policy audit counts are all zero. Owner role count is zero; `owner_guard` count is zero.
- Production Koin stake trigger still permits up to 10,000,000 cents = 100,000.00 Koin; the approved cap is 50,000.00 Koin. This is a live parity blocker.
- Read-only SQL metadata: `rows_written=0`; `changed_db=false`.

## 2. Owner secret-name audit

Cloudflare secret inventory was queried for names/types only. No secret values were requested or returned.

Present names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.  
Absent names: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.

Production currently has one active Admin, four active Members, zero Owner rows and zero owner_guard rows. PR #133 contains a candidate Owner bootstrap/login path and local D1 integration tests, but it is not merged or deployed. Exact-head PR #133 CI run #2125 passed 423/423 tests; general Codex review reported no major issues. An explicit Codex security review was requested on 2026-12-19 and remains pending at this checkpoint.

## 3. Payout-authority reconciliation

The immutable 11 December ZIP still contains older payout wording. BOS's direct 19 December override remains authoritative for that exact scope:
- `r = 0.85–0.95`, inclusive, step 0.01.
- `N = M × r`; `H = M + N`; total return 1.85x–1.95x including stake.
- Admin Winrate is a separate 0.00%–100.00% MENANG/KALAH distribution setting.
- Sampling distribution, RNG/entropy/seed, generator mechanism and exact factor-lock timing are not specified at product level; mark BELUM DIKETAHUI.

PR #134 was updated to remove stale secure-RNG / after-MENANG product claims. Current head: `202e5d0e121f747bdcd7a63338d38098805933d6`. Exact-head CI run #2127 is in progress; Codex re-review is running. PR remains open and unmerged.

## 4. Market Reference source audit

Current `main` source `src/market-data.js` blob SHA: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.

Source facts:
- Chart requests: Binance `data-api.binance.vision` then `api.binance.com`; fallback to Kraken public OHLC/depth/ticker.
- Ticker fallback order: Kraken, Binance, CoinGecko.
- Supported chart bases: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. GOLD is mapped to PAXG proxy. Exact EUR/USD is absent; exact XAU/USD is absent (PAXG proxy is not XAU/USD).
- Chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m interval is absent.
- Chart cache TTL 5s; stale fallback up to 60s; provider request timeout 7s. Ticker cache TTL 5s; stale fallback up to 60s; request timeout 5s. Returned `updatedAt` is the local fetch timestamp, not an exchange event timestamp.
- All providers failing with no eligible cache returns `503 MARKET_DATA_UNAVAILABLE`.
- Current main source does not call Twelve Data. Current Worker v89 source parity is BELUM DIKETAHUI. External-display rights/attribution/region entitlement for Binance, Kraken and CoinGecko remain BELUM DIKETAHUI.
- `src/koin-engine.js` has no `BATCH_QUOTA` or `koin_policy_batches` allocator reference; new policy writes set `PROBABILITY`. Production DB trigger blocks non-PROBABILITY new rounds and non-null batch identifiers. The legacy batch table remains present for compatibility.

## 5. Public baseline evidence

Cloudflare Browser Rendering captured `https://biner.my.id/` at 390×844 mobile on `2026-12-19T08:31:21.160Z` (15:31:21 Asia/Jakarta). Screenshot PNG: 22,796 bytes; SHA-256 `57545693a6a419a0899d53931c0ff3ed0f5cb626c9dc950bd783e408a1f8245f`. The exact PNG is embedded in the audit-branch SVG evidence file `docs/gate0/evidence/public-home-390-20261219.svg` (commit `e30b2096d2fbd2422e882d6faf89c15a5d9fd76c`).

HTTP status for the rendered page remains BELUM DIKETAHUI because the screenshot API did not expose the origin response status. A subsequent Browser Rendering content request was rate-limited (HTTP 429, Cloudflare API Ray ID `a6c50d0e0cd6679b-SJC`); this is not an origin status. Web reader could not access the public domain. Privacy/terms route status, desktop/360/430 screenshots, all public asset status codes, valid MOU route and same-version pixel/SSIM comparison remain open.

## 6. Tests, changes and next task

- PR #133 exact-head CI: 423/423 PASS; production deployment job SKIPPED.
- PR #134 exact-head CI: run #2127 IN_PROGRESS at last check; no pass claimed.
- No production Worker, D1, secret, user, balance, ledger, round, settlement, public page or auth page was changed.
- No production deployment, migration, provisioning or data mutation occurred.
- Files created/updated on audit branch: screenshot evidence `docs/gate0/evidence/public-home-390-20261219.svg`; this Run 334 evidence; Gate 0 baseline, public baseline, market audit and auth audit addenda.
- Next exact task: `G0-RUN335-PR134-CI-REVIEW-CLOSEOUT-PR133-SECURITY-REVIEW-OWNER-BOOTSTRAP-REHEARSAL`. Continue public route/status capture when Browser Rendering rate limit clears. Keep Gate 0 NO-GO until Owner, public baseline, market, restore/rollback and production parity evidence are complete.
