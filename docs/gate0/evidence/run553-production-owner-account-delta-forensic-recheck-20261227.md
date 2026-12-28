# Run 553 — Production Owner and account-state forensic recheck

**Task ID:** G0-553-PRODUCTION-OWNER-BOOTSTRAP-AND-ACCOUNT-STATE-DELTA-FORENSIC-RECHECK-001  
**Timestamp:** 2026-12-27T16:31:14+07:00 Asia/Jakarta (2026-12-27T09:31:14Z)  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; original source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. Archive integrity: PASS (unzip -t).

## 1. Authority and repository identity

- Reopened the exact Library ZIP. README.md at the package root remains the highest document authority; the explicit 15 and 19 December BOS amendments supersede only the exact decisions they cover.
- Active product rules applied: PROBABILITY only; BATCH_QUOTA retired; Global Winrate initial default 50.00%; new-round stake 100.00–50,000.00 Koin; closed-loop non-cash; initial Member Koin 0; manual Admin provisioning; Top Up disabled; no IDR/Rupiah conversion; Market Reference visual only; four authorized symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframes 1m, 5m, 15m, 30m, 1H.
- 19 December payout correction: profit component r = 0.85–0.95 inclusive, step 0.01; N = M × r; H = M + N; total return 1.85x–1.95x including stake. Admin Winrate 0–100% is a separate server-side MENANG/KALAH distribution setting, never a payout factor.
- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711. Existing audit branch: audit/gate0-v11, pre-run HEAD 04e65e6a17533d287d6de2a6c5b35b3259ef4efe.
- PR #127 is CLOSED/MERGED at 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd on 19 December; current main is six commits ahead of that merge commit and does not lag it.
- PR #166 remains OPEN/DRAFT/NOT MERGED at candidate head e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d. Its candidate diff includes a 12-symbol catalog and active Top Up implementation (migrations/0041_koin_topup_qris.sql, src/koin-topup.js and koin_topup_orders). Those candidate changes conflict with the active BOS scope of four visual-only symbols and disabled Top Up. Green candidate CI does not make these out-of-scope changes acceptable. No merge or deployment was performed.

## 2. Production Worker and D1 identity

- Cloudflare Worker biner: active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- Worker D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. D1 backend version: production.
- Worker binding names/types only: ADMIN_USERNAME, ADMIN_PASSWORD, DB (D1), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not read.
- Production D1 has 24 application tables and 28 migration rows; latest applied migration is 0028_winrate_multiplier_contract.sql.

## 3. Non-PII account-state provenance

Fresh SELECT-only aggregates show 1 Admin/CLOSED, 2 Member/ACTIVE and 11 Member/CLOSED. Active Owner count is 0; owner_guard row count is 0. admin_user_assignments is absent; users.auth_epoch is absent (sessions.auth_epoch is also absent from the production sessions DDL).

The active Member delta is now explained without reading PII: a recent USER_REGISTERED audit event has registrationMethod=password and timestamp 2026-12-27T07:49:14.818Z. A join from audit_logs.entity_id to users matched exactly one ACTIVE Member row with the same created_at timestamp. A separate USER_LOGIN event is also present. This identifies the registration method; no email, phone, user ID, actor identity or raw metadata value was selected.

## 4. Actual production Koin schema and trigger evidence

All SQL in this run was SELECT-only; every successful query reported rows_written=0. No DDL, DML, migration or transaction was executed.

- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches each have 0 rows.
- Active effective GLOBAL policy rows: 0. koin_policy_control.is_paused = 0.
- The live koin_round_validate_stake_bounds trigger permits 100.00–100,000.00 Koin (10,000–10,000,000 cents). The required 50,000.00 maximum is not live; migration 0032 is not applied.
- koin_rounds table DDL retains legacy .vxc symbol checks.
- koin_round_probability_only rejects new non-PROBABILITY rounds and batch references. koin_policy_config_only_winrate rejects non-PROBABILITY Global policy and Per User batch settings.
- koin_policy_batches has only the no-delete immutability trigger. No retired-table INSERT or UPDATE guard is present; direct writes to the empty compatibility table are not blocked at the D1 layer. Migrations 0033/0040 are not live.
- Settlement triggers validate win-profit 85–95 and total multiplier 18,500–19,500 basis points, with the stake included in total payout. The 19 December payout correction is represented in production D1 0028; this does not establish a live Global Winrate policy.

