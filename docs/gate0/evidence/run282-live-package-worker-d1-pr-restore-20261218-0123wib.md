# Run 282 — authoritative package, live Worker/D1, PR rebase and restore-verifier review

**Timestamp:** 2026-12-18T01:23:24+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Package integrity and controlling rules
- ZIP SHA-256 exact match; `unzip -t` PASS.
- Manifest: 64/64 listed files verified by byte count and SHA-256; 65 ZIP entries including `MANIFEST.json`.
- README root, Master Plan, Product Decision, 11 Dec revision, Admin Winrate specification, WBS and Gate 0 checklist read.
- Active ZIP requires GLOBAL + PER_USER, PROBABILITY + BATCH_QUOTA, payout factor 0.89–0.95, terminal MENANG/KALAH, and does not set an initial Global default. Top Up remains disabled.

## Current resource identity
- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Main HEAD: `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`.
- Audit branch before this update: `dd539f47f6bc602ede2a0b850c015f6040aa7b53`.
- Worker: `biner`; active version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic; deployed 2026-12-15T04:30:16.168586Z.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare Worker script settings expose secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- Worker source-to-main commit mapping remains **BELUM DIKETAHUI**.

## Production D1 — read-only evidence
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- D1 API metadata reports 24 application tables; SQL catalog also exposes internal `_cf_KV`.
- Counts: Owner users 0; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; policy versions 0; policy batches 0; policy audit 0; Admin operations 0; legacy wallets 18.
- Actual schema contains Koin tables, but no operational Koin rows.
- Triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. Settlement trigger/table checks still enforce 85–95% profit and 1.85x–1.95x total multiplier, not the active ZIP's 89–95% factor.
- Current production `koin_rounds.symbol` CHECK is still limited to legacy `.vxc` symbols. Main migration 0030 that adds the four canonical references is unapplied.
- SELECT-only metadata: `rows_written=0`; `changed_db=false`.

## Source/API inspection
- Main `src/index.js`: `currentUser` resolves identity from hashed server session cookie and validates Owner against `owner_guard`; `requireKoinAdminUser` accepts Admin session then guard-bound Owner session; Koin API dispatch supplies this server-resolved user to `handleKoinRequest`.
- Owner login/bootstrap requires the three absent Owner secret bindings; production has no Owner/guard row.
- Main `src/koin-engine.js`: policy resolver hardcodes `distributionMode: 'PROBABILITY'`; payout generator and constants remain 85–95%.
- Main source line references at this HEAD: `src/index.js` around 84–114 and 753–760; Owner bootstrap around 818–840. `src/koin-engine.js` around 117–139, 174–198, 517–548.

## CI and PR status
- Main CI run `50116154775`: validation success; `npm run check` and `npm test` pass; 358/358 tests; production Worker deploy job SKIPPED.
- Existing PR #107 head `19df04e6824efc46d862a2dd3fc61317fd145923` is based on old main `52880de973c59bb2e2f6832b79fca4edd250e80f`, behind current main by one commit; exact-head CI run `50104316052` passed 364/364; deploy SKIPPED; no formal review submissions.
- Rebased test-only replacement PR #108 created from current main `f607eaa...`: branch `qa/gate0-koin-isolation-current-main-20261218`, head `69e224c6744f8ea28a8cd270885236aa562bad9f`, two files changed (188 additions, 2 deletions). It covers A/B account summary/statistics, round-list and ledger reads while sending a foreign `user_id`, plus Global pause/resume and Per User disable fallback. CI run `50126207261` was IN_PROGRESS at the last poll; production deploy is not requested.

## Restore verifier conformance finding
- `.github/workflows/biner-gate0-production-restore.yml` exports production D1 read-only, restores into local D1, applies current-main migrations locally, then runs `scripts/verify-restored-production-d1.mjs`.
- The verifier currently requires at least 30 migrations and migration 0030, requires an effective active Global policy, and accepts/validates the hardcoded 50.00% seed ID `global-winrate-default-50-20261215`.
- Main migration `0029_seed_global_winrate_50.sql` creates that 50% default when no Global policy exists. The active ZIP does not authorize an initial default, so this verifier/migration chain is not contract-conformant. Workflow was not dispatched; no production snapshot export, DDL/DML, migration or restore was run.

