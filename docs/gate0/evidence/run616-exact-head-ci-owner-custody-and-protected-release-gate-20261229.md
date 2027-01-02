# Run 616 — exact-head CI, Owner custody, and protected-release gate (2026-12-29)

Timestamp: 2026-12-29T23:22:09+07:00 (Asia/Jakarta)  
Mode: read-only production inspection; non-production QA branch changes only.

## 1. Active authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: `unzip -t` PASS; 65 entries including the package-root `MANIFEST.json`.
- Manifest: 64/64 listed file SHA-256 values verified.
- README, Master Plan, final product decision, 11 December revision notes, Admin Winrate specification, Gate 0 checklist, work breakdown, data contract, interaction flow, QA acceptance and change control were extracted and reviewed.
- BOS's later 15/19 December amendments govern their exact scope: PROBABILITY only; BATCH_QUOTA retired; default Global Winrate 50.00%; stake 100.00–50,000.00 Koin; no cash value/exchange rate/payment/Top Up; profit component r=0.85–0.95 step 0.01, separate from Admin Winrate.

## 2. Repository and candidate identities

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main HEAD from repository commit search: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Gate 0 evidence branch: `audit/gate0-v11`.
- PR #166 exact candidate HEAD: `751a151698a41249cdaf70857fc587ecd49a476d`; OPEN / DRAFT / NOT MERGED.
- PR #170 exact candidate HEAD after this run's release-gate fix: `0eae9c4ca8c33763fc21c12c23462e5a07d61747`; OPEN / DRAFT / NOT MERGED.

## 3. PR #166 exact-head CI closeout

Exact-head push run #4989 (`52554961795`) and PR run #4990 (`52554973184`) both completed SUCCESS on `751a151698a41249cdaf70857fc587ecd49a476d`.

- `npm run check`: PASS.
- Full migration history applied only to isolated local D1: PASS.
- `npm test`: 554/554 PASS, 0 failed, 0 skipped.
- Schema-aware Worker artifact retained: artifact ID `18158997673`.
- Both production Worker deployment jobs: SKIPPED.

This closes the prior test-syntax blocker only. It does not make PR #166 product-compliant or release-ready.

### Direct candidate source mismatch evidence

At exact PR #166 HEAD `751a151...`:

- `migrations/0041_koin_topup_qris.sql:1-2,118-153` explicitly creates Dipay QRIS Top Up and IDR-denominated order fields, including `amount_idr_units`, provider invoice and QRIS payload fields.
- `src/koin-topup.js:3-5,20-27,61-70,76-98` defines the Dipay API/callback, `IDR_PER_KOIN = 100`, IDR display fields, payment validation and `TOPUP_CREDIT` settlement.
- `src/index.js:8,713-728,765-805,821-833` imports Top Up handlers and exposes Dipay/Top Up routes and schema checks.
- `src/config/catalog.js:7-70` defines a 12-symbol candidate catalog and USD/IDR reference FX fields; this is not the locked four-symbol/five-timeframe visual-only Market Reference contract.

These source facts conflict with the active BOS authority. PR #166 remains OPEN / DRAFT / NOT MERGED and is not eligible for merge or production release.

## 4. PR #170 Owner, restore and review recheck

On prior exact candidate HEAD `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`:

- Biner CI #4898 / run `52495459245`: SUCCESS; local migration and regression steps passed; deployment SKIPPED.
- G0-537 Owner/Admin/Global-50 QA #36 / run `52495449377`: SUCCESS on disposable local D1.
- Production snapshot restore #980 / run `52495449413`: SUCCESS; production snapshot export was read-only and restoration/migrations were performed only in isolated local D1.
- Formal PR review submissions: 0.
- Requested individual/team reviewers: none.
- Secondary connected GitHub identity permission lookup returned `null`; it is not an available independent reviewer.

The candidate's Owner source uses direct Owner credentials and a separate 256-bit first-claim bootstrap path, singleton `owner_guard`, rate limiting, session generation and Admin–Member assignment checks. These are candidate-source/QA facts, not production Owner custody.

## 5. Release-workflow defect fixed on PR #170

The exact PR #170 workflow `.github/workflows/deploy.yml` previously gated deployment on workflow_dispatch and explicit YES inputs, and verified Gate 0/backup/rollback evidence, but the deploy job did not reference a GitHub Environment. Required environment protection therefore could not be proven to apply.

Non-production QA branch fix:
- Commit `93aca3299f8a9b2bb48c4ce9c17c1b6fbb63362e`: adds `environment: production` to `deploy-production`.
- Commit `0eae9c4ca8c33763fc21c12c23462e5a07d61747`: adds a regression test requiring the production environment and asserting Cloudflare API tokens are not job-scoped.
- Direct source assertion against the exact branch files: PASS.
- Exact-head Biner CI #5005 / run `52564073903`: IN_PROGRESS at evidence capture; dependency install was running, local migration and regression steps had not yet completed. No PASS is claimed for this new HEAD.

The GitHub Environment's actual required-reviewer configuration remains BELUM DIKETAHUI; this run only adds the workflow reference needed for environment protection to be enforceable.

## 6. Fresh Cloudflare production identity and D1 snapshot

Worker:
- Name: `biner`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Compatibility date: `2026-11-16`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Worker secret metadata names only:
- Present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- No secret values were retrieved or printed.

D1:
- Database version: `production`.
- Applied migration head: `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- 24 tables observed.
- `owner_guard`: 0 rows.
- `users` and `sessions`: no `auth_epoch` column.
- `admin_user_assignments`: table absent.
- Role/status aggregate: 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members; no Owner.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: all 0 rows.
- All D1 statements were SELECT/PRAGMA only; `rowsWritten=0`; `changed_db=false`.

## 7. Restore-retention evidence

- D1 metadata reports `version=production`, the storage subsystem that supports Time Travel.
- Cloudflare `GET /accounts/{account_id}/subscriptions` returned HTTP 403 requiring `billing:read`; actual account plan and exact retention remain BELUM DIKETAHUI.
- Official Cloudflare D1 documentation states Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid, and that restore overwrites the database in place:
  - https://developers.cloudflare.com/d1/reference/time-travel/
  - https://developers.cloudflare.com/d1/platform/limits/
- No production restore was attempted.

## 8. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers still open:
1. Production Owner credentials/bootstrap bindings absent; Owner and owner_guard are not provisioned.
2. Production D1 remains at 0028; 0031 Global seed, 0032 50,000 cap, 0033 batch archive write guards, 0035 auth_epoch and 0039 assignment schema are not live.
3. PR #170 has no formal independent human review; environment reviewer configuration remains BELUM DIKETAHUI.
4. PR #166 passes tests but remains incompatible with the active no-payment/no-Top-Up/no-IDR/four-symbol contract.
5. Exact-head CI for PR #170's new protected-environment fix is still running.
6. Backup retention plan is BELUM DIKETAHUI because the subscription endpoint is not authorized.
7. Market live feed/rights acceptance and full release/rollback/live acceptance remain incomplete.

## 9. Production change boundary

No public/auth page, production Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed. All production D1 inspection was read-only with `rowsWritten=0` and `changed_db=false`. The only source changes were on the non-production PR #170 QA branch; audit documents are confined to `audit/gate0-v11`.

## 10. Next task

`G0-617-PR170-PROTECTED-ENVIRONMENT-CI-CLOSEOUT-AND-OWNER-CUSTODY-RECHECK-001`

Close exact-head CI #5005, verify the protected-environment workflow regression, then continue production Owner custody, reviewer and restore-retention evidence without changing production.
