# Run G0-R685 — authority, deployed Worker source and production D1 recheck

**Timestamp:** 2027-01-01T14:29:47+07:00 (Asia/Jakarta)  
**Mode:** production metadata / SELECT-only D1 / isolated GitHub CI evidence.  
**Result:** Gate 0 remains NO-GO.

## 1. Authoritative package

- Library file: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC/integrity: PASS.
- `MANIFEST.json`: 64 declared files; all 64 file sizes and SHA-256 values verified.
- Root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` were read. The ZIP's 0.89–0.95 payout range and BATCH_QUOTA text remain immutable historical package content; BOS's explicit 19 December / 15 December overrides control those exact scopes.

## 2. Repository authority reconciliation

- Pre-merge `main` HEAD: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`.
- Pre-merge root README and `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` promoted 1 January AC-1/AC-2/AC-3/AC-5 decisions that contradicted this run's direct BOS authority: active QRIS Top Up, 12 symbols and 1 Koin = Rp100.
- PR #180 changed only `README.md`, `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, `tests/member-koin-ui.test.mjs`, and `tests/product-contract-reconciliation.test.mjs`. It did not change Worker source, migrations, public/auth page source, bindings, secrets or production data.
- PR #180 exact-head CI #53085463879: SUCCESS; isolated full D1 migration and source/regression validation passed; production deploy job SKIPPED.
- PR #180 was marked ready and squash-merged. Merge commit: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. New `main` HEAD verified at that SHA; root README now states Top Up disabled, no Koin/Rupiah conversion, four visual-only symbols and five timeframes.
- Post-merge main CI #53107088704 was IN_PROGRESS at the last poll. Do not claim its final result until completed.
- Main branch metadata still reports `protected=false`.
- PR #181 promotes the conflicting QRIS/12-symbol/Rp100 contract and remains unmerged. Do not merge it under this authority.
- PR #183 remains Draft/open/unmerged. Its Owner-only Admin provisioning fix passed exact-head CI #53089804661 (422/422), but its base is the prior main SHA and GitHub currently reports mergeable=false. Rebase/update against `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab` and rerun exact-head CI before any merge decision.

## 3. Deployed Worker source fingerprint

Cloudflare GET of the deployed Worker script returned the multipart source package and source map. No Worker settings or code were changed.

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Deployment created: `2026-12-15T04:30:16.168586Z`.
- Raw multipart source bytes: 2,571,433.
- Raw multipart SHA-256: `b6d9aae29d2e64a71fda06fc5c63e5a780219fc7c7a50dabe842c56fe3200dec`.
- `index.js` module SHA-256: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.
- `index.js.map` SHA-256: `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`.
- Source map contains nine `sourcesContent` entries: public-shell, UI, legal-pages, market-data, three static-asset modules, Koin engine and Worker entry.
- SHA-256 and byte-length comparisons against current main raw paths differ for the nine entries. The static asset extra module is build-generated and requires build-aware normalization; core runtime entries also differ in byte length/content. Exact deployed-commit provenance and reproducible source-to-Worker parity remain BELUM DIKETAHUI. Do not infer that current main is deployed.
- The production Worker remains v89 after PR #180 merge; no deploy was run.

## 4. Production D1 read-only findings

Database: existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. D1 reports 24 tables and exactly 28 applied migrations, `0001_initial.sql` through `0028_winrate_multiplier_contract.sql`.

Read-only aggregates:
- Owner users: 0; `owner_guard` rows: 0.
- Admin ACTIVE: 0; Admin CLOSED: 1.
- Member ACTIVE: 5; Member CLOSED: 11.
- Koin accounts: 0; Koin ledger: 0; rounds: 0; policy versions: 0; policy audit: 0; policy batches: 0.
- `owner_guard` table exists.
- `admin_user_assignments` and `koin_topup_orders` tables are absent.
- `users.auth_epoch` and `users.auth_version` are absent.
- Worker secret-binding metadata contains only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