## Public baseline check
Direct web retrieval attempts for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned internal “not accessible” errors; no HTTP status is available from that tool. Existing screenshots remain in the audit branch; current route-by-route HTTP status and same-viewport visual comparison remain PARTIAL.

## Gate 0 decision and production boundary
**GATE 0: NO-GO.** Critical blockers: missing production Owner configuration/identity, no Koin operational data, BATCH_QUOTA rejection, 85–95 payout mismatch, unapplied canonical-symbol migration, unauthorized 50% seed, restore verifier mismatch, incomplete public HTTP baseline, and Worker-to-main source mapping unknown.

No public page, production Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, session, or secret was changed. All D1 reads were SELECT-only. Only test files/PR and audit-branch documentation were updated.

## Run 282 follow-up — PR rebase and market-data contract

- PR #108 exact-head CI #50126207261 completed PASS: 364/364 tests; production deploy SKIPPED. PR #107 was closed as superseded by #108. PR #108 remains a draft test-only PR pending review/merge.
- PR #109 restore-verifier conformance CI #50127173450 remained IN_PROGRESS at last poll; it is test/QA-only and the manual restore workflow was not dispatched.
- Market source audit: `src/market-data.js` ticker snapshot uses Kraken → Binance → CoinGecko, TTL 5s, max stale 60s, 503 on provider failure without cache. The symbol-specific chart loader uses Binance → Kraken and TTL 5s/max stale 60s but supports only PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not EUR/USD or XAU/USD; GOLD is PAXGUSDT proxy. Interval map has 1m/5m/15m/1H but no 30m. `src/index.js` imports only `getLiveMarketSnapshot`; `/api/market?symbol=...` does not dispatch to `getLiveTradeMarketData`. The active ZIP market reference set is therefore not implemented end-to-end.
- No new production operation occurred.

## Run 282 progress ledger

**Task ID:** `G0-RUN282-RESTORE-VERIFIER-CONFORMANCE-AND-PR107-REBASE-REVIEW`

| Work item | Files / branch | Commit or PR head | Command / check | Result |
|---|---|---|---|---|
| Authoritative package verification | ZIP mounted at `/mnt/data/biner` | N/A | `sha256sum`, `unzip -t`, manifest byte/SHA verification | Exact SHA; 64/64 manifest files PASS |
| A/B isolation test rebase | `qa/gate0-koin-isolation-current-main-20261218` | `69e224c6744f8ea28a8cd270885236aa562bad9f` | PR #108 CI #50126207261; `npm run check && npm test` | 364/364 PASS; deploy SKIPPED |
| Stale PR retirement | PR #107 | Closed, not merged | Comment + close | Superseded by PR #108; no runtime changes |
| Restore verifier conformance | `scripts/verify-restored-production-d1.mjs`, `tests/gate0-restore-verifier-contract.test.mjs`, `.github/workflows/biner-gate0-production-restore.yml` on `qa/gate0-restore-verifier-zip-conformance-20261218` | `bf468540f9a68bbbca9d5c8f9d48cd22d65ba7eb` | PR #109 CI #50127173450 | IN_PROGRESS at capture; no restore workflow dispatch |
| Gate 0 evidence refresh | `docs/gate0/{GATE0_BASELINE,PUBLIC_BASELINE,API_INVENTORY,DATABASE_LEDGER_MAP,OUTCOME_ADMIN_AUDIT,MARKET_REFERENCE_AUDIT,AUTH_ISOLATION_AUDIT,QA_RELEASE_BASELINE,GATE0_DECISION}.md` on `audit/gate0-v11` | Latest known audit commit `64fcd9d016dd415e0130a3158d24c53b848e968c` | GitHub fetch/update; source/D1/Worker inspection | Updated with Run 282 evidence; Gate 0 remains NO-GO |

**Production mutation meta:** `rows_written=0`; `changed_db=false`. No public pages, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets changed.

**Unresolved blockers:** Owner secrets/identity absent in active Worker; Koin operational tables empty; production migration 0028 only; BATCH_QUOTA triggers reject batch; settlement constraints 85–95%; canonical market-symbol migration unapplied; restore verifier previously required a Global 50% seed; Market Reference provider mapping lacks XAU/USD, EUR/USD and 30m; public HTTP status unavailable; Worker-to-main source mapping unknown.

