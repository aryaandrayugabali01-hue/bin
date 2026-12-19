# Run 311 — Owner security candidate and exact ZIP authority correction

**Task ID:** `G0-RUN311-OWNER-PR-RECONCILIATION-AND-EXACT-HEAD-VALIDATION`  
**Timestamp:** `2026-12-19T18:38:10Z` / `2026-12-19 01:38:10 Asia/Jakarta`  
**Mode:** production read-only; source/test work on existing non-production candidate branch only.

## 1. Authoritative package re-opened

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- `unzip -t`: PASS.
- ZIP entries: 65; manifest file count: 64; checked all 64 manifest SHA-256 values; mismatches 0; missing 0.
- Read package root README and the active Master Plan, Product Decisions, 11 December Revision Notes, Admin Winrate specification, and relevant Gate 0/contract documents.
- Confirmed the written payout contract: `N=M×r`, `H=M+N`, `r=0.89–0.95` in 0.01 steps. This is a **profit factor after MENANG**, not a Winrate. Total prize is 1.89x–1.95x including stake. Winrate independently determines MENANG/KALAH.
- Confirmed the ZIP retains `PROBABILITY` and `BATCH_QUOTA`, with Global and each Per User batch isolated. Numeric initial Global seed and fixed stake min/max are not set by the package.

## 2. Repository and candidate branches

- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch `audit/gate0-v11`: PR #60 head `a518d23e5540db915f1f6c03aa56b1612d603075`; compare to current main is 1,198 ahead / 15 behind, merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Keep draft/open and do not merge the divergent audit history.
- PR #102: open, non-mergeable; head `7390f5c539a491c852227a475b2b623372671511`, 82 commits ahead / 15 behind current main. Not used directly as merge candidate.
- PR #126: draft/open, mergeable, based on current main; branch `candidate/gate0-zip-contract-owner-20261219`, final documentation head at capture `ec84cb4298041172266f5a7a3965c30c110c8af1`, 40 ahead / 0 behind. No independent review recorded.
- PR #126 exact-head CI run `50362463950`: source packing PASS, dependency installation PASS, full migration history on isolated local D1 PASS; source/regression test step still IN_PROGRESS at capture. Do not claim exact-head CI PASS.
- Current main CI run `50320485056`: validate SUCCESS; Worker deployment job SKIPPED.

## 3. Owner security candidate review

Candidate source changes on PR #126:

- Owner control login requires exactly one active Owner row bound to `owner_guard.singleton_id=1`; it no longer creates or adopts an Owner during login.
- First claim is a separate authenticated Member bootstrap flow, with bootstrap key and Owner credential pair; the claim/session/audit operations are intended to be atomic in one D1 batch.
- Cookie-authenticated mutations fail closed when same-origin proof is absent or mismatched.
- IP and identity rate limits run before account lookup and expensive password verification; successful login clears only the identity bucket.
- Isolated Wrangler/D1 tests cover concurrent singleton claim, guard-bound login, unguarded legacy Owner rejection, inactive Owner rejection, and missing-origin mutation rejection.

Production Owner identity, approver, custodians, recovery authority, and the formal Member-to-Owner identity mapping remain **BELUM DIKETAHUI**. No person or account is assigned by this audit. Production secret metadata currently has only Admin and Google OAuth names; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not accessed. No independent security review exists on PR #126.

## 4. Production Worker and D1 read-only snapshot

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied production migrations: 28, through `0028_winrate_multiplier_contract.sql`.
- Aggregate roles: Admin 1, user 4, Owner 0; `owner_guard` 0.
- Queried Koin accounts, ledger, rounds, policy versions, and policy batches: each 0 rows. Legacy wallets: 18 rows.
- SQL was SELECT-only; every returned query reports `rowsWritten=0`. No D1 schema/data mutation occurred.

## 5. Public baseline recheck

- Web open for `/`, `/privacy`, `/terms`, and `/api/health` returned inaccessible-URL errors before an HTTP response.
- Direct `curl` from the available runtime failed DNS resolution for `biner.my.id` (exit 6) before HTTP. No status code is asserted.
- No new screenshot or screenshot hash was produced. Public/auth status remains BELUM DIKETAHUI/PARTIAL.
- Public/auth pages, routes, assets, and shared components were not changed.