Schema/trigger facts:
- Live `koin_round_validate_stake_bounds` allows 10,000–10,000,000 cents (100.00–100,000.00 Koin); the required 50,000.00 upper bound is not live.
- `koin_policy_config_only_winrate` rejects non-PROBABILITY policy inserts.
- `koin_round_probability_only` rejects new non-PROBABILITY rounds.
- `koin_policy_batches` still exists and only has a no-delete trigger; no insert/update rejection trigger is present.
- `koin_rounds` retains a table CHECK that accepts BATCH_QUOTA values/columns even though its insert trigger rejects new non-PROBABILITY rounds.
- The Global 50.00% seed and 50,000.00 stake cap migrations are not applied.

All D1 queries were SELECT-only. Each query reported `rows_written=0` and `changed_db=false`. No D1 mutation occurred.

## 5. Public baseline and web access

Direct web-open probes for `/`, `/admin/login`, `/owner/login`, `/privacy`, and `/terms` returned “URL is not accessible via this tool.” This is not an HTTP status and does not establish route failure. No new screenshot or HTTP status was captured in this run. Existing baseline screenshots remain prior evidence and require exact deployment/version and viewport linkage.

## 6. Gate 0 decision

**GATE0_DECISION: NO-GO**

Critical blockers still open:
1. Production Worker source provenance and parity with the exact accepted source commit.
2. Owner credentials/bootstrap, singleton state, Owner-created Admin provisioning and assignment/session isolation.
3. Production D1 migration parity: Global 50% seed and 50,000 Koin cap; batch write guards.
4. Public HTTP/screenshot baseline recapture with exact deployment/version and consistent viewports.
5. Market provider mapping/freshness and four-symbol visual-only acceptance.
6. Backup/restore rehearsal, schema-aware Worker rollback and independent release control.

## 7. Change statement and next work

- Public/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Bindings/secrets: unchanged.
- Users, balances, ledger, rounds and settlements: unchanged.
- Repository change: PR #180 docs/tests only, merged to main; Gate 0 evidence remains on the audit branch.
- Next exact work: finish post-merge main CI; update PR #183 to current main and rerun exact-head Owner/Admin security QA; verify Worker source-to-build provenance; then complete public baseline and restore/rollback evidence.

## Follow-up after PR branch synchronization (2027-01-01 14:31 WIB)

- PR #183 branch `fix/gate0-admin-owner-provisioning-20270101` was synchronized with the four files merged by PR #180: `README.md`, `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, `tests/member-koin-ui.test.mjs`, and `tests/product-contract-reconciliation.test.mjs`.
- New exact PR #183 head: `954b41a081bd94837d8dbf976f49075e546db0d5`; GitHub now reports `mergeable=true`. PR remains Draft/open/unmerged.
- Exact-head Biner CI #53107309977 was IN_PROGRESS at last poll. The earlier 422/422 result applies to prior head `13ee9a7a5a5c1bf776de0a07531c76b80fe3cf07`, not the new synchronized head.
- Post-merge main CI #53107088704 remained IN_PROGRESS at last poll. No final result claimed.

## 8. Source-level outcome, ledger and market audit

