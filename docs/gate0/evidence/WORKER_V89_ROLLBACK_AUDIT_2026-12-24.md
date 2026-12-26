# Worker v89 and D1 0028 Rollback Compatibility Audit

**Audit date:** 2026-12-24  
**Latest audit timestamp:** 2026-12-24T04:35:00+07:00  
**Result:** `WORKER_ROLLBACK_VERIFIED: FAIL`  
**Scope:** Read-only production Worker/D1 inspection plus isolated QA regression work. No production deployment or database mutation.

## 1. Active production identity

- Worker: `biner`
- Active version: v89
- Version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Traffic: 100%
- Version created: 2026-12-15T04:30:15.055542Z
- D1 binding: `DB`
- D1: `biner-db`
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`
- D1 applied migration: 0028

Active v89 binding names (values omitted): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap binding names are absent.

The previously retrieved multipart Worker source was 2,571,433 bytes with SHA-256 `7fea00ed3868be1a9b628417104664b9527e9d2d8680e1c94bd1a9e77c831d9f`. Its source map includes `src/index.js`, `src/koin-engine.js`, and `src/ui.js`.

## 2. Confirmed rollback incompatibilities

### Auth generation and assignment

The v89 source has no `auth_epoch` or `admin_user_assignments` enforcement. The production D1 0028 schema also lacks `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments`.

The production Admin Member-list handler is not scoped by active Admin–Member assignments. After the approved assignment migration, v89 would not enforce the required ownership boundary. v89 is therefore not an acceptable rollback target after the auth/assignment migrations.

### Owner/bootstrap

Production has 0 Owner accounts and 0 `owner_guard` rows. The active v89 Worker version does not expose Owner username/password or bootstrap-key bindings. Owner bootstrap and recovery are not production-ready.

### Stake and market contract

Production D1 0028 still has a stake-bound trigger maximum of 10,000,000 cents (100,000.00 Koin). Approved main migration 0032 changes the new-round cap to 5,000,000 cents (50,000.00 Koin), but it is not applied.

The old v89 source uses the legacy six-symbol `.vxc` catalog. The active product authority requires four visual reference symbols: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. A 12-symbol expansion in PR #166 is not authorized by the current authority. Five-minute round duration remains an approved duration and is not listed as a rollback incompatibility.

### Global policy and batch retirement

Production has 0 `koin_policy_versions` rows. Migration 0031 Global 50.00% seed is not live. Migration 0033 additional batch-table write guards are not live. Migration 0028 already constrains new round records to PROBABILITY and blocks batch fields, but `koin_policy_batches` remains present.

## 3. QA rollback-bridge remediation in PR #161

At QA branch head `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`, the candidate now includes:
- Schema capability detection for `auth_epoch`, Admin–Member assignment table, and required Koin migrations.
- D1 0028 compatibility mode for Member-only sessions.
- Admin/Owner routes fail closed with 503 until auth generation and assignment schema are present.
- Koin APIs fail closed until the approved Koin policy/stake/retirement and auth migrations are present.
- Legacy Member password change revokes all sessions before issuing a new session.
- Regression test for Member login/session, password change revocation, blocked Admin/Owner bootstrap, and blocked Koin API on isolated D1 0028.

Exact-head CI run `51443516340` was in progress at the latest audit timestamp. The remediation is not accepted until CI is green and QA covers D1 0028, auth_epoch-only, and complete assignment schema states.

## 4. Current PR authority reconciliation

- PR #127 is merged and remains the product reconciliation reference.
- PR #161 is a Draft QA/auth/assignment candidate.
- PR #166 is Draft and contains migration 0038 (12-symbol catalog) and migration 0041 (QRIS Top Up). Those changes conflict with the current authority: four symbols and Top Up disabled. Do not merge them.
- PR #169 is audit-only and is based on PR #166. It is not a clean main-based application branch and must not be merged as product code.
- PR #103's atomic Global pause behavior is present in current main; do not cherry-pick PR #103.
- PR #102 is auth/security only.

## 5. Gate decision

`WORKER_ROLLBACK_VERIFIED: FAIL`

Do not use v89 as rollback target after applying auth_epoch and assignment migrations. The PR #161 fail-closed bridge is a QA remediation, not a production release. A complete rollback rehearsal must prove behavior on D1 0028, intermediate auth schema, and the full approved schema without weakening Member ownership or Admin/Owner enforcement.

## 6. Safety boundary

Production D1 reads only; no writes or migrations. No Worker upload/deployment, traffic change, secret update, user provisioning, balance/ledger/round/settlement mutation, or public-page change.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.
