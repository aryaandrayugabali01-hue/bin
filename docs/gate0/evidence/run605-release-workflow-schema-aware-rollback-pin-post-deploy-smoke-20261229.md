# Run 605 — schema-aware Worker rollback pin and post-deploy smoke acceptance

Timestamp: 2026-12-29T16:27:29+07:00 Asia/Jakarta
Task ID: G0-605-RELEASE-WORKFLOW-SCHEMA-AWARE-ROLLBACK-PIN-AND-POST-DEPLOY-SMOKE-ACCEPTANCE-001
Decision: GATE0_DECISION: NO-GO

## Authority package

- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — PASS.
- ZIP CRC validation: PASS; 65 archive entries, no CRC errors.
- Manifest integrity: 64/64 file hashes PASS.
- Re-read root README, Master Plan and Gate 0 checklist. The 15 December PROBABILITY-only amendment and 19 December payout correction remain scoped overrides to the immutable 11 December package.

## Exact source and deployment identity

- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch before this run: 9cd30ab4cb6740f58ca7424751111af9890369d1.
- PR #170 candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- PR #170 candidate after Run 605 implementation: a936b02e3cfba460333860403bacb2219077d935.
- PR #170 remains OPEN / DRAFT / UNMERGED; formal review submissions=0.
- Production Worker biner: version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- D1 binding DB → biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## Production D1 read-only recheck

- Latest applied migration: 0028_winrate_multiplier_contract.sql (migration ID 28).
- Owner rows=0; owner_guard rows=0; active Admin rows=0.
- users.auth_epoch column absent; sessions.auth_epoch column absent; admin_user_assignments table absent.
- koin_rounds rows=0.
- Role/status aggregates: Admin/CLOSED=1; Member/ACTIVE=4; Member/CLOSED=11.
- All D1 operations in this run were SELECT-only. Cloudflare D1 metadata: changed_db=false; rows_written=0.
- No production DDL, DML, migration, provisioning, restore, Worker deployment, secret change or traffic change occurred.

## Payout authority reconciliation

- The deployed v89 source provenance commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f has MIN_WIN_PROFIT_PERCENT=85 and MAX_WIN_PROFIT_PERCENT=95; randomWinProfitPercent selects an inclusive integer 85–95.
- Its settlement formula computes the profit component with ceiling arithmetic and total return as stake plus profit. This matches BOS's 19 December correction: r=0.85–0.95, N=M×r, H=M+N, total 1.85x–1.95x.
- The deployed v89 source still has a 100,000.00 Koin stake maximum. Current main source and PR #170 candidate use the 50,000.00 Koin maximum. Production migration 0032 remains unapplied. This is a production parity blocker; no migration was run.

## Run 605 implementation on the existing QA candidate branch

Commit a936b02e3cfba460333860403bacb2219077d935 added:

- scripts/worker-version-control.mjs: read-only pre-deploy Worker version snapshot; exact single-new-version capture; latest deployment must be exactly that version at 100%; pinned version must not exist in the pre-deploy inventory; rollback reasserts only the captured schema-aware version through the documented Cloudflare Create Worker Deployment API and verifies the resulting deployment with a GET.
- scripts/post-deploy-smoke.mjs: post-migration checks for public home, Worker health, unauthenticated session rejection, closed-loop Koin settings, 50,000 stake cap, Top Up disabled, and 1.85x–1.95x total-return contract. Explicit SYSTEM_PAUSED responses are accepted as fail-closed state.
- tests/worker-version-control.test.mjs: snapshot/capture, no-new-version, ambiguous-version, wrong-active-deployment, 100% re-pin and old-version rejection coverage.
- tests/post-deploy-smoke.test.mjs: healthy runtime, pause, obsolete stake cap, authentication leakage and public-route failure coverage.
- tests/release-workflow-rollback.test.mjs: release ordering, smoke and failure re-pin guard coverage.
- .github/workflows/deploy.yml: capture the pre-deploy version inventory, deploy the schema-aware Worker, pin the exact new version at 100% before D1 migrations, run post-deploy smoke after migrations, and re-pin the retained schema-aware version if migration or smoke acceptance fails.

The workflow continues to require workflow_dispatch on main, explicit release authorization, explicit D1 migration approval, explicit Worker deploy approval, exact Gate 0 GO commit, backup/restore evidence and rollback evidence. The Cloudflare API token remains step-scoped; no secret value is logged. The rollback path does not target Worker v89 and does not issue a D1 down-migration.

## QA status at evidence capture

- Candidate Biner CI run #4883 (52491136959) was cancelled by the follow-up commit; the latest exact-head Biner CI #4886 (52491956371) is IN_PROGRESS.
- Exact-head production-snapshot restore #974 (52491948934) is IN_PROGRESS on head 6aea2163d21ff608e6fc5c18d2bacc4813faad31. Exporting production D1 read-only, verifying exact migration 0028, restoring the snapshot into isolated local D1, applying candidate migrations and verifying clone integrity/Global policy all passed; exact candidate source/regression suite remains in progress.
- G0-537 Owner/Admin/Global-50 QA #35 (52491948945) is IN_PROGRESS on the same exact candidate head; dependency installation and source-check setup passed.
- No production Worker deployment, production rollback, post-deployment live smoke or D1 mutation was attempted.