## 5. CI, rollback, public and market evidence

- Current-main CI #2714 (run ID 51418185764) on main SHA 242fe223: 422/422 tests passed, 0 failed, 0 skipped; production deployment job skipped.
- PR #166 exact candidate head e8df3ad: push CI #4333 (run ID 52074401230) and PR CI #4334 (run ID 52074405339) both SUCCESS; each ran npm run check && npm test and passed 553/553, 0 failed, 0 cancelled, 0 skipped, 0 TODO. Full candidate migrations were applied only to isolated local D1; schema-aware Worker dry-run artifacts were retained. Deployment jobs were SKIPPED. Artifact IDs/digests: push 17961882652 / 70533e1bd53b544d36d176746628df3dceec6960085c1a657fb76f90f3cda469; PR 17961702451 / 7760b1b2c516ff2c713da6855c8ba518de3c39d6fa577d44f3bf6a3b532b1f83. These are QA artifacts for a candidate with the scope conflict recorded above.
- Run #14 rollback rehearsal #52072707357 passed 553/553 on runtime commit 035e443928854fb44160854dd60d78d7e2554326. The deployed v89 Worker is not a safe rollback target after auth_epoch and assignment migrations; use the retained schema-aware rollback build in isolated QA.
- PR #170 has 0 formal review submissions and 0 inline review threads; independent human security approval remains outstanding.
- Public Visual Baseline Run #12 (#52074401259): 24/48 captures valid; workers.dev 24/24, canonical biner.my.id 0/24 because the application routes return Cloudflare HTTP 403 challenge pages. HTTP route matrix 82/86; failures are canonical /, /index.html, /?auth=login and /?auth=register. WAF was not weakened.
- Market Reference Run #10 (#52074391781): 12/12 candidate symbols observed, 3/12 quote-ready, 5/12 M15 OHLC-ready, 11/12 mappings match and 3/12 raw runtime pass. This 12-symbol candidate result is not acceptance evidence for the four-symbol BOS scope.
- Current Biquote API documentation says closed markets return HTTP 200 with last-known quote and marketState=closed; allowStale=false returns 404 once a quote is over five minutes old; HTTP 404 means unknown symbol or no quote for more than seven days. The public API allows 15,000 requests/minute/IP and recommends SignalR streaming. Biquote terms permit use/display/storage inside a product, prohibit raw-feed resale/redistribution and misrepresentation as exchange-licensed or guaranteed tradable prices, and provide no SLA; third-party source restrictions may also apply.
- The documented Biquote examples use BTCUSD and ETHUSD, not exact BTCUSDT and ETHUSDT. Exact mapping for the BOS-required BTC/USDT and ETH/USDT remains BELUM DIKETAHUI; no USD-to-USDT equivalence was assumed. XAU/USD and EUR/USD still require explicit provider mapping/freshness acceptance.
- D1 Time Travel returned a current bookmark and a historical bookmark for 2026-12-09T06:28:00Z, proving at least 18 days of available history. Account subscription lookup returned HTTP 403 requiring billing:read; actual account plan and maximum retention remain BELUM DIKETAHUI. Official Cloudflare documentation specifies 7 days on Workers Free and 30 days on Workers Paid. No production restore was attempted.

## 6. Decision and safety

**GATE0_DECISION: NO-GO.** Critical blockers: production stake cap/symbol/batch-table guard parity; Owner credential and singleton absence; missing assignment/auth_epoch schema; no live Global 50.00% policy or Koin ledger/account/round data; four-symbol provider mapping and freshness acceptance; canonical-domain public visual baseline; independent security review; and exact backup retention/rollback acceptance. PR #166 also requires scope reconciliation before it can be considered for release.

Production public pages, Worker version/traffic, D1, bindings, secrets, domain, balances, ledger, rounds, settlements and users were not changed. No production migration, deployment, provisioning, payment action or destructive restore occurred.