## 6. Current official documentation checks

- Cloudflare D1 Time Travel documentation (last updated 8 Dec 2026): Time Travel is always on; retention is 7 days on Workers Free and 30 days on Workers Paid. A restore overwrites the database in place and is destructive. No production restore was run. <https://developers.cloudflare.com/d1/reference/time-travel/>
- Cloudflare Workers rollback documentation (last updated 19 Nov 2026): rollback creates a deployment routing 100% traffic to the selected version; it does not roll back D1/resource state, and schema/binding compatibility must be checked. No rollback rehearsal was run. <https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/>
- Twelve Data official pricing/usage: Basic is internal-only; external display requires Venture/Enterprise and is subject to exchange licensing and additional approval for regions outside the US. Venture lists 610 API credits/min from USD 149/month. Current account entitlement and exact symbol coverage remain BELUM DIKETAHUI. <https://twelvedata.com/pricing> <https://twelvedata.com/pricing-business> <https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data>

## 7. Corrections and next task

- Repository docs that treated a 15 December amendment as overriding the final ZIP are now marked historical/non-active on PR #126. README, CONTRIBUTING, execution workflow, baseline manifest, execution checkpoint, and Koin reconciliation docs were corrected to the exact ZIP authority.
- Explicitly corrected the conceptual distinction: 85–95% profit factor in older source is not Winrate; the active ZIP profit factor is 89–95% and Winrate is a separate 0–100% Admin-controlled outcome distribution.
- Gate 0 remains **NO-GO**: exact-head CI and independent review are pending; Owner identity/custody and secret bindings are absent; public HTTP status/screenshots are unavailable; backup/restore and Worker rollback rehearsals are incomplete; production source/schema parity is not established.
- No production Worker, D1, traffic, public/auth page, balance, ledger, round, settlement, user, session, or secret was changed.
- Next exact task: `G0-RUN312-EXACT-HEAD-CI-OWNER-REVIEW-AND-RESTORE-ROLLBACK-EVIDENCE` — close the exact-head CI result on PR #126, inspect test logs and remaining Owner bootstrap risks, and continue non-destructive backup/restore plus Worker rollback evidence.


## 8. D1 schema/trigger proof and restore/rollback metadata — follow-up at 01:39 Asia/Jakarta

