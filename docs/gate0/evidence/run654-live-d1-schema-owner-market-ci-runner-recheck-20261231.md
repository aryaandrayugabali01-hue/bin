# Run 654 — live D1 schema, Owner, market and exact-head CI recheck

**Timestamp:** 2026-12-31T06:30:48+07:00 Asia/Jakarta  
**Task IDs:** G0-654-PACKAGE, G0-654-IDENTITY, G0-654-D1, G0-654-OWNER, G0-654-MARKET, G0-654-CI, G0-654-RELEASE  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP CRC passed; embedded MANIFEST.json has 64 entries and all 64 byte-length/SHA-256 checks passed. Root README, Master Plan, product decision, 11 December revision, Admin Winrate specification, Gate 0 checklist, QA acceptance and release change-control were reopened. The explicit BOS amendments of 15 and 19 December remain controlling for their stated scopes.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch before this run: `audit/gate0-v11` at `c8f984dec467dc1412d4ab8782fa1aae3a27523a`.
- PR #170: QA branch `qa/gate0-owner-auth-clean-main-20261224-run468`, exact head `433e5d9ca18708732060b943b1210c0ff1e5cda4`; 195 commits, 62 changed files, Draft, mergeable=true, 0 formal reviews.
- Main CI #52756784966 on `ebcc6e2c...`: SUCCESS; `npm run check` and `npm test` passed 419/419.
- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current Worker settings binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

## 2. Production D1 — read-only evidence

- Cloudflare D1 metadata: 24 application tables.
- Applied migration registry: 28 rows; latest `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Role/status aggregate: 1 Admin/CLOSED; 5 User/ACTIVE; 11 User/CLOSED; 0 Owner.
- `owner_guard`: 0 rows. `admin_user_assignments`: absent. `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin accounts=0; Koin ledger=0; rounds=0; policy versions=0; policy audit=0. `koin_policy_control` has singleton row 1 with pause=0; `system_control` has singleton row 1 with pause=0.
- Production `koin_rounds.symbol` CHECK still permits only the legacy `.vxc` symbols. Main migration 0030, which adds the four canonical visual-reference symbols, is not applied.
- Production stake trigger `koin_round_validate_stake_bounds` still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin). Main migration 0032, which caps new rounds at 5,000,000 cents (50,000.00 Koin), is not applied.
- Existing production policy/round INSERT triggers reject new BATCH_QUOTA policy/round records, but `koin_policy_batches` has only its no-delete trigger. INSERT/UPDATE retirement guards from migration 0033 are absent; legacy table/column CHECKs still admit BATCH_QUOTA.
- The 19 inspected Koin triggers include reservation, settlement, immutable-ledger, immutable-policy, policy-only, round snapshot and payout validation:
  - `koin_round_reserve_stake` atomically moves available cents to reserved cents and appends one `ROUND_RESERVED` ledger event after round insertion.
  - `koin_round_apply_settlement` handles RUNNING→SETTLED, reduces reserved cents, credits total payout only on MENANG, credits zero on KALAH, and appends the settlement ledger event.
  - Validation guards the planned outcome, due time, immutable snapshot, reserved balance, 85–95 profit component and 1.85x–1.95x total return.
- Materialized balance source is `koin_accounts.available_cents/reserved_cents`; `koin_ledger` stores append-only deltas and after-balances. No production Koin data exists yet, so live reconciliation and restart acceptance remain unproven.
- Every D1 statement was SELECT/metadata-only. Successful queries reported `rows_written=0`; database unchanged (`changed_db=false`).

## 3. Source and product-contract reconciliation

- Current main `src/koin-engine.js` validates the canonical symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; stake 100.00–50,000.00 Koin; durations 15/30/45/60/300 seconds; server-side PROBABILITY outcome; immutable policy snapshot; and independent 85–95% profit component.
- Current main migrations 0030, 0031, 0032 and 0033 are present but unapplied in production. Migration 0031 Global 50.00% seed is not live and there is no active Admin/Owner actor or policy row to establish the required production default.
- Current main `src/market-data.js` fetches 24-hour ticker data from Kraken, Binance and CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP and emits USDT-based symbols. It does not supply the required XAU/USD and EUR/USD series or 1m/5m/15m/30m/1H timeframes. The Koin outcome engine does not consume market data; Market Reference remains visual-only. Commercial provider entitlement remains BELUM DIKETAHUI.
- Current main source behavior is not production parity: the active Worker is v89 and the production D1 schema remains at migration 0028.

## 4. Exact-head CI retry and release protection

- Reran failed jobs for Biner CI #52852378012, G0-537 QA #52852371347 and production-snapshot restore rehearsal #52852371387.
- Attempt 3 failed before runner allocation for all three. GitHub job API shows `runner_id=0`, empty runner name and `steps=[]`; no test, local-D1 migration, Owner/Admin QA or restore step executed. This is not a test failure and no PASS is claimed for the exact PR #170 head.
- Main branch metadata: `protected=false`; required status-check enforcement is off and required contexts are empty.
- PR #170 review API returned 0 formal reviews. It remains Draft and is not eligible for production release.
- Public baseline remains the previous Run 648 evidence: 28/28 route status checks matched; 17/17 GitHub-runner screenshot attempts received Cloudflare Edge 403; root mobile/desktop comparisons passed, with 23 PASS / 3 REVIEW / 0 FAIL overall. No new public screenshot was captured in this run.

## 5. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical gaps remain: production schema parity (canonical symbols, 50,000 cap, BATCH_QUOTA write retirement, auth generation and Admin assignment); Owner custody and active control-account prerequisites; effective Global 50.00% policy; current market symbols/timeframes and provider rights; exact-head candidate CI/restore execution; public screenshot review items; independent review/branch protection; schema-aware rollback and live acceptance.

**Production changes:** none. No public/auth page, Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed.

## Run 654 supplemental — legacy table and audit-branch CI check (2026-12-31T06:33:55+07:00 Asia/Jakarta)

- Legacy `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests` and `exchange_trades` each contain 0 rows. This is aggregate-only evidence; no transaction or user records were selected.
- Audit-branch documentation commit `2939f121a45be8240b9268a03945e86c3c8890e1` triggered Biner CI #52862853718. Attempt 1 and the manual job retry (attempt 2) both failed before runner allocation: `runner_id=0`, empty runner name, `steps=[]`; deployment job was skipped. This confirms the runner-allocation blocker also affects the existing audit branch, not only PR #170.
- The audit branch commit did not change main or trigger a Worker deployment. Latest production deployment remains `f5623454-2c7c-451e-a0c2-fb59e28edff1`, Worker v89 at 100%.
- All additional D1 statements were SELECT-only; rows_written=0; changed_db=false.
