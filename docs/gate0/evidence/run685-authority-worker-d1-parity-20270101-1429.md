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
