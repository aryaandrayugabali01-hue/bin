# Run G0-R689 — live authority, Owner, D1 and Market Reference recheck

- **Task ID:** `G0-689-LIVE-OWNER-MARKET-D1-RECHECK-001`
- **Timestamp:** 2027-01-01T11:32:51Z / 2027-01-01 18:32:51 Asia/Jakarta
- **Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS (65 entries). Root README and priority documents were reopened. The 19 December BOS overrides remain authoritative for their exact scopes.

## GitHub and authority

- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`, signed commit message `chore: restore BOS 19 December product authority`; main CI #53107088704 SUCCESS.
- Current main `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` correctly states the 19 December authority: Top Up disabled, no Koin/Rupiah conversion, four visual-only symbols, PROBABILITY only, BATCH_QUOTA retired, 50.00% Global default, 100–50,000 Koin stake, profit component 0.85–0.95.
- Documentation mismatch: current main `docs/BINER_EXECUTION_STATE.md` still opens with an obsolete 1 January AC-1/2/3 block claiming QRIS Top Up, 12 symbols and Rp100. The active authority file supersedes those claims, but the checkpoint needs a clean synchronization.
- PR #179 remains Draft and its body still claims mandatory QRIS Top Up, 12 symbols and Rp100. It is not an active release source and must not be merged/reused under the current authority. PR #166 is closed/superseded.
- PR #183 is open and unmerged; base main `7a6f04e...`, head `9a6b38ae3a76139cd851538b3b78bce35a551606`. Exact-head CI #53119331234 SUCCESS (422/422); Worker deployment SKIPPED. Review submissions and requested reviewers are empty.

## Cloudflare identity and Owner custody

- Account `67d2069a9ae076d3ce63a9aca629ea8b`; Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` and `OWNER_PASSWORD` are absent. Secret values were not read.
- Current main `src/index.js` still contains the direct Admin-secret login/bootstrap path (`controlLogin` → `ensureControlUser`). PR #183 removes it and requires an existing managed Admin provisioned by Owner. The PR fix is QA-validated but not merged/deployed. No independent review is available through the linked GitHub identities; the secondary identity is read-only. Branch-protection API returned 403, so protection state is BELUM DIKETAHUI.

## Production D1 read-only snapshot

- D1 has 24 tables and latest applied migration 0028 (`0028_winrate_multiplier_contract.sql`). Migrations 0029–0033 are present in main but not live.
- Aggregate counts: users=17 (Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11); owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; user_notifications=0. `koin_policy_control.is_paused=0`; active policy versions=0.
- Schema metadata: `koin_accounts` uses integer `available_cents` and `reserved_cents`; `koin_ledger` records integer-cent deltas and post-event balances; `koin_rounds` stores integer-cent stake and policy snapshots.
- Trigger inventory: reservation/settlement triggers and PROBABILITY-only policy/round INSERT guards are present. The live stake trigger still allows 100.00–100,000.00 Koin. `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard is live.
- D1 query metadata: rows_written=0; changed_db=false. No SQL write, DDL, migration or restore was run.

## Market Reference and Member UI

- Current main `src/market-data.js` uses Kraken, Binance and CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker data, with 5-second cache TTL, 60-second stale fallback and 5-second request timeout. It does not provide the four-symbol/five-timeframe Member chart feed.
- Current main `src/ui.js` lists the four approved symbols but renders unavailable quote/chart placeholders and has no chart timeframe selector. The exact pre-confirmation disclosure string is absent. The legacy `trade`/`legacy-trade` UI contains historical IDR/DATA CONTOH strings, but those routes are not in the Member-role allowlist and are reset to Home by the render guard.
- `GET /api/market` returns the legacy ticker snapshot; Member Arena does not call it. `src/koin-engine.js` uses server-side PROBABILITY outcome and has no market-price dependency.
- Official API references show Kraken public Ticker/OHLC surfaces and Binance public klines/ticker endpoints; they do not prove BINER's external-display licence or account entitlement. Provider plan/rights remain BELUM DIKETAHUI.

## Public baseline and QA

- The previously accepted baseline for unchanged Worker v89 remains Run 655: 48/48 captures, 28/28 expected HTTP checks and 26/26 accepted visual pairs.
- Fresh web-reader attempts for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` were inaccessible at the retrieval layer. No new status or screenshot is inferred and no production outage is claimed.
- Main CI #53107088704 SUCCESS; PR #183 exact-head CI #53119331234 SUCCESS, 422/422. Local export/restore acceptance is not production restore acceptance. D1 Time Travel and prior Worker version metadata exist, but production restore and Worker rollback rehearsal remain unverified.

## Decision and safety

**GATE 0: NO-GO.** Critical blockers: Owner secret custody and Owner record, independent PR #183 review, production schema parity (50,000 cap, Global seed, batch write guards), four-symbol/five-timeframe market feed and exact disclosure, provider rights, production restore/Worker rollback, branch protection/release control, and fresh public acceptance.

No public/auth page, production Worker, D1, binding, secret, traffic, user, balance, ledger, round or settlement was changed. All D1 reads were read-only. No production deployment or migration occurred.
