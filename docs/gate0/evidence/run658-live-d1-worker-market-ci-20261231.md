# Run 658 - production Worker parity, D1 snapshot, Owner, market rights and CI/restore

**Timestamp:** 2026-12-31T10:34:07+07:00 (2026-12-31T03:34:07Z), Asia/Jakarta.
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`).
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
**Integrity:** ZIP CRC PASS; 65 archive entries; all 64 manifest entries excluding the manifest matched size and SHA-256.

## 1. Identity and deployed Worker source

- GitHub `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch `audit/gate0-v11`: `c8c96cf52a4392cdae6776559541c205fe5eac1a` before this run's evidence commits. Compare reports 1,883 commits ahead and 0 behind; PR #60 remains Draft. No merge or production deployment was attempted.
- Cloudflare Worker `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created `2026-12-15T04:30:15.055542Z`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Deployed Worker script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Cloudflare script ETag above is the stable deployed-version fingerprint. The read-only `content/v2` response is multipart and includes source/source-map parts, so no raw multipart SHA is recorded as a stable Worker source hash.
- Worker bindings: `DB` -> existing D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner secret bindings and no `TWELVE_DATA_API_KEY` binding.
- Existing domain: `https://biner.my.id` attached to Worker `biner`.

## 2. Production D1 read-only snapshot

- Latest applied migration is ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`. IDs 29 onward are not applied in production.
- User role/status counts: Admin/CLOSED = 1; User/ACTIVE = 5; User/CLOSED = 11. No Owner user was found in the prior Run 657 snapshot; current `owner_guard` count is 0.
- `koin_policy_control` has 1 row and `is_paused=0`. `koin_policy_versions` = 0 and `koin_policy_batches` = 0.
- Current Koin production counts: `owner_guard` 0; `koin_accounts` 0; `koin_admin_operations` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0.
- Legacy tables are present but empty: `wallets` 0; `ledger` 0; `deposit_requests` 0; `withdrawal_requests` 0; `exchange_trades` 0; `idempotency_requests` 0; `user_notifications` 0.
- `users` has 14 columns and no `auth_epoch`; `admin_user_assignments` is absent. `koin_policy_batches` remains in the schema.
- Trigger inspection: `koin_round_probability_only` rejects non-PROBABILITY rounds and non-null batch fields; `koin_policy_config_only_winrate` rejects non-PROBABILITY policy configuration and batch size; policy version update/delete guards exist; `koin_round_validate_settlement` constrains profit component to 85-95 and total multiplier to 18500-19500 basis points; `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin. `koin_policy_batches_no_delete` is present, but no INSERT/UPDATE retirement triggers exist for that table.
- Every D1 SQL statement in this run was SELECT or PRAGMA. `rowsWritten=0` for each query; no D1 DML or DDL was sent. Database state was not changed.

## 3. Owner and server-side account ownership

- Current `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81`: `currentUser()` resolves the session cookie through `sessions` and `users`; Owner sessions additionally require `owner_guard` to identify the same user and exactly one Owner row.
- `src/index.js` passes the authenticated server-side user to `handleKoinRequest`. `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` binds Member account, round, history, statistics and ledger queries to `user.id` from that session. Round creation does not use a client-supplied `user_id`.
- Admin Koin routes require `admin` or `owner`; Member Koin routes require `user`. PER_USER policy targets are checked against active, verified Member records. The legacy `/api/admin/koin/batches` endpoint returns HTTP 410 `LEGACY_FEATURE_DISABLED`.
- Source-level session ownership is evidenced. Production Owner control is still NO-GO: Owner secret bindings are absent, `owner_guard` has no row, and no Owner record exists. Owner bootstrap cannot be accepted as live.

## 4. Main versus production Worker parity