**Next exact task:** finish PR #109 exact-head CI and fix any failing synthetic verifier tests. If green, keep the verifier PR as a QA-only proposal and record the expected fail-closed result against the current production snapshot; do not dispatch the manual production export/restore workflow. Then continue Gate 0 with a verified public-route HTTP baseline and Worker source/version mapping.

## Run 282 follow-up — deployed Worker v89 source and Member UI

The active Worker content endpoint was inspected read-only (no script upload/update). The bundle is 2,570,868 characters.

- Bundle checks: `requireKoinAdminUser` absent; `BATCH_QUOTA` absent; `XAU/USD` absent; `MIN_WIN_PROFIT_PERCENT=85`; `MIN_TOTAL_MULTIPLIER_BP=18500`. The bundle contains a legacy `profitView`/`simWalletView` with IDR, Rp and DATA CONTOH strings. The authenticated Member view map overrides `profit` and `sim-wallet` with the Koin views, so those legacy strings are not proven visible to authenticated Members.
- Deployed session dispatcher chooses `biner_admin_session` for `/api/admin/*`, `biner_owner_session` only for `/api/owner/*`; Koin Admin routes are under `/api/admin/koin/*`. The bundle has no `requireKoinAdminUser`, so an Owner cookie is not used for Koin Admin routes. Owner secret names are also absent.
- Active Member route map: `home→memberKoinHomeView`, `arena→memberKoinArenaView`, `contracts→memberKoinRoundsView`, `results→memberKoinLogView`, `profit→memberKoinStatsView`, `sim-wallet→memberKoinBagView`, `profile→memberKoinProfileView`, `messages→memberKoinNotificationsView`, `help→memberKoinHelpView`.
- Home/Arena still use legacy `.vxc` symbols. Arena UI displays 1.85x–1.95x, opens a preview dialog, and opens a separate confirmation dialog when direction is chosen; confirmation is disabled. This does not match the one-sheet 1.89x–1.95x flow.
- Member Log Top Up tab has a clickable `Pratinjau Detail Top Up` route to `koin-topup-detail`. The detail page says Top Up is not activated and has no payment/invoice call, but it is not the inert disabled State 23 placeholder. Tas Koin itself has no Top Up CTA.
- Active Koin Member views do not contain Rp/IDR/DATA CONTOH strings. The legacy prototype functions remain in the bundle; runtime exposure outside the authenticated Member route map is not established.

## Run 282 restore-verifier CI correction

- PR #109 first CI run #50127768545 failed because the existing static test `tests/production-backup-restore-workflow.test.mjs` still required the automatic 50% seed. The five new synthetic verifier tests passed.
- Updated that static test to require optional Global policy, reject the unauthorized automatic seed, and check BATCH_QUOTA plus 89–95% / 1.89x–1.95x contract. Latest QA branch head: `b40317054f09c0ce3a826a9bf2043b97ff11009d`. The rerun had not appeared at the last poll.
- No restore workflow was dispatched; no production export/restore/migration or deployment occurred.

## Run 282 follow-up — D1 trigger semantics and PR #109 QA

- Production D1 schema has 24 application tables. Koin table definitions confirm integer-cent materialized balances in `koin_accounts`; immutable event ledger in `koin_ledger`; unique per-user ledger idempotency key; policy audit/version tables; batch tables; and round snapshots.
- Trigger-backed behavior: `koin_admin_operation_apply` provisions account + PROVISION ledger; `koin_round_validate_reservation` checks stake/balance; `koin_round_reserve_stake` moves available→reserved and writes ROUND_RESERVED; `koin_round_validate_settlement` validates snapshot/outcome/payout; `koin_round_apply_settlement` releases reserved stake and credits total payout only on MENANG, zero on KALAH, with ROUND_SETTLED_WIN/LOSS ledger. Conditional RUNNING→SETTLED update and unique idempotency keys protect against double settlement.
- `parseKoinCents` uses BigInt and rounds upward if any digits beyond two decimals are nonzero, matching the ZIP's absolute ROUND_UP rule for positive stake/provision inputs. Debits are generated by the settlement/reservation triggers as negative ledger deltas.
- Production user-role counts: active Admin 1, active Member 2, inactive Member 1, Owner 0. This means migration 0029's seed path would execute on a restored local snapshot if no Global policy exists; production currently has no policy rows.
- PR #109 CI #50128481773 passed 363/363, local migrations PASS, deploy SKIPPED. Latest QA branch head `154f212354765bfc1602a47c3a6f6d077a9cc0b6` has a rerun pending.
- Existing main integration test still executes migration 0029 and asserts 50% Global seed plus rejection of BATCH_QUOTA; on the QA branch those assertions are now explicitly labelled as legacy Gate0 blockers, not active v1.1 acceptance.
- No production writes, migrations, restore or deployment occurred.

