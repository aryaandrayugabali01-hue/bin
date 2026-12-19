# Run 285 — Owner custody and restore-path verification

**Timestamp:** 2026-12-18T04:23:47+07:00 (2026-12-17T21:23:47Z)  
**Task ID:** `G0-RUN285-VERIFY-OWNER-ISSUANCE-CUSTODY-AND-RESTORE-REHEARSAL-PATHS`

## 1. Authoritative package integrity

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Expected and actual SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS.
- Root `MANIFEST.json`: 64/64 payload files matched declared byte length and SHA-256.
- Package status in the manifest: final documentation/mockup reference, ready to begin Gate 0; it is not a source-code or deployment package. Root `README.md` is highest authority; `99_ARSIP_NON_AKTIF` is historical only.

## 2. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`
- Audit branch: `audit/gate0-v11`; pre-run HEAD: `8fd08178ff480aa0566ef73a74fd5376349a8dcf`; existing audit PR #60 remains the target.
- Worker: `biner`; active version 89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Previous deployment: version 88 `e24e7101-f494-4947-844a-e8c5a5b2721d`, deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`, created `2026-12-15T03:48:04.136186Z`.
- D1: binding `DB`, database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 application tables, 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.

## 3. Owner issuance and custody

### Live Cloudflare binding inventory

The Worker secrets endpoint was called with GET and only the returned binding names were retained. No secret values were read.

Present names:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Required by main `scripts/check-owner-secrets.mjs` but absent:
- `OWNER_USERNAME`
- `OWNER_PASSWORD`
- `BINER_BOOTSTRAP_KEY`

Official API documentation confirms this endpoint lists secret binding names: https://developers.cloudflare.com/api/workers/secrets/methods/list/

### Live D1 identity counts

SELECT-only results:
- `users`: 4 total; role/status aggregation: 1 ACTIVE admin and 3 ACTIVE users.
- `owner_guard`: 0 rows.
- `sessions`: 3 rows.
- Owner-role user count: 0.
- No user IDs, emails, passwords, session tokens or personal records were selected.

### Source behavior

- `src/index.js` `controlLogin` selects `OWNER_USERNAME` and `OWNER_PASSWORD` for Owner login (around lines 437–442).
- `POST /api/owner/bootstrap` requires a 64-character hexadecimal `BINER_BOOTSTRAP_KEY`, dual rate limiting, constant-time key comparison, and atomic singleton `owner_guard`/role/session/audit handling (around lines 817–895).
- Main PR #112 is merged as `5702e7c`. Its preflight is GET-only and checks the three required names before production D1 migrations. Main CI #50152270248 passed 374/374; deploy job was SKIPPED.

**Conclusion:** no Owner identity is provisioned and required Owner bindings are absent. Owner credential custody is not established. This is a verified production blocker, not a source-code assumption.

## 4. D1 schema and operational rows

Live D1 SELECT results:

| Object | Rows |
|---|---:|
| `users` | 4 |
| `owner_guard` | 0 |
| `sessions` | 3 |
| `koin_accounts` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_policy_batches` | 0 |
| `koin_policy_audit` | 0 |
| `koin_admin_operations` | 0 |
| legacy `wallets` | 18 |
| legacy `ledger` | 0 |

Production trigger definitions currently reject non-PROBABILITY rounds and enforce 85–95% winning profit / 1.85x–1.95x total multiplier. Koin schema exists, but production has no Koin account, ledger, round or policy records.

## 5. Restore and rollback path

### D1 restore workflow

- Workflow `.github/workflows/biner-gate0-production-restore.yml` is enabled and has only `workflow_dispatch`.
- It exports production D1 read-only to ephemeral runner storage, restores the export to isolated local D1, applies current-main migrations, checks SQLite integrity and foreign keys, validates schema/policy, runs source packing, `npm run check`, `npm test`, then deletes temporary snapshot files.
- This workflow does not restore production D1. It was not dispatched in this run; the connected GitHub actions available here are GET/read tools and do not expose a workflow-dispatch action.

### Concrete restore-verifier blocker

- Current main `migrations/0029_seed_global_winrate_50.sql` inserts a 50.00% Global policy and audit row whenever none exists.
- The active ZIP does not specify an initial 50% Global target; the initial value is not stated in the root README, Master Plan, final product decision, 11-Dec revision or Admin Winrate spec. It remains BELUM DIKETAHUI.
- Current `scripts/verify-restored-production-d1.mjs` explicitly asserts that the `global-winrate-default-50-20261215` row is absent.
- Production is at migration 0028. A read-only export restored locally and migrated with current main will apply migration 0029 and create the row the verifier rejects. Therefore the current restore rehearsal is expected to fail until the migration/default contract is reconciled with the active ZIP.
- Migration 0030 expands the table CHECK to mention BATCH_QUOTA, but its recreated `koin_round_probability_only` trigger still aborts unless distribution mode is PROBABILITY and batch fields are NULL. It also preserves 85–95% payout constraints.

### D1 Time Travel

- D1 metadata reports `version=production`; the Time Travel current-bookmark endpoint returned a bookmark.
- Cloudflare docs updated 2026-12-08 describe automatic Time Travel, 7-day retention on Free / 30-day on Paid, and warn that restore overwrites the database: https://developers.cloudflare.com/d1/reference/time-travel/
- Account plan/retention tier is BELUM DIKETAHUI. No restore call was made.

### Worker rollback

- Deployment history contains v89 and previous v88. The v88 version object is still available; its bindings include the same existing D1 UUID and the same four non-Owner secret names.
- Cloudflare docs say rollback creates a new deployment with the selected version at 100% traffic and does not revert connected D1 resources: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- No rollback was performed. Runtime compatibility with the current D1 schema and a full rollback rehearsal remain BELUM DIKETAHUI.

## 6. Public baseline revalidation

Fresh web opens were attempted for:
- `https://biner.my.id/`
- `https://biner.my.id/privacy`
- `https://biner.my.id/terms`
- `https://biner.my.id/admin/login`
- `https://biner.my.id/owner/login`

All returned internal “URL is not accessible” tool errors. No HTTP status, screenshot or hash is claimed. The last verified baseline remains Run 282: ten routes HTTP 200 and five canonical mobile screenshots at 390×844; desktop and pixel-diff acceptance remain incomplete.

## 7. CI and release evidence

- Main push CI #50152270248: SUCCESS.
- Full local migration history: PASS.
- `npm run check`: PASS.
- `npm test`: 374/374 PASS.
- Production deployment job: SKIPPED.
- Current `.github/workflows/deploy.yml` requires manual workflow dispatch, explicit release/migration/deploy approvals, exact audit HEAD with `GATE0_DECISION: GO`, backup/restore evidence PASS, Worker rollback evidence PASS, and change reference.

## 8. Change safety and decision

- D1 queries: SELECT only; `rows_written=0`, `changes=0`, `changed_db=false`.
- Public pages/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/migrations: unchanged.
- Owner secrets, users, balances, ledger, rounds and settlements: unchanged.

**GATE0_DECISION: NO-GO.** Owner custody, restore rehearsal, Worker rollback, policy/outcome conformance and public visual comparison are still critical blockers.

**Next task:** `G0-RUN286-RECONCILE-RESTORE-VERIFIER-WITH-ZIP-AND-CLOSE-ROLLBACK-AND-PUBLIC-BASELINE-EVIDENCE`. Continue read-only source and QA-path verification; no production migration or deployment.
undefined