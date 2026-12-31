# Run 671 — Live Worker v89 fingerprint, D1 parity, Owner/Admin isolation, QA retry

Timestamp: 2026-12-31T23:39:19+07:00 (Asia/Jakarta)
Task: G0-671-LOCAL-OWNER-FIRST-ADMIN-WRANGLER-QA-AND-RESTORE-REHEARSAL-001

## Authority package
- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP CRC/integrity: PASS; manifest: 64/64 files match.
- README.md at ZIP root remains highest authority; 15 Dec and 19 Dec BOS amendments override only their stated scope.

## GitHub identity
- Repository: aryaandrayugabali01-hue/bin
- Current main observed: ebcc6e2c430c268e30fb44556391907f58cd8e6b
- Audit branch: audit/gate0-v11 (audit-only changes; no deployment)
- Owner/Auth QA candidate: PR #170, branch qa/gate0-owner-auth-clean-main-20261224-run468
- Candidate source HEAD before this run's QA trigger: ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2
- QA-only trigger commit: 6e71ff09bbf31cba2a3dacb3bb543d03a45d0573. The commit changes only docs/gate0/evidence/run468-restore-rehearsal.trigger; source/test/migration blobs remain unchanged.
- PR #170 remains Draft/open; current review list: 0 reviews, 0 review threads.

## Deployed Worker v89 — exact version API evidence
- Active version: 89
- Version ID: dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b
- Deployment ID: f5623454-2c7c-451e-a0c2-fb59e28edff1
- Traffic: 100%
- Version created: 2026-12-15T04:30:15.055542Z
- Source: wrangler; Cloudflare metadata does not expose a Git commit SHA. Exact deployed-source-to-commit mapping: BELUM DIKETAHUI.
- Deployed module: index.js, 1,204,895 bytes, SHA-256 da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7.
- Source fingerprint confirms: scheduled recovery catches/logs but does not rethrow; auth_epoch absent; admin_user_assignments absent; no Global BATCH_QUOTA policy-mode guard; no assigned-member Admin scoping; 50,000 stake cap absent.
- Deployed round input still accepts legacy symbols XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc; it does not accept the four approved visual symbols as a set.
- Deployed max stake constant is 1e5 * 100 cents = 100,000.00 Koin. Profit component is 85–95; total multiplier is 18,500–19,500 bp.
- Owner login/bootstrap code exists in the bundle, but live secret metadata has no OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY binding.

## Production D1 — SELECT-only snapshot
- Database: biner-db; UUID: 25ca82bc-ff0a-48ef-8a53-71cfa9832485; binding: DB.
- Tables: 24; latest applied migration: 0028.
- Owner users: 0; owner_guard rows: 0.
- Admin ACTIVE: 0; Admin CLOSED: 1.
- Member ACTIVE: 5; Member CLOSED: 11.
- admin_user_assignments table: absent.
- users.auth_epoch and sessions.auth_epoch: absent.
- koin_accounts: 0; koin_ledger: 0; koin_rounds: 0; koin_policy_versions: 0; koin_policy_audit: 0; koin_policy_batches: 0; koin_topup_orders table: absent.
- D1 koin_rounds symbol CHECK still contains legacy *.vxc values; current main API validates BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Migration 0030 symbol contract is not applied.
- D1 stake trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 5,000,000-cent maximum.
- Existing koin_policy_config_only_winrate trigger rejects BATCH_QUOTA policy INSERTs; koin_round_probability_only rejects BATCH_QUOTA round INSERTs and non-null payout_factor_bp/client payout fields.
- koin_policy_batches currently has only no-delete protection; INSERT/UPDATE retirement guards are absent. Candidate migration 0040 adds the missing guards.
- koin_round_reserve_stake moves available to reserved and appends ROUND_RESERVED ledger entry. koin_round_apply_settlement consumes reserved stake and credits total payout only on MENANG; KALAH receives no credit. koin_round_validate_settlement enforces RUNNING→SETTLED, immutable snapshot, planned outcome, 85–95 profit, 1.85x–1.95x total return and ceiling rounding.
- Balance source is materialized koin_accounts.available_cents/reserved_cents; koin_ledger is append-only history with UNIQUE(user_id,idempotency_key) and after-balance snapshots.
- Read-only query metadata: changed_db=false, rows_written=0.

## Main source vs deployed source
- Current main src/koin-engine.js uses the four approved symbols and 100.00–50,000.00 Koin, secureRandomInt for server-side winrate outcome and 85–95 profit component, and per-user idempotency.
- Current main resolvePolicy does not yet reject a historical GLOBAL BATCH_QUOTA row; PR #170 candidate adds GLOBAL_POLICY_MODE_RETIRED and checks system_control plus koin_policy_control.
- Current main Admin Koin overview/policy/account/audit queries are not scoped to an Admin's assigned Members. PR #170 candidate adds admin_user_assignments filters and actor/session epoch checks.
- Current main scheduled handler swallows settlement recovery errors. PR #170 candidate awaits and rethrows after logging.
- Candidate migration files 0031, 0035, 0039, 0040 and candidate integration tests are present in PR #170; they are not live in D1.

## Member UI and market source
- Current main memberKoinHomeView/memberKoinArenaView render the four approved symbols, but the Arena chart is a placeholder and the five required timeframe controls are not present in the Member Koin Arena.
- src/market-data.js still requests 24h tickers for PAXG/BTC/ETH/BNB/SOL/XRP via Kraken→Binance→CoinGecko fallback, with 5s cache TTL and 60s maximum stale window; it has no candle/timeframe contract.
- Legacy shared UI source still contains DATA CONTOH and Rp/IDR strings in old views. The Member render map overrides home/profile/arena with Member Koin views; direct stale-route reachability of the legacy trade/profit views is not fully proven.
- Market provider commercial display rights: BELUM DIKETAHUI.

## QA retry
- Trigger commit: 6e71ff09bbf31cba2a3dacb3bb543d03a45d0573.
- Biner CI run 53000570023 (run #5652): failed before steps; deployment skipped.
- G0-537 Owner QA run 53000562936 (run #56): failed before steps.
- Production-snapshot restore run 53000562928 (run #1187): failed before steps.
- Job log requests returned 404 BlobNotFound; no runner/steps were allocated. Therefore npm run check, npm test, Owner/Admin acceptance, production export, local restore, migration replay and rollback checks did not execute on this attempt.
- GitHub Status search reports the Actions runner incident resolved at 2026-12-31T00:19Z; repository attempts still fail before steps. This is not yet a repository-level root cause.

## Release boundary
- Public pages/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Secrets/bindings: unchanged.
- Users, balances, ledger, rounds, settlements: unchanged.
- No production migration, provisioning, deployment, restore-overwrite or payment operation.
- Gate 0: NO-GO.
- Next: G0-672-EXACT-HEAD-CI-ROOT-CAUSE-AND-OWNER-CUSTODY-001.

## Source line pointers (current main)
- src/index.js:107 requireKoinAdminUser; :527 routeApi; :926 scheduled handler.
- src/koin-engine.js:69 publicRound; :114 resolvePolicy; :163 settleDueRounds; :192 randomWinProfitPercent; :200 validateRoundInput; :217 startRound; :409 adminHandler; :462 provision route; :525 handleKoinRequest.
- src/ui.js:4986 Member Home; :5005 Member Arena; :5210 Member Profile; :5277 authenticated Member route allowlist/render map.
- src/market-data.js:1–2 ticker TTL/stale thresholds; :125 getLiveMarketSnapshot.