## Run 282 progress ledger — final checkpoint

| Task | Branch / files | Latest reference | Validation |
|---|---|---|---|
| Rebase A/B isolation tests | `qa/gate0-koin-isolation-current-main-20261218`; `tests/gate0-koin-account-isolation.test.mjs`, `tests/koin-engine-d1.integration.test.mjs` | PR #108, head `69e224c6744f8ea28a8cd270885236aa562bad9f` | CI #50126207261 PASS 364/364; deploy SKIPPED |
| Retire stale PR | PR #107 | Closed as superseded by #108 | No merge/runtime changes |
| Restore verifier contract proposal | `qa/gate0-restore-verifier-zip-conformance-20261218`; `scripts/verify-restored-production-d1.mjs`, `tests/gate0-restore-verifier-contract.test.mjs`, `tests/production-backup-restore-workflow.test.mjs`, `tests/koin-engine-d1.integration.test.mjs`, `.github/workflows/biner-gate0-production-restore.yml` | Latest head `154f212354765bfc1602a47c3a6f6d077a9cc0b6`; PR #109 | Prior head CI #50128481773 PASS 363/363, local migrations PASS, deploy SKIPPED; latest exact-head rerun pending |
| Gate0 reports | `audit/gate0-v11`; GATE0_BASELINE, PUBLIC_BASELINE, API_INVENTORY, DATABASE_LEDGER_MAP, FRONTEND_ROUTE_MAP, OUTCOME_ADMIN_AUDIT, MARKET_REFERENCE_AUDIT, AUTH_ISOLATION_AUDIT, QA_RELEASE_BASELINE, GATE0_DECISION, evidence file | Latest known audit commit `9735d011a08a2d3d868f15b187e1c443204ffc0d` | Updated with Worker bundle, API, D1 triggers, ledger, Member wiring, market and CI findings |

**Current decision:** Gate 0 remains NO-GO. The restore verifier PR is a synthetic/local QA guardrail proposal; no production snapshot export or restore was run. Existing main tests still encode 0029's 50% seed and rejection of BATCH_QUOTA as legacy behavior; the QA branch labels those assertions as Gate0 blockers rather than active v1.1 acceptance.

**Next exact task:** poll PR #109 latest-head CI; if green, retain it as a draft QA proposal and continue the remaining Gate 0 evidence. Next independent checks: verified HTTP status/smoke for public routes and the active Worker's actual cron schedule; keep production read-only.

## Run 282 follow-up — Cloudflare deployed architecture and API/UI wiring

- Fresh Cloudflare Worker diagram recheck: active deployment remains v89 at 100%; Cron trigger is `* * * * *` (every minute). The deployed `scheduled()` handler invokes `settleDueRounds(env)` via `ctx.waitUntil` and logs errors, so backend recovery retries due rounds every minute.
- Member API inventory confirmed from deployed `src/koin-engine.js`: `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, `POST /api/koin/rounds`, `GET /api/koin/policy`, `GET /api/koin/ledger`.
- Admin API inventory: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`, `GET /api/admin/koin/accounts/:id`; `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/:id/provision`.
- The deployed Member UI has no calls to the six Member Koin endpoints. Admin UI calls overview/policies and submits Global/Per User/provision; no pause or batch endpoint is called from Admin UI. API route schemas, auth and handler ownership are source-inspected; rate-limit policy and external consumers remain BELUM DIKETAHUI.
- PR #109 latest head `154f212354765bfc1602a47c3a6f6d077a9cc0b6` rerun CI #50129792578 was IN_PROGRESS at the last poll. Prior head CI #50128481773 passed 363/363.