### Current main candidate source (not production)
- `src/koin-engine.js` validates exactly `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; durations 15/30/45/60/300 seconds; stake 100.00–50,000.00 Koin; profit component 85–95% inclusive; total multiplier 18,500–19,500 basis points.
- `resolvePolicy` checks GLOBAL pause first, requires an active/effective GLOBAL policy, then selects an active/effective PER_USER override or falls back to GLOBAL. New rounds store a policy snapshot and version references. Admin policy rejects payout/multiplier/distribution/batch-size fields. `/api/admin/koin/batches` returns 410 LEGACY_FEATURE_DISABLED.
- Outcome is chosen server-side using the effective winrate; the round stores the immutable policy snapshot. Settlement is a conditional RUNNING-to-SETTLED update and uses the planned server outcome; payout profit is separately selected 85–95%.
- Koin engine references the market symbol only; it does not read price/ticker data to determine outcome.
- `src/ui.js` displays four symbol names and five round durations, but the Arena chart and quote feed are explicit “belum tersedia” placeholders. The confirmation sheet's disclosure is not the exact BOS-required sentence; it currently says the server uses a policy snapshot and the chart is visual, while effective winrate/source are shown separately. This remains an acceptance gap.
- The active Member renderer overrides legacy `profile` and `sim-wallet` views with Koin-specific views; legacy IDR/USDT prototype strings remain in unused legacy functions but are not the active Member profile/bag renderer.

### Deployed Worker v89 source (production)
- Deployed `src/koin-engine.js` still validates six legacy `.vxc` symbols (`XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`) and allows a 100,000.00 Koin maximum. This differs from current main's four-symbol / 50,000.00 contract.
- Deployed `src/market-data.js` requires PAXG/BTC/ETH/BNB/SOL/XRP, not the four BOS visual symbols. It tries Kraken, Binance and CoinGecko with a 5-second cache and 60-second max stale window. The deployed source does not prove the required four-symbol/five-timeframe feed.
- Deployed `src/index.js` still reads `ADMIN_USERNAME`/`ADMIN_PASSWORD` (and second pair) for direct Admin login and calls `ensureControlUser` to create a control account. This violates manual Owner-only Admin provisioning. PR #183 contains the non-production fix; production Worker v89 remains unchanged.

### Live D1 ledger triggers
- `koin_round_validate_reservation` checks initial RUNNING state and sufficient available balance before a round insert.
- `koin_round_reserve_stake` runs AFTER INSERT, moves stake from available to reserved, and appends one `ROUND_RESERVED` ledger row.
- `koin_round_validate_settlement` enforces RUNNING-to-SETTLED, immutable round/policy snapshot, due time, reserved balance and MENANG/KALAH payout math.
- `koin_round_apply_settlement` runs AFTER the terminal status update, releases reserved stake, credits total payout only on MENANG, and appends one `ROUND_SETTLED_WIN` or `ROUND_SETTLED_LOSS` ledger row.
- `koin_ledger_no_update` and `koin_ledger_no_delete` make ledger rows immutable; `koin_accounts_no_delete` protects account rows. These triggers exist in production D1, but there are no account/ledger/round rows, so end-to-end production settlement has not been accepted.
- `koin_policy_batches` still only has a no-delete trigger. INSERT/UPDATE guards are not live.

## 9. Owner/Admin test refinement
- The new Wrangler+D1 integration test now exercises Owner manual Admin provisioning, duplicate identifier rejection, Admin login, no password-hash disclosure, and Member/Admin denial on the Owner route.
- First CI attempt #53107780582 failed because the test sent Member/Admin tokens under their own cookie names; the Owner route intentionally reads only the Owner cookie and returned 401. The test was corrected to present valid Member/Admin session tokens under the Owner cookie name, exercising role authorization and expecting 403.
- Corrected test commit: `ad83c8a847a96dc61e8b1af9d64aba187762be59`. Exact-head CI result is pending; no pass is claimed.

## 10. Restore and rollback metadata
- D1 Time Travel bookmark API returned a current bookmark and historical bookmarks for 2026-12-24T00:00:00Z and 2026-12-08T17:00:00Z. No restore was executed.
- Worker deployment history retains v89 (current, 100%) and v88 (prior deployment) as available versions. No rollback was executed or rehearsed.
- Backup/restore and Worker rollback are therefore available as metadata/history, but operational restore/rollback acceptance remains BELUM DIKETAHUI.

## 11. Owner-only manual Admin provisioning regression result

- PR #183 branch now includes a Wrangler+D1 integration test that creates a single Owner through the guarded bootstrap flow, provisions a managed Admin through `POST /api/owner/admins`, verifies Admin login, verifies duplicate identifier returns 409, verifies password hash is not exposed, and verifies Member/Admin sessions cannot use the Owner route.
- First attempt #53107780582 failed because the test sent non-Owner sessions under their own cookie names, producing the expected route-level 401 rather than reaching role authorization. The test was corrected to present those valid session tokens under the Owner cookie name so the role guard is exercised and returns 403.
- Corrected head: `ad83c8a847a96dc61e8b1af9d64aba187762be59`. CI #53108239448: `npm run check && npm test`, 422/422 PASS, 0 failures, full isolated D1 migration PASS, production deploy SKIPPED.
- PR #183 remains Draft/open/unmerged. Production Worker v89 still contains the legacy direct Admin-secret bootstrap; this QA pass does not change production.
