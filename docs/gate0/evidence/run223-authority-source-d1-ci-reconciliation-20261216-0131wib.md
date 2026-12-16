# Run 223 — authoritative package, deployed Worker, production D1 and CI reconciliation

**Timestamp:** 2026-12-16T01:31:53+07:00 (Asia/Jakarta)  
**Mode:** production read-only; GitHub audit-branch documentation only.

## 1. Authoritative package verification

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: PASS (`ZipFile.testzip() = None`); 65 archive entries.
- Root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; its manifest lists 64 non-manifest files and all 64 byte counts/SHA-256 values verified.
- The package README states that it is a final requirements package, not proof of implementation or deployment. Its rules remain the sole active product authority for this execution.

## 2. Repository and audit branch identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current `main` HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` (Run 206 backend acceptance checkpoint).
- `audit/gate0-v11` HEAD before this run: `838d5d7ff580160c45230080af89ece32e9cef87`.
- GitHub compare reports the audit branch as diverged from main (2,761 commits ahead, 33 behind). It is retained as an audit-only branch; no rebase or merge was attempted.
- Current main source commit and deployed Worker version are not proven to be identical; Cloudflare version metadata does not expose a source commit annotation. Exact Worker-to-commit mapping remains **BELUM DIKETAHUI**.

## 3. Deployed Worker and binding

Cloudflare API read:
- Worker: `biner`
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Active Worker version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, version number 89.
- Deployment created: `2026-12-15T04:30:16.168586Z`.
- Traffic: 100% to version 89.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret names visible in Worker settings: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap/control secret names (`OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`) are present. Values were not requested or read.

## 4. Production D1 read-only snapshot

Database metadata:
- Name: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; version `production`.
- File size reported: 438,272 bytes.
- `d1_migrations`: 28 rows; latest applied migration `0028_winrate_multiplier_contract.sql` at `2026-12-15 04:30:11`.
- Current main CI validates a 30-migration local history; production has not applied 0029/0030.
- Direct `sqlite_master` inspection returned 25 table objects (including Cloudflare's `_cf_KV` and `d1_migrations`). The D1 list metadata field `num_tables` returned 0 and is treated as non-authoritative/deprecated because the read-only catalog query shows the actual objects.

Koin/account counts (SELECT COUNT only):
| Table | Rows |
|---|---:|
| `koin_accounts` | 0 |
| `koin_admin_operations` | 0 |
| `koin_ledger` | 0 |
| `koin_policy_versions` | 0 |
| `koin_policy_audit` | 0 |
| `koin_policy_batches` | 0 |
| `koin_rounds` | 0 |
| `owner_guard` | 0 |
| `wallets` (legacy) | 18 |
| `d1_migrations` | 28 |

Role counts (no identities disclosed): 1 `admin`, 3 `user`; no Owner role is present in the returned role grouping. `koin_policy_control` exists and is unpaused, but there are no policy-version rows and no Koin accounts. A Time Travel bookmark is available; this is capability evidence only, not a restore drill.

Every production D1 query in this run was SELECT-only. Across all query responses: `rows_written=0`; `changed_db=false`. No migration, DDL, DML, export, provisioning or restore was run.

## 5. Active source and schema contract audit

Current main `src/koin-engine.js` shows:
- Global policy is resolved as default; an active Per User policy overrides only the matching session user; Global pause blocks all new rounds.
- Effective distribution is hard-coded to `PROBABILITY`; `batchSize` is null. Round creation persists `distribution_mode='PROBABILITY'` and calculates `planned_outcome` server-side.
- The payout generator currently selects winning profit percent 85–95 inclusive, with total multiplier 1.85x–1.95x. Migrations 0027/0028 and production triggers enforce the same 85–95% profit range.
- The active ZIP requires random winning factor `r=0.89–0.95`, so the profit range must be 89–95% and total payout 1.89x–1.95x. The deployed source/schema currently allow 85–88%, which violates the ZIP.
- Both `koin_policy_config_only_winrate` and `koin_round_probability_only` reject `BATCH_QUOTA`; the table enum alone is not evidence that the mode works.
- Current main imposes 100.00–100,000.00 Koin stake bounds in code and migration 0026. The active ZIP does not define those limits; treat them as **BELUM DIKETAHUI**, not approved product rules.
- `parseKoinCents` uses integer cents and rounds positive fractional cents upward; this matches the ZIP's ROUND_UP requirement.
- Settlement uses a conditional RUNNING→SETTLED update and database triggers to update the Koin account and immutable ledger. This is source/schema evidence, not a production behavior test: there are no Koin account, round or ledger rows.

The main execution-state note saying BATCH_QUOTA was removed conflicts with the active ZIP. The ZIP is explicitly designated as sole authority, so that main-branch note and current source/schema are recorded as implementation drift, not a change to the product requirement.

## 6. CI, PR #102 and restore evidence

Current main:
- GitHub Actions run `49474712778` for `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: validation PASS; deploy job SKIPPED.
- Job log: `npm run check` PASS; isolated local D1 migration history through 0030 PASS; `npm test` 347/347 PASS.
- The local export/restore integration test creates two disposable local D1 roots, uses synthetic user/wallet/ledger rows, asserts `--local` and rejects `--remote`, exports local SQL and restores to a second local D1. It does not use a production snapshot.

PR #102:
- State OPEN, not merged; head `e5d20905b4afb343ba25251f740536b5328be3a2`; 43 commits; mergeable at inspection.
- Exact-head Actions run `49572372514`: validation PASS; local 30-migration history PASS; `npm run check` PASS; `npm test` 364/364 PASS; production deploy SKIPPED.
- Review submissions: 0; review threads: 0; requested reviewers: none. Independent human security review remains outstanding.

Production-snapshot restore:
- `.github/workflows/biner-gate0-production-restore.yml` is a manual `workflow_dispatch` workflow. It exports production D1 read-only to ephemeral runner storage, restores only into local D1, applies current-main migrations, verifies integrity/foreign keys/Global policy, runs checks/tests, then deletes snapshot files.
- This workflow was not dispatched in this run. The connected GitHub actions expose GET/read and rerun actions but no workflow-dispatch action; no production export was initiated. The existing synthetic local restore test is not a substitute for a production-snapshot restore drill.

## 7. Gate 0 decision and change boundary

**Gate 0 remains NO-GO.** Critical blockers:
1. Active ZIP requires BATCH_QUOTA, but current source and production triggers are probability-only.
2. Active ZIP payout factor 0.89–0.95 conflicts with current 0.85–0.95 implementation/schema.
3. Production has no Koin accounts, policy versions, policy audit, batches or rounds; therefore no effective Global policy or functioning Koin round can be accepted.
4. Owner secret names and owner_guard/Owner records are absent; PR #102 has no independent review.
5. Production D1 is at migration 0028 while current main validates through 0030.
6. Production-snapshot restore and Worker rollback have not been rehearsed.
7. Worker v89 source-to-commit mapping remains **BELUM DIKETAHUI**.
8. Public baseline still has previously documented positive MOU and same-viewport evidence gaps; this run did not re-run public routes.

Change boundary:
- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, legacy wallets, Koin ledger, rounds, settlements, accounts, users, sessions: unchanged.
- No secret values read or changed.
- Only audit-branch documentation is changed.
