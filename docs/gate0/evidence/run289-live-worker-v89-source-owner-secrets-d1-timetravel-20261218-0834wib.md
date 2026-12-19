# Run 289 — live Worker source lineage, Owner secret preflight, D1 contract and Time Travel

**Timestamp:** 2026-12-18T08:34:14+07:00 (UTC 2026-12-18T01:34:14Z)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — PASS; archive integrity and 64/64 manifest checks PASS.

## 1. Repository and CI identity

- Main HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Audit branch before this update: `audit/gate0-v11` at `dc72518d0ff37a4863e11a0338dca1bd5a6eba74`.
- Audit PR #60 is open/Draft. Compare against current main: 801 commits ahead / 5 behind; merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit-head Actions #1717 completed SUCCESS. Main Actions #1670 completed SUCCESS; validation passed and production Worker deploy job was SKIPPED.
- PR #102 Owner security candidate: head `7390f5c539a491c852227a475b2b623372671511`, Actions #1484 SUCCESS, deploy SKIPPED; PR open/unmerged, zero submitted reviews, base merge point is stale relative to current main.
- PR #113 Global-seed correction: head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`, Actions #1694 SUCCESS; PR remains Draft/open, deploy SKIPPED.
- PR #81 Koin engine candidate: head `3fec7f18fd3ddb6c0326239702b794fa52597d23`, Actions #1152 SUCCESS; branch is 77 ahead / 38 behind current main, so historical CI is not current-main acceptance.

## 2. Production Worker source lineage

Cloudflare control-plane reads show:

- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, **100% traffic**.
- Version metadata script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Worker v89 source map from `content/v2` was parsed without publishing source or secret values. All **9/9** embedded source modules exactly match GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (commit time `2026-12-15T04:28:49Z`). This resolves the previous v89 source-commit uncertainty.
- The v89 source is not current main. Its compiled bundle contains legacy `.vxc` symbols and does not contain the canonical `BTC/USDT` / `XAU/USD` symbols, `BATCH_QUOTA`, or the `0.89` payout contract. It is the 15-Dec 1.85x–1.95x contract.
- Version v88 remains unmapped. Version-detail metadata exposes its ETag and upload metadata, while the documented current-content endpoint has no historical version parameter. v88 source and rollback compatibility remain **BELUM DIKETAHUI**.

## 3. Owner identity and secret preflight

- Main `scripts/check-owner-secrets.mjs` requires the names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; it checks names only and does not read secret values.
- Current Cloudflare v89 secret-name inventory contains only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. All three required Owner names are absent. The same four-name inventory is visible in v89 settings.
- Production D1 role counts: 1 ACTIVE Admin, 3 ACTIVE users, 0 Owner; `owner_guard` has 0 rows.
- PR #102 candidate declares the three required names in `wrangler.jsonc`, but is open/unmerged and has no independent review. Its custody document leaves designated Owner, bootstrap approver, primary/recovery custodians, reset authority, and control-username-to-promoted-identity relationship **BELUM DIKETAHUI**.
- No secret values were requested, returned, generated, written or rotated. No Owner was provisioned.

## 4. Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, Cloudflare storage version `production`, 24 tables, 438272 bytes.
- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Counts: legacy `wallets` 18; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0; `koin_admin_operations` 0; `owner_guard` 0.
- Global policy control singleton is unpaused (`is_paused=0`); no effective policy rows exist.
- Live `koin_rounds` DDL restricts symbols to legacy `.vxc` values. Table CHECK admits the string `BATCH_QUOTA`, but live trigger `koin_round_probability_only` rejects every non-`PROBABILITY` round and any batch ID/position. `koin_policy_config_only_winrate` also restricts Global policy to `PROBABILITY`.
- Live payout constraints remain win-profit **85–95%** and total multiplier **1.85x–1.95x**, including trigger arithmetic. The active package requires win-profit **89–95%**. The current main `src/koin-engine.js` has canonical symbol strings but no `BATCH_QUOTA` implementation and no 89–95% bound. Production D1 remains incompatible.
- Every database query was SELECT-only. `rows_written=0`; `changed_db=false`.

## 5. Backup/restore and public baseline

- D1 current Time Travel bookmark lookup succeeded; a timestamp approximately 7 days old returned a bookmark. A 30-day timestamp lookup returned Cloudflare HTTP 500 / error 7500. Effective account retention/plan remains **BELUM DIKETAHUI**.
- Official D1 docs state Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid; restore replaces the database contents. The D1 export API warns an in-progress export can make the database unavailable to serve queries. No export, restore or production write was attempted in this run.
- Direct public fetch attempts for `/`, `/privacy`, and `/terms` returned an internal access error from the web retrieval layer. This is not an HTTP status and does not prove site downtime. Existing Run 288 desktop screenshot artifacts remain; numeric pixel-diff and current route HTTP baseline remain PARTIAL.

## 6. Decision

**GATE0_DECISION: NO-GO.** The v89 source mapping is now evidenced, but Owner authority/secrets/review, v88 rollback lineage, production-snapshot restore, public route/pixel comparison, canonical symbol migration, BATCH_QUOTA, and 89–95% payout remain unresolved.

**Production boundary:** public/auth pages, Worker, D1 schema/data, balances, legacy wallets, Koin ledger, rounds, settlements, users, sessions and secrets were not changed. No migration, DDL, DML, provisioning, export/restore or deployment occurred.
