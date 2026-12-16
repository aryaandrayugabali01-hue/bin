# Run 233 — fresh source, Worker, D1 and CI evidence

- Timestamp: `2026-12-16T08:28:58+07:00` (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP CRC/integrity PASS; embedded manifest 64/64 SHA-256 checks PASS.
- Authority reopened: root README, 00_MASTER_PLAN, final product decisions, 11 December revision, Admin Winrate specification and data/API contract. The active contract explicitly leaves stake min/max BELUM DIKETAHUI at `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md:101`.

## Repository and audit branch

- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this run: `audit/gate0-v11` at `470b45e6afe91b33a7df6ae44d744778d5f44d42`.
- Compare `main...audit/gate0-v11`: 6 commits ahead, 0 behind; 300 changed paths, all under `docs/`. No runtime/source/auth/public file is changed by the audit branch.
- Exact audit-head Actions run #1335: PASS, 347/347 tests, 0 fail, 0 TODO; deployment job SKIPPED.
- PR #60 remains the audit-only documentation track: https://github.com/aryaandrayugabali01-hue/bin/pull/60

## Deployed Worker and D1 identity

- Worker `biner`: version 89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Active version created `2026-12-15T04:30:15.055542Z`; deployment `2026-12-15T04:30:16.168586Z`.
- Cloudflare version metadata contains no Git commit/build SHA; source-to-deployment commit mapping remains BELUM DIKETAHUI.
- Worker D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`. Pending `0029` and `0030` remain unapplied.
- Aggregate rows: 4 users (1 ACTIVE admin, 3 ACTIVE user, 0 owner); `owner_guard=0`; `koin_accounts=0`; `koin_ledger=0`; `koin_admin_operations=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; `koin_rounds=0`; `koin_policy_control=1` with `is_paused=0`. Legacy `wallets=18`; legacy `ledger=0`; deposit/withdrawal/exchange/idempotency rows are 0.
- Deployed Worker secret metadata exposes names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding name is present. Secret values were not requested or read.

## Live D1 ledger and round-trigger mapping

Read-only `sqlite_master` inspection confirms:
- `koin_round_validate_reservation` checks the initial RUNNING state and sufficient available balance.
- `koin_round_reserve_stake` AFTER INSERT moves available → reserved and writes one `ROUND_RESERVED` ledger event.
- `koin_round_validate_settlement` requires RUNNING → SETTLED, outcome equal to the stored planned outcome, due time, reserved balance, and immutable round/policy snapshot fields.
- `koin_round_apply_settlement` AFTER UPDATE consumes reserved stake, credits total payout only for MENANG, and writes one `ROUND_SETTLED_WIN` or `ROUND_SETTLED_LOSS` ledger event.
- `koin_admin_operation_apply` creates/updates a Koin account and writes a PROVISION ledger event. Ledger, policy version and policy audit update/delete guards are present.
- These trigger paths are structurally present, but production has no Koin account or round rows, so live end-to-end balance/ledger reconciliation is not yet proven.

The same live schema confirms critical contract drift:
- `koin_policy_config_only_winrate` rejects GLOBAL modes other than PROBABILITY; `koin_round_probability_only` rejects non-PROBABILITY and batch identifiers.
- Settlement/payout triggers enforce 85–95% win-profit and 18,500–19,500 bp total multiplier. Active ZIP requires 89–95% and 18,900–19,500 bp.
- `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin, but active ZIP explicitly leaves minimum/maximum BELUM DIKETAHUI.
- Production `koin_rounds.symbol` CHECK accepts only legacy `.vxc` symbols. Current main API accepts canonical BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Migration 0030 adds canonical symbols but leaves BATCH_QUOTA and payout triggers incompatible. Migration 0029 seeds GLOBAL 50%, which is not specified by the active 11 December package.
- All D1 work was SELECT-only. Every result reports `rows_written=0`; `changed_db=false`. No DDL/DML or migration was run.

## Current source audit

- `src/koin-engine.js:114-138`: effective scope precedence is GLOBAL default / PER_USER override, but the returned distribution mode is hardcoded PROBABILITY.
- `src/koin-engine.js:163-184,189-212`: server-side planned outcome and conditional RUNNING → SETTLED are present; payout constants remain 85–95% / 1.85x–1.95x; source hard bounds remain 100–100,000 Koin.
- `src/koin-engine.js:217-282`: round input accepts canonical four symbols and durations 15/30/45/60/300 seconds. It reads GLOBAL pause before an unconditional INSERT, leaving a pause/insert race in current main.
- `src/market-data.js:1-3`: chart intervals omit 30m. `src/market-data.js:55-78,133-174,335-367`: chart data supports BTC/ETH and PAXG/GOLD proxy plus other crypto, not EUR/USD or an exact XAU/USD feed. `src/market-data.js:176-184,218-297`: ticker provider chain is Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP. Cache TTL is 5s; stale fallback max 60s; request timeouts are 5s/7s; `updatedAt` is server fetch time, not provider event time.
- Koin outcome code does not import or read market data; outcome selection is server-side probability and market data remains a visual feed in the main app.
- `src/index.js:85-105` current-main session lookup checks session hash, expiry and ACTIVE user status but does not bind Owner sessions to `owner_guard` or enforce a single Owner.

## Candidate branches and exact-head CI

- PR #102 Owner/auth candidate head `14c772aa33959a35041bf8ea3dbd751465d10284`; compare 53 ahead / 0 behind, 14 changed files. Actions #1328 PASS: 368 tests, 365 pass, 0 fail, 0 skipped, 3 TODO. TODO tests are BATCH_QUOTA allocation/isolation/remainder audit, 0.89–0.95 payout / 1.89x–1.95x total, and stake-bound reconciliation. Deploy SKIPPED; review list empty. https://github.com/aryaandrayugabali01-hue/bin/pull/102
- PR #103 GLOBAL-pause atomicity candidate head `22b8166059063440c090be56177e830ad1337a64`; compare 1 ahead / 0 behind, 2 changed files. Actions #1330 PASS: 348/348, 0 fail, 0 TODO. Deploy SKIPPED; review list empty. https://github.com/aryaandrayugabali01-hue/bin/pull/103
- Current main Actions #1293 PASS: 347/347, 0 fail, 0 TODO; deploy SKIPPED.
- Audit branch exact-head Actions #1335 PASS: 347/347, 0 fail, 0 TODO; deploy SKIPPED.
- A local git clone/test attempt could not resolve `github.com` in this runtime; no local npm test was claimed. Public root web-open also failed in this run, so no new public screenshot or route smoke is claimed. Existing public baseline remains partial: prior 40-route smoke and v89 screenshots exist; full-page same-viewport comparison is still open.

## Production boundary and decision

- Public/auth pages changed: NO.
- Production Worker deployed/changed: NO.
- Production D1 schema/data changed: NO.
- Balances, ledger, rounds, settlements, users, sessions or secrets changed: NO.
- No provisioning, migration, export, restore or production deployment occurred.
- **GATE 0 remains NO-GO.** Critical blockers: D1/API symbol mismatch; BATCH_QUOTA and payout contract mismatch; unapproved 50% initial policy; Owner guard/bootstrap readiness and missing secret bindings; market symbol/timeframe coverage; unproven live Koin lifecycle due empty accounts/rounds; public visual baseline and restore/rollback acceptance remain incomplete.
- Next exact work: QA-only reconciliation of migrations 0029/0030 and the active ZIP contract, then validate the Owner bootstrap/secret release prerequisites and local-D1 trigger acceptance. Do not apply migrations or provision production data while Gate 0 is NO-GO.