- Current main `src/koin-engine.js` has `MAX_ROUND_STAKE_CENTS = 50000 * 100` (50,000.00 Koin). Deployed Worker v89 contains `MAX_ROUND_STAKE_CENTS = 1e5 * 100` (100,000.00 Koin), matching the production D1 stake trigger. Production therefore does not match current main's 50,000 cap.
- Current main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` uses the four approved labels `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` as visual placeholders. The deployed v89 Member Home contains five `.vxc` symbols (`XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, `ETHUSD.vxc`); deployed Arena contains six symbols including `CADJPY.vxc`, `EURCAD.vxc`, and `XAGUSD.vxc`. This is a direct production UI contract mismatch.
- Deployed v89 confirmation uses `UP`/`DOWN` presentation and lacks the required full disclosure; current main presents `NAIK`/`TURUN` and shows effective Winrate/source separately. The exact required disclosure sentence is absent from both current main and deployed v89.
- No `getLiveKoinMarketData` or `/api/koin/market` endpoint exists in the deployed Worker or current `src/koin-engine.js`. The Member UI displays placeholders; the legacy `src/market-data.js` provider is not wired into the Koin Member API.
- Neither current main nor deployed v89 Member function blocks contain `Rp`, `IDR` or `DATA CONTOH`. Legacy finance strings remain elsewhere in the shared UI bundle; the Member route allow-list excludes legacy trade routes.
- Confirmed result-display mismatch: current `src/koin-engine.js` creates and returns terminal `MENANG`/`KALAH`; current `src/ui.js` `memberKoinOutcomeModalHtml` and its render guard accept only `WIN`/`LOSS`. Deployed v89 has the same `WIN`/`LOSS` guard. `tests/member-koin-ui.test.mjs` asserts the `WIN`/`LOSS` UI contract but does not test the server `MENANG`/`KALAH` integration. This is a known Member result UI defect to fix after Gate 0 GO.
- In current main, the Member Log Top Up view is a placeholder: it shows `Top Up Segera Hadir` and a disabled `Segera Hadir` button. Its click handler only switches the log tab; no Top Up API or ledger mutation is invoked by that tab.

## 5. Market Reference provider and entitlement

- Current main `src/market-data.js` uses Kraken, Binance and CoinGecko 24-hour ticker sources for legacy symbols including PAXG, BTC, ETH, BNB, SOL and XRP. It does not provide the approved four-symbol Koin contract or its five required intervals.
- PR #124 (`feat/koin-live-market-reference-20261218`) is open and unmerged; head `91f478...`; compare against current main reports 49 commits ahead and 15 behind. It adds Twelve Data candle/timeframe support and migration 0034, but is not production evidence. No `TWELVE_DATA_API_KEY` Worker secret exists.
- Twelve Data's current business pricing says external display to app/site users requires Venture or Enterprise, subject to exchange licensing; non-US price data needs additional approval; redistribution requires a separate agreement. The page lists Venture from US$149/month for 610 API credits/minute and 500 WebSocket credits. Basic is evaluation/internal non-display only. Sources: https://twelvedata.com/pricing-business and https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data.
- Biquote's 30 September 2026 Terms permit display inside a product but prohibit redistribution of the raw feed, state that upstream source terms also apply, and provide no SLA. Its API documents symbols such as `BTCUSD`, `ETHUSD`, `XAUUSD`, `EURUSD` and intervals `1m`, `5m`, `15m`, `30m`, `1h`; this does not prove exact `BTC/USDT` and `ETH/USDT` mapping or upstream rights for the required instruments. Sources: https://api.biquote.io/terms.html and https://api.biquote.io/docs/.
- Market provider, exact instrument mapping, upstream rights, freshness/error fallback and production acceptance remain NO-GO. Market Reference remains visual only and is not connected to outcome logic.

## 6. CI, export and restore

- Current main CI #52756784966: validation job succeeded; full isolated local D1 migration history succeeded; source/regression tests 419/419 passed; deployment job skipped.
- Audit-head Biner CI rerun #52887392318 failed before runner allocation. Validation job 163730825472 had no steps and no log blob (404 `BlobNotFound`); no test ran.
- Restore workflow #52887392997 was skipped because the event was `pull_request` and the workflow guard excludes that event. No restore ran.
- Cloudflare D1 Time Travel bookmark retrieval succeeded. The D1 export API also completed a read-only export job and returned a temporary signed object URL. Runtime download was blocked by R2 DNS/URL access; no local restore or integrity check was completed. Export completion is not restore acceptance.
- Existing Run 657 branch protection evidence remains: `main.protected=false`; ruleset inspection returned 403. PR #170 remains Draft with zero formal reviews. Exact-head candidate CI, independent security review, environment approval and schema-aware rollback remain unverified.

## 7. Decision and change record

**GATE0_DECISION: NO-GO.** Critical gaps: production Worker/main parity (50,000 vs 100,000 cap and outdated Member symbols/confirmation); Owner credentials and owner_guard; production D1 migrations/policy seed; market data rights and exact symbol mapping; exact-head CI and restore; independent release protection; known result UI contract mismatch.

No production Worker, D1 schema/data, secrets, bindings, domain, traffic, balances, ledger, rounds, settlements, users, public pages or auth pages were changed. No production deployment occurred. Only read-only inspection, SELECT/PRAGMA and D1 export were performed.