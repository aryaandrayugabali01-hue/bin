# BINER Gate 0 — Run 310 live identity, D1, public-route and provider recheck

- Timestamp: 2026-12-19T00:23:00+07:00
- Task ID: `G0-RUN310-LIVE-IDENTITY-D1-PUBLIC-AND-MARKET-PROVIDER-RECHECK`
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS (`unzip -t`)
- Manifest integrity: PASS, 64/64 files match declared byte lengths and SHA-256.
- Authority files re-read: root README, 00_MASTER_PLAN, 02 product decision, 03 revision notes, 04 Admin Winrate specification, and PUBLIC_BASELINE template. The README remains highest authority. No older decision overrides it.

## 1. Repository and branch identity

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch: `audit/gate0-v11`, head `a5b6e65de04793cd5e6c7c6c5d6d418560cc8dc4`.
- Compare current main → audit branch: diverged, 1,188 commits ahead / 15 behind; merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit PR #60 remains draft/open. Its base SHA is still `f7a23ff8...`; do not merge the diverged audit branch.
- Main branch metadata reports protection disabled (`protected=false`).
- Main CI run #1925 (`50320485056`): validate SUCCESS; production deploy SKIPPED.
- Audit PR #60 exact-head CI run #1949 (`50340053730`): validate SUCCESS; production deploy SKIPPED.

## 2. Existing production Worker and D1 identity

- Worker: `biner`.
- Active version: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, 100% traffic.
- Domain: `https://biner.my.id`, existing Worker custom domain enabled.
- Worker settings bindings observed by name/type only: D1 `DB` → `biner-db`; secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`, and `TWELVE_DATA_API_KEY` binding names are absent. Secret values were not read.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Production D1 read-only snapshot

Read-only SQL against the existing production D1 returned:

- 25 non-system tables: 24 application tables plus Cloudflare internal `_cf_KV`.
- 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Counts: users 5; Owner users 0; `owner_guard` 0; legacy wallets 18; legacy ledger 0; deposits 0; withdrawals 0; exchange trades 0; sessions 4; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0.
- The actual `koin_rounds` DDL permits the enum values PROBABILITY and BATCH_QUOTA at table level, but production triggers still reject BATCH_QUOTA.
- The table CHECK still accepts legacy symbols only: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- `koin_policy_config_only_winrate` requires Global PROBABILITY and null batch size; Per User distribution fields must be null.
- `koin_round_probability_only` rejects non-PROBABILITY rounds and requires payout snapshot total multiplier 18,500–19,500 bp.
- `koin_round_validate_settlement` constrains win-profit to 85–95% and total multiplier to 1.85x–1.95x.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents, i.e. 100–100,000 Koin. The active ZIP does not specify an approved minimum or maximum stake, so those values remain BELUM DIKETAHUI as product policy.
- Reservation and settlement triggers write materialized `koin_accounts` balances and immutable `koin_ledger` events atomically. Operational Koin rows are currently zero.

Every D1 query returned `rows_written=0` and `changed_db=false`. No DDL, DML, migration, provisioning, restore, or production mutation was executed.

## 4. Current public-route access

Fresh web open attempts for `/`, `/privacy`, `/terms`, and `/api/health` each returned “URL is not accessible” before an HTTP response. HTTP status is therefore BELUM DIKETAHUI. No screenshot or screenshot hash was produced. The prior Browser Rendering HTTP 429 cooldown is still an outstanding limitation; no new Browser Rendering request was made. Public/auth pages and assets were not changed.

## 5. Current public provider licensing and symbol verification

Checked official Twelve Data public pages on 2026-12-19:

- Business pricing page lists Venture from USD 149/month for 610 API credits/minute, licensed for commercial external display subject to exchange licensing.
- The page says market data for regions outside the United States needs additional approval for commercial use.
- Basic is for internal/non-display use and has 800 API credits/day; it is not the external-display entitlement needed by Member users.
- The usage guidance states Venture or Enterprise is required when people outside the company see prices/charts in an app or website; Enterprise+ is for redistribution into another system.
- The official symbol-catalog guide identifies `/cryptocurrencies` as the supported-pair catalogue and exposes available exchanges. Direct catalogue endpoint access through the current web reader failed, and exact-pair searches returned no result for `BTC/USDT` or `ETH/USDT`. Exact pair/exchange support and the account's purchased entitlement remain BELUM DIKETAHUI.
- PR #124 remains open, head `91f478c7a54e48d9feed60ab81651de483c4c99d`, mergeable=true, with prior exact-head CI #1941 reporting 438 tests passed and deployment skipped. External-display licence, region/exchange approval, exact crypto pair support, and production secret remain unverified.

Official sources:
- https://twelvedata.com/pricing-business
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://twelvedata.com/terms
- https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data

## 6. Owner remediation candidate

- PR #102 remains open/unmerged and GitHub reports mergeable=false.
- Current PR head: `7390f5c539a491c852227a475b2b623372671511`.
- Compare current main → PR head: diverged, 82 commits ahead / 15 behind; merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- PR body reports exact-head CI #1484 passed 381 tests with 3 TODO; deploy skipped. The three TODOs remain active ZIP contract gaps.
- Review records do not establish an independent human security approval. Do not merge or deploy this candidate on the strength of automated CI alone.

## 7. Gate 0 conclusion and change accounting

**GATE0_DECISION remains NO-GO.** Critical blockers include the production Worker v89/production D1 mismatch with the active ZIP, missing Owner readiness, incompatible batch/payout/symbol/stake trigger contract, incomplete public HTTP/screenshot baseline, unresolved provider licensing/symbol entitlement, and incomplete release/rollback evidence.

Changed during this run:
- Existing audit branch documentation only.
- No runtime source, migration, public/auth page, or production configuration change.
- No production Worker deployment/version/traffic change.
- No production D1 schema/data change.
- No balance, ledger, round, settlement, user, session, Owner, or secret change.
- Production D1 SQL: SELECT-only; `rows_written=0`; `changed_db=false`.

## 8. Next exact task

`G0-RUN311-OWNER-PR-RECONCILIATION-AND-EXACT-HEAD-VALIDATION`: compare the current-main Owner/session/bootstrap path with PR #102, isolate only the required security delta on an existing non-production branch, add/retain regression tests, and validate the exact candidate head. Keep independent human review and production Owner custody as separate release blockers.
