# Run 346 — live production parity and Owner/Market Gate 0 recheck

- **Task ID:** `G0-RUN346-LIVE-PARITY-OWNER-MARKET-RECHECK`
- **Timestamp:** 2026-12-20T00:26:38+07:00 (Asia/Jakarta).
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP CRC PASS; manifest payload verification 64/64 PASS.

## Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Existing audit branch: `audit/gate0-v11`, head before this run `ea0b23a8dd0cf44b1d9ecb265a44b3d52ba24d4d`.
- PR #127 is merged at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`; its product correction is in main. This does not authorize deployment.
- Production domain: `https://biner.my.id`.
- Worker `biner`: active version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployment created `2026-12-15T04:30:16.168586Z`.
- Worker `content/v2` read-only source string: 2,570,868 characters; SHA-256 over UTF-8 response string `0cdcfc3af382b795f8de12dfceebf5174fa27e1f26132e828a591c3a0d799ea6`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; applied migration head `0028_winrate_multiplier_contract.sql` (28 migrations).

## Fresh production D1 SELECT-only findings

- Users: 5; Owner accounts: 0; `owner_guard`: 0.
- Koin accounts: 0; Koin ledger rows: 0; Koin rounds: 0; policy versions: 0; policy audit rows: 0.
- `system_control.is_paused=0`.
- Live `koin_rounds.symbol` CHECK still allows only legacy `.vxc` symbols: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- Live `distribution_mode` CHECK still includes `PROBABILITY` and `BATCH_QUOTA`, with `batch_id` and `batch_position` columns.
- Live `koin_round_probability_only` trigger rejects any new round whose mode is not `PROBABILITY` or whose batch fields are populated. The only trigger found on `koin_policy_batches` is `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guard was found in the live trigger inventory.
- Live stake trigger `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved 50,000.00 cap is not live.
- Live settlement validation constrains winning profit to 85–95 and total multiplier to 18,500–19,500 bp, consistent with the 19 December payout correction; this does not fix the live stake-cap or production-parity gaps.
- Every D1 operation in this run was SELECT/catalog-only. `rows_written=0`; `changed_db=false`.

## Deployed Worker v89 parity findings

Read-only source scan of the active version confirms:
- `MAX_ROUND_STAKE_CENTS = 1e5 * 100` (100,000 Koin), not the approved 50,000 cap.
- No `auth_epoch` or `requireKoinAdminUser` implementation string in the deployed bundle; the bundle still contains the older Owner bootstrap path. The current security candidate is not deployed.
- No exact `XAU/USD` symbol string in the deployed bundle; Koin symbol/table mapping remains legacy `.vxc`.
- `koin-topup-detail` still appears in the deployed bundle's legacy route map. This is a parity item to verify against live Member routing; it is not evidence that Top Up is enabled.
- No `BATCH_QUOTA` string was found in the Worker bundle, but the live D1 schema retains batch compatibility columns and the table remains present.

## Owner security candidate

- PR #133: `security/owner-csrf-main-sync-20261219`, head `c223ab0a033a82e5589ff2103ddaaa64d251c629`.
- Compared with current main: 55 commits ahead, 0 behind.
- Exact-head Actions run #2169 / `50513163390`: validation job SUCCESS; full isolated D1 migration history and `npm run check` / `npm test` step passed; production deploy job SKIPPED.
- Nine inline review threads remain recorded. The P2 stale-Member Owner-bootstrap finding at `src/index.js:968` is addressed in source by binding guard claim and promotion to `user.sessionAuthEpoch`, and by test `revoked Member generation cannot bootstrap Owner after currentUser has resolved` in `tests/owner-session-generation-race.test.mjs`. The test advances `auth_epoch` and revokes the Member session after `currentUser` resolves but before the D1 batch, then asserts 401 and zero Owner/guard/audit/session rows. The inline thread itself remains unresolved.
- No independent human security approval is recorded. PR #133 remains open/unmerged; no production Owner provisioning, secret write, migration or deployment is authorized.
- Attempt to post/resolve the inline reply was rejected by the GitHub connector with `link_id must identify an eligible linked account`; no review-thread write occurred.

## Market Reference

- Current main `src/market-data.js` uses Kraken/Binance/CoinGecko fallback; ticker TTL 5 seconds, maximum stale cache age 60 seconds, and market request timeout 5–7 seconds depending on endpoint.
- Current main maps PAXG as a gold proxy, not exact XAU/USD; EUR/USD and 30m are absent from the legacy mapping. The required exact four-symbol/five-timeframe contract is not satisfied by the live v89 bundle.
- PR #124 remains open and unmergeable. Its Twelve Data candidate adds exact target symbols/timeframes, D1 cache and retry handling, but provider plan/external-display rights, region/exchange entitlement, exact BTC/USDT and ETH/USDT pair mapping, and production secret availability remain BELUM DIKETAHUI.
- PR #124 and PR #133 both currently use migration number `0034` for different schemas (`koin_market_cache` versus `auth_epoch`); they cannot both be merged unchanged. Any future candidate integration requires ordered migration renumbering/rebase and renewed isolated-D1 validation.

## Public baseline and QA boundary

- PR #127 records Run 332's five canonical public views as HTTP 200 and fixed-viewport screenshot/SHA evidence. Quantitative pixel/SSIM comparison remains NOT RUN.
- Direct web navigation to `/`, `/privacy`, and `/terms` was inaccessible in this run; no fresh public screenshot or full route smoke pass is claimed.
- No local test command was run in this execution; PR #133's exact-head CI is the test evidence above.

## Gate 0 decision and production boundary

- **Gate 0: NO-GO.** Critical blockers remain: deployed Worker/D1 do not match current main/product rules; live stake cap is 100,000; Owner identity/guard/credentials are not provisioned or independently approved; public pixel comparison is incomplete; Market Reference entitlement/mapping is unresolved; remote D1 restore and Worker rollback rehearsal are not proven.
- No public/auth source, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, or secret was changed.
- **Next exact task:** continue the public-baseline paired screenshot/pixel comparison and route/asset HTTP inventory while preserving the frozen public pages; then revalidate restore/rollback and independent Owner security approval. Do not start functional release or production migration while any critical Gate 0 item remains unverified.

### Run 346 post-write verification

- Audit branch head after the Run 346 documentation commits: `1cf7566f8e77f1d48fabb531bd7dcf09e4bb19c3`.
- Compare of the exact pre-run audit head `ea0b23a8dd0cf44b1d9ecb265a44b3d52ba24d4d` to the new head shows exactly 8 changed files, all under `docs/gate0/**`; no `src/**`, `migrations/**`, `tests/**`, `wrangler*` or package files changed in this run.
- Audit branch versus main remains diverged (1,761 ahead / 20 behind; 300 changed paths in compare), including one pre-existing `.github/workflows/biner-gate0-production-restore.yml` difference. This run did not modify that workflow. The new evidence path does not match its existing `run331-restore-rehearsal.trigger` path filter; no restore workflow was triggered.
- Main remains `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; production resources remain unchanged.
