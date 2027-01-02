# Run G0-R692 — current authority, Worker, D1 and Member source recheck

Timestamp: 2027-01-01T14:23:14Z / 2027-01-01 21:23:14 Asia/Jakarta.

## Authority archive

- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP integrity: PASS; 65 entries; no CRC errors.
- The 19 December BOS authority remains controlling for the exact amended scopes: PROBABILITY only, BATCH_QUOTA retired, 50.00% Global default, 100.00–50,000.00 Koin new-round stake, non-cash closed-loop, initial Member Koin 0, manual Admin provisioning, Top Up disabled, r=0.85–0.95, and no Koin/IDR conversion.

## Baseline identity

- Repository: aryaandrayugabali01-hue/bin.
- Main HEAD: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.
- Audit branch pre-run HEAD: fdfee57cd25b18da87dc64391617b6ab2d4655d7.
- Worker: biner, version 89; active version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic 100%.
- Worker version metadata created 2026-12-15T04:30:15.055542Z, source wrangler. The version metadata has no source commit annotation.
- Worker bindings: DB -> D1 UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; secret names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not read.
- Domain: https://biner.my.id.

## Production D1 read-only evidence

- Database: biner-db; binding DB; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Applied migration head: 0028_winrate_multiplier_contract.sql. Migrations 0029–0033 are present in current main but not applied in production.
- sqlite_master SELECT returned 26 table objects (24 excluding internal _cf_KV and sqlite_sequence, including d1_migrations) and 34 triggers. The D1 list metadata field num_tables returned 0, inconsistent with the SQL inventory; the SQL inventory is retained as the schema evidence.
- User role/status aggregates: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11; Owner=0; active Admin=0; owner_guard=0; admin assignment table absent.
- Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0, policy audit=0, policy batches=0, Admin operations=0; legacy wallets=0 and legacy ledger=0.
- koin_policy_control has one row with is_paused=0. Active Global policies=0.
- Live koin_round_validate_stake_bounds trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), exceeding the approved 5,000,000-cent (50,000.00 Koin) maximum.
- Live koin_policy_config_only_winrate and koin_round_probability_only enforce PROBABILITY-only policy/round inserts. koin_policy_batches has only a no-delete trigger; INSERT and UPDATE retirement guards are absent. Migration 0033 adds those guards but is not live.
- Live koin_admin_operation_validate_user validates that the target is an active Member, but does not itself validate actor assignment. The current API route derives actor identity from the authenticated Admin/Owner session and records user.id as actor_user_id.
- All D1 calls were SELECT-only. Every query reported rows_written=0 and changed_db=false. No DDL, DML or migration ran.

## Source and ownership recheck

- Current main src/index.js blob d44b03c4647336718de6e3e606899743bdec4a81 still configures direct Admin login from ADMIN_USERNAME/ADMIN_PASSWORD and can call ensureControlUser for an Admin at lines 408–430. This does not meet Owner-only manual Admin provisioning.
- PR #183 head 9a6b38ae3a76139cd851538b3b78bce35a551606 changes this path: direct Admin secret bootstrap is removed; only an existing active managed Admin with a stored password hash can log in; ensureControlUser rejects Admin provisioning unless called for Owner bootstrap. Owner can manually provision Admins through the Owner route.
- PR #183 remains open and unmerged. Exact-head CI #53119331234 succeeded (422/422; isolated D1 migration and source/regression validation passed; deploy job skipped). GitHub review submissions are empty and requested reviewers are empty. Independent security review remains outstanding.
- Main CI #53107088704 succeeded; source packing, dependency installation, full isolated local D1 migration and validation steps passed; deploy job skipped.
- Current src/koin-engine.js derives Member ownership from the authenticated session user, binds round/account/ledger reads and writes to user.id, forces PROBABILITY, snapshots policy, and selects server-side MENANG/KALAH independently of market data. Admin Koin endpoints require an authenticated Admin/Owner session; provisioning actor_user_id comes from that session.
- Current src/ui.js maps server MENANG/KALAH to internal WIN/LOSS aliases, then visibly renders MENANG/KALAH in the result modal heading. The prior claim of a visible terminal-label mismatch is incorrect and is closed.
- Current Member Arena still renders a chart placeholder, has no functioning five-timeframe control/feed, and the preview disclosure is abbreviated rather than the exact required BOS disclosure.
- Current src/market-data.js remains a legacy 24-hour ticker module using PAXG/BTC/ETH/BNB/SOL/XRP. It is not the required four-symbol/five-timeframe Member Market Reference feed.

## Provider licensing evidence

- Kraken API documentation states prior permission is required for certain non-personal commercial uses of publicly accessible endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ (accessed 2027-01-01).
- Twelve Data Terms of Use, last updated 2026-11-28, restrict external display/redistribution to rights granted by the subscription tier, add-on or separate written agreement: https://twelvedata.com/terms.
- Twelve Data business pricing states business plans permit external display subject to exchange licensing; price data outside the US needs additional approval; redistribution needs a separate agreement; free Basic is evaluation-only and not licensed for commercial use: https://twelvedata.com/pricing-business.
- The exact account catalog response for all four approved symbols and the account's external-display/exchange permissions remain BELUM DIKETAHUI. No provider is accepted.

## Public and release baseline

- Retained Run 655 baseline for the same deployed v89: 48/48 captures, 28/28 HTTP checks and 26/26 visual pairs.
- This run's direct web-reader request to https://biner.my.id/ returned a retrieval-layer Internal Error without an origin HTTP status. No outage or new route status is inferred.
- Main branch-protection endpoint returned 403 Resource not accessible by integration; repository rulesets returned an empty list. Protection state remains BELUM DIKETAHUI.
- Production D1 restore and Worker rollback rehearsal remain unverified. No restore workflow PASS is claimed.

## Decision

GATE0_DECISION: NO-GO.

Critical blockers: Owner bootstrap custody and independent review/merge of PR #183; production migration parity (Global seed, 50,000 cap, batch INSERT/UPDATE guards); licensed exact four-symbol/five-timeframe Member feed and freshness/error handling; exact pre-confirmation disclosure; populated-account settlement/recovery acceptance; isolated D1 restore and Worker rollback rehearsal; release protection/control evidence.

No public/auth page, production Worker, D1, binding, secret, traffic allocation, balance, ledger, round, settlement or user was changed.

## Additional official catalog check

- Twelve Data's official reference-data documentation exposes /cryptocurrencies and /forex_pairs catalogs and provides examples including EUR/USD and ETH/BTC. Its WebSocket documentation examples include XAU/USD and BTC/USD. Its time-series documentation lists 1min, 5min, 15min, 30min and 1h intervals.
- This verifies the provider's interval family and relevant market classes, not exact BTC/USDT and ETH/USDT availability for the connected account. Those exact catalog rows and the account's licensed external-display permissions remain BELUM DIKETAHUI.
- Public sources: https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data ; https://support.twelvedata.com/en/articles/5620516-how-to-stream-the-data ; https://twelvedata.com/docs/momentum-indicators ; https://twelvedata.com/markets/search.