## Remaining blockers

1. Production D1 remains at migration 0028; migration 0032 stake cap and migration 0040 batch write-path retirement are not live.
2. Owner=0, owner_guard=0, active Admin=0, auth_epoch columns absent, Admin–Member assignment absent.
3. Owner secret custody remains unresolved from Run 604: required Owner secret names were absent; no secret values were read.
4. PR #170 remains Draft/unmerged with zero formal independent reviews.
5. Market feed licensing, freshness and live integration acceptance remain open.
6. Production live smoke, exact-head snapshot restore, production candidate publication and rollback acceptance remain unperformed.

## Change boundary

Public/auth pages: unchanged.
Production Worker/version/traffic: unchanged.
Production D1/schema/data: unchanged.
Balances, ledger, rounds, settlements, users, secrets, bindings and domain: unchanged.
Production SQL: SELECT-only, changed_db=false, rows_written=0.

## Next exact task

G0-606-EXACT-HEAD-RESTORE-AND-POST-DEPLOY-SMOKE-FAIL-CLOSED-RELEASE-GUARD-001 — complete exact-head CI and isolated production-snapshot restore; verify workflow smoke is skipped when the Cloudflare token is absent, and retain Gate 0 NO-GO until production parity, Owner custody, independent review and live acceptance are complete.


## Additional Gate 0 item 7 audit

Source inspection on main:
- src/index.js c2cd7b2ba170b2858e347dc96e1bc340ec1b2735, lines 129 and 653–662: /api/market calls getLiveMarketSnapshot.
- src/market-data.js d6913319fcdf4268022f8ef6cee02b157f24fc43, lines 175–318: public ticker providers Kraken/Binance/CoinGecko, required bases PAXG/BTC/ETH/BNB/SOL/XRP, 5-second TTL and 60-second stale threshold; updatedAt is fetch time.
- src/market-data.js lines 334–366: separate trade-market helper supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and is not wired through src/index.js.
- src/ui.js bb73f7d4692acde9a56854ede8ba950310c8e3b9, lines 4060–4069 and 5068–5108: authenticated Member refresh skips market API; Koin home and Arena render unavailable placeholders for the four required symbols.
- src/koin-engine.js 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4, lines 187–200: server outcome is policy-driven, not price-driven.

Gate 0 item 7 remains NO-GO because the required authenticated Member feed, XAU/USD/EUR/USD mappings, provider timestamp semantics, provider rights, rate-limit retry/backoff and visual loading/stale/disconnected states are not evidenced or implemented. No public page or market source was changed.



## Run 605 exact-head follow-up (2026-12-29T16:32:54+07:00 Asia/Jakarta)

- QA branch follow-up commit: 6aea2163d21ff608e6fc5c18d2bacc4813faad31. It adds the Cloudflare-token guard to the post-deploy smoke step, asserts that guard in regression tests, and adds the exact-head restore trigger.
- Exact-head Biner CI #4886 / run 52491956371: IN_PROGRESS; local full migration history passed; source/regression test step running.
- Exact-head production-snapshot restore #974 / run 52491948934: IN_PROGRESS; production snapshot export is read-only, exact D1 0028 watermark verified, isolated local restore and candidate migration chain passed, restored-clone integrity and Global policy checks passed; source/regression suite running.
- G0-537 Owner/Admin/Global-50 QA #35 / run 52491948945: IN_PROGRESS; dependency setup and source-check setup passed.
- No production Worker deployment, D1 write, provisioning, balance/ledger/round/settlement mutation or secret change occurred.



## Additional frontend rendering evidence

- src/ui.js bb73f7d4692acde9a56854ede8ba950310c8e3b9, line 5351 maps authenticated Member userArea to memberKoin* views and overrides legacy IDR/demo pages.
- src/ui.js lines 5060–5075 and 5079–5108 show Koin-only Member home/Arena and closed-loop disclosure; the required four Market Reference symbols are hardcoded as unavailable.
- Source scan found no Rp, IDR or DATA CONTOH labels in the active memberKoin* view functions. Static legacy IDR/DATA CONTOH strings are present in unauthenticated public/legacy views, which remain frozen.
- This is not a browser-level screenshot or live authenticated smoke acceptance.



## Additional Top Up inert-state evidence

- src/ui.js lines 5173–5177: Top Up placeholder is present, with a disabled “Segera Hadir” CTA and no action.
- No click-delegation handler for data-koin-log-tab was found. The category tab itself is not disabled, so it is an inert visual control rather than a working tab.
- No active Top Up route is present in src/index.js. Existing payment/money-movement retirement tests cover the disabled API boundary.
- No Top Up modal, bottom-sheet, payment request or ledger mutation was invoked or added.



## Additional outcome/admin source evidence

- Deployed-v89 source provenance commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f uses PROBABILITY as the active distribution mode; no BATCH_QUOTA execution branch is present in that source.
- The same source uses inclusive profit percent 85–95 and stake-plus-profit settlement. This matches BOS's 19 December amendment.
- Production D1 remains at migration 0028; Global seed 0031 and stake cap 0032 are not live. Owner and active Admin remain absent, so production policy/admin acceptance is still NO-GO.

