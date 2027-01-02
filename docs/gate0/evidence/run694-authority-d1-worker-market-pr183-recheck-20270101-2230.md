# Gate 0 Run 694 — authority, production D1, Owner and Market Reference recheck

Timestamp: 2027-01-01T22:30:38+07:00 (Asia/Jakarta)
Authority ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
Integrity: SHA-256 MATCH; unzip -t PASS, 65 entries.
Repository: aryaandrayugabali01-hue/bin; main 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; audit pre-run HEAD 2cbb79304da1530bdf8c70159386b25367057148.
Mode: read-only GitHub/Cloudflare inspection, SELECT-only production D1 queries and public provider documentation research.

## Current deployed identity
Cloudflare architecture inspection at 2027-01-01T15:28:04Z confirms Worker biner, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, version 89 / dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%, domain biner.my.id, D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. D1 metadata: production, APAC, 24 application tables, 446,464 bytes. Current Time Travel bookmark: 000003e5-00000000-00005153-bdbfbb3a0dd40c721131a3b5205a2619.

## Production D1 SELECT evidence
- Latest applied migration: id 28, 0028_winrate_multiplier_contract.sql, applied at 2026-12-15 04:30:11. Main migrations 0029–0033 are not live.
- sqlite_master: 34 triggers. Aggregate counts: users 17; owner_guard 0; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0; user_notifications 0.
- Role/status aggregates: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No active Admin and no Owner.
- koin_policy_control=1; system_control=1. The owner_guard table exists but has no row.
- Live round symbol CHECK contains only legacy .vxc values and still includes the historical BATCH_QUOTA enum. The live round insert trigger rejects non-PROBABILITY/batch round inserts. The policy insert trigger rejects non-PROBABILITY/batch policy configuration. The legacy batch table only has a no-delete trigger; INSERT/UPDATE retirement guards are missing.
- Live stake trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). Main migration 0032 sets 5,000,000 cents (50,000.00 Koin), not live. Main migration 0030 adds canonical symbols, also not live.
- Main migration 0031 seeds Global 50.00% only when an active Admin/Owner actor exists. Production currently has none, so the seed migration alone would not create a policy row before Owner/Admin provisioning.
- Every successful query was SELECT-only and reported rows_written=0, changed_db=false.

## Current main source versus deployed database
- Current main src/koin-engine.js blob: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4. Source defines profit component 85–95 inclusive, total multiplier 18,500–19,500 bp, PROBABILITY-only outcomes, and maximum stake 50,000.00 Koin. This matches BOS's 19 December payout correction and 15 December product amendment.
- Main migrations 0030–0033 add canonical symbols, Global 50.00% seed, 50,000.00 Koin cap, and batch policy write retirement. Production D1 remains at 0028.
- Current main src/market-data.js blob: bc918d5466e2a308682e8bd54561ed3f8d0c2357; it still uses the legacy Kraken/Binance/CoinGecko mapping and does not implement the Biquote candidate.

## Owner custody and PR #183
- Cloudflare Worker secret-name API returned only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no Owner bootstrap/login secret names. Secret values were not read.
- PR #183 is open, ready for review, mergeable and unmerged at exact head 9a6b38ae3a76139cd851538b3b78bce35a551606.
- Exact CI run #53119331234 concluded SUCCESS. The validate job completed the full isolated D1 migration and source/regression checks; the existing Worker deployment job was SKIPPED. The PR reports 422/422 tests.
- Formal review count is 0. The latest Codex code-review attempt failed because the connected review service reached its usage limit; no successful independent review is available.

## Market Reference candidate — Biquote
Official Biquote docs identify BTC/USDT → BTCUSDT, ETH/USDT → ETHUSDT, XAU/USD → XAUUSD and EUR/USD → EURUSD. The API reference documents OHLC intervals 1m, 5m, 15m, 30m, 1h; UI 1H maps to API 1h. It documents UTC timestamps, marketState, stale, quoteAgeSeconds, lastQuoteAt, 404 for missing/stale symbols, 429/503 with Retry-After, a 15,000 requests/minute/IP anonymous REST limit, and SignalR reconnect/resubscribe behaviour.
Biquote Terms of Use, last updated 2026-09-30, allow commercial in-product display to authenticated users and caching within the product, but only to the extent Biquote can grant the rights. The terms prohibit raw-feed redistribution, warn that upstream third-party terms may apply, and provide no SLA. Current instrument pages identify arwenprime.com as a source. Arwen Prime's public legal terms describe CFD services and liquidity-provider pricing but do not establish a licence for BINER to display that data to its users. Upstream source/display rights remain BELUM DIKETAHUI.
The raw JSON API endpoints could not be fetched through the web retrieval layer in this run. Per-symbol × timeframe runtime probes (20 combinations), freshness under live load, and reconnect/error acceptance remain untested. Public instrument pages plus generic interval documentation are documentation-level coverage only.

## Restore and rollback
- Current D1 Time Travel bookmark GET succeeded; no restore was executed.
- Worker version 88 is present as the previous deployment version; no rollback rehearsal was executed.
- Bookmark and version availability do not prove successful restore, application recovery or rollback.

## Production change boundary
No public/auth page, Worker, D1, binding, secret, user, balance, ledger, round or settlement was changed. No DDL/DML or migration was run. D1 writes: 0. Database changed: false.

## Decision
Gate 0 remains NO-GO. Critical open items: Owner custody and independent review; production migration parity (canonical symbols, Global seed, 50,000 cap, batch write guards); Biquote runtime matrix and upstream rights; D1 restore and Worker rollback rehearsal; remaining frontend/API/account-isolation and live acceptance evidence.