- Production `koin_rounds` schema separates `effective_winrate_bp` (0–10000) from payout columns `win_profit_percent` (85–95) and `total_multiplier_bp` (18500–19500). `koin_policy_versions.target_winrate_bp` is the policy target field. This directly proves that 85–95 in the current production schema is a payout profit percentage, not Winrate.
- Source `src/koin-engine.js` on main: line 83 maps `effective_winrate_bp` to effective Winrate; lines 94–95 map `win_profit_percent` and `total_multiplier_bp` to payout fields; lines 173–190 explicitly generate a random 85–95 profit percent and total 1.85x–1.95x; lines 264+ persist `effective_winrate_bp` separately.
- Production trigger `koin_policy_config_only_winrate` rejects `BATCH_QUOTA`/batch size on policy insert. Trigger `koin_round_probability_only` rejects non-PROBABILITY rounds and any batch ID/position; it also requires payout snapshot bounds 18500–19500. The batch table and round/table CHECK constraints exist, but the triggers prevent the active batch path. Batch rows remain 0.
- D1 database metadata confirms version `production`; read-only Time Travel bookmark returned `0000038e-00000000-00005145-510a346c42182f3042d3ebcf26fd1f52`. This is a current bookmark only, not a completed restore rehearsal.
- Worker v88 rollback candidate `e24e7101-f494-4947-844a-e8c5a5b2721d` was inspected read-only. It has the same `DB` D1 binding UUID as v89 (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`) and the same Admin/Google secret binding names. No rollback was executed; code/static asset compatibility and rollback rehearsal remain open.
- D1 Time Travel restore is destructive and overwrites the database in place; no production restore was attempted. Cloudflare Workers rollback routes 100% traffic to the selected version but does not revert D1 state. See official docs listed in section 6.


## 9. Frontend route and Market Reference source audit — 19 December 2026

### Member route and UI

- `src/ui.js:5358` renders the nine Koin Member screens when `role=user` and `portal=user`; it overrides legacy Member view functions with `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, and `memberKoinHelpView` plus secondary states. The Member route guard excludes old deposit/exchange/withdraw/trade pages and redirects them to `home`. Old legacy UI strings containing Rp and DATA CONTOH remain in source, but are outside the current `userArea` render allowlist; this still needs a route-level browser smoke proof.
- `src/ui.js:4856` maps secondary pages to bottom-nav targets: `koin-round-detail` and `koin-topup-detail` to Log, `account-settings`, password, verification, and settings to Profil, and `all-symbols` to Arena. Active ZIP requires secondary/detail screens to highlight no bottom-nav tab. This is a proven frontend mismatch.
- `src/ui.js:5079-5158` Arena has the four requested symbols, but each quote and chart is a placeholder. It exposes durations 15s/30s/45s/60s/5m. It still displays stake 100–50,000 and total payout 1.85x–1.95x, neither of which matches the active ZIP contract. The confirmation sheet does not contain the exact required disclosure sentence.
- Preview/confirm structure is one preview/confirmation bottom sheet: `data-koin-preview` opens without direction; NAIK/TURUN fills direction; `submitMemberKoinRound` is called only by `data-koin-round-confirm` and POSTs `/api/koin/rounds` with idempotency. Preview itself does not create a round or reserve Koin. This is source-level only; browser interaction/screenshot acceptance remains unverified.
- `memberKoinCanStart` still enforces 100–50,000 Koin. `memberKoinOutcomeRecord` maps MENANG/KALAH to WIN/LOSS only for result-modal presentation; round list data remains MENANG/KALAH.

### Market Reference

- `src/index.js:653-659` exposes GET `/api/market` using `getLiveMarketSnapshot()`; on failure it returns an empty unavailable snapshot with `marketAvailable=false`. It does not use the result to determine Koin outcomes.
- `src/market-data.js:1-4` chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; **30m is absent**.
- `src/market-data.js:55-85` Binance maps GOLD/PAXG to PAXGUSDT; `src/market-data.js:132-172` Kraken maps GOLD/PAXG to PAXGUSD. Both are PAXG proxies, not direct XAU/USD.
- `src/market-data.js:135` chart pair allowlist supports BTC, ETH, BNB, SOL, XRP, PAXG, GOLD; EUR/USD is absent. `getLiveTradeMarketData` is exported but not imported/called by `src/index.js` in the inspected Worker source.
- `src/market-data.js:175-333` ticker provider order is Kraken → Binance → CoinGecko, for PAXG/BTC/ETH/BNB/SOL/XRP plus a fixed USDT/USD display row. No Twelve Data provider or XAU/USD/EUR/USD feed exists in this path.
- Ticker cache TTL 5s, max stale 60s; ticker fetch timeout 5s. Chart cache TTL 5s, stale fallback 60s; provider fetch timeout 7s. If all ticker providers fail, cached data is returned stale up to 60s, otherwise the Worker route returns an unavailable empty snapshot.
- Active ZIP symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframe 30m are not all served by the current Worker. New Koin UI currently shows placeholders for all four. Market Reference remains visual-only; mapping/freshness/error acceptance is NO-GO.

No `src/ui.js`, public/auth page, market provider, Worker, or D1 source was changed in this audit. Evidence is source inspection only; live browser interaction remains unverified.


## 10. Exact-head candidate CI completion — 19 December 2026

- PR #126 final code/test head `7e7751f7ac9e41be4660331aab0a42514903ec99`, base current main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`, 48 commits ahead / 0 behind, draft/open, mergeable=true.
- Exact-head GitHub Actions run `50364024468`: SUCCESS. `npm run source:pack` PASS; dependency install PASS; complete D1 migration history applied to isolated local D1 PASS; `npm run check` and `npm test` regression suite PASS. Test summary: 412 total, 412 passed, 0 failed, 0 skipped. Deployment job `Deploy existing BINER Worker` SKIPPED.
- The candidate branch includes Owner security changes, tests, and non-production documentation corrections. No independent security review exists. It remains draft/open and was not merged.
- This CI result does not close Owner production identity/custody, missing Owner secret bindings, public HTTP baseline, D1 restore rehearsal, Worker rollback rehearsal, or Market Reference gaps. Gate 0 remains NO-GO.
