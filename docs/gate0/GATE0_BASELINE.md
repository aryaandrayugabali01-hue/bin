# BINER v1.1 — Gate 0 Baseline

**Audit timestamp:** 2026-12-24T04:35:00+07:00 (Asia/Jakarta)  
**Mode:** production read-only + isolated QA  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**ZIP integrity:** PASS; 64 file entries verified.

## 1. Resource identity

| Item | Verified value | Evidence |
|---|---|---|
| Repository | `aryaandrayugabali01-hue/bin` | GitHub repository metadata |
| Production branch | `main` | Git ref |
| Main HEAD | `242fe22363af465aa926dbb27acfd1e89f68d711` | GitHub refs/heads/main |
| Audit branch | `audit/gate0-v11` | Existing audit branch; reset to a main-based audit-only commit in this run |
| Worker | `biner` | Cloudflare Worker version/deployment API |
| Active Worker version | `89` | Version ID below |
| Version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` | Cloudflare version metadata |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` | Cloudflare deployment metadata |
| Traffic | `100%` to v89 | Deployment version allocation |
| Domain | `https://biner.my.id` | Existing project domain |
| D1 binding | `DB` | Worker version binding metadata |
| D1 database | `biner-db` | Cloudflare D1 metadata |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` | Cloudflare D1 metadata |
| D1 applied migration | `0028_winrate_multiplier_contract.sql` | Read-only D1 migration history |

Worker v89 binding names observed (values intentionally omitted): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner/bootstrap binding was present in this active version metadata.

## 2. Production D1 snapshot

Read-only D1 inspection found 24 tables. Role counts: 1 Admin and 11 Member accounts. Owner count is 0; `owner_guard` row count is 0. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent.

| Data set | Production rows |
|---|---:|
| `koin_accounts` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_admin_operations` | 0 |
| `owner_guard` | 0 |
| Legacy `wallets` | 18 |
| Legacy `ledger` | 0 |
| `deposit_requests` | 0 |
| `withdrawal_requests` | 0 |
| `exchange_trades` | 0 |
| `user_notifications` | 0 |
| `idempotency_requests` | 0 |

The production stake-bound trigger still allows up to 10,000,000 cents (100,000.00 Koin). Migration 0032 (50,000.00 cap) is not applied. Migration 0031 (Global 50.00% seed) and 0033 (retire batch-table writes) are also not applied.

## 3. Source identity

Current main source blob SHAs:

| File | Blob SHA |
|---|---|
| `src/index.js` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` |
| `src/ui.js` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` |
| `src/koin-engine.js` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` |
| `wrangler.jsonc` | `84e55f60f5cb42f15f70cb381be81dd0cae59f3f` |
| `package.json` | `5ce224a3336194fd0bce29eb16096afa3c8deceb` |

Main HEAD commit `242fe223...` adds only `docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`; it does not change runtime source. The Library ZIP and BOS overrides above remain the active authority for this audit.

## 4. QA and PR state

- Main validation run `51418185764`: success; deployment job skipped.
- PR #161 QA branch HEAD: `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`; validation run `51443516340` was in progress at the timestamp above.
- PR #161 remains Draft; it is not production.
- PR #166 remains Draft and contains migration 0038 (12-symbol catalog) and migration 0041 (QRIS Koin Top Up). Both conflict with the current four-symbol / Top Up disabled authority and are not mergeable under this contract.
- PR #169 is audit-only and is based on PR #166; it must not be treated as a clean main-based release branch.
- PR #127 is merged. PR #102 remains auth/security-only.
- Main source already contains the atomic GLOBAL pause predicate; PR #103 must not be cherry-picked.

## 5. Safety statement

Production D1 inspection used SELECT/PRAGMA/schema reads only. `rows_written=0`; `changed_db=false`. No production Worker upload/deployment, traffic change, secret change, user mutation, balance mutation, ledger mutation, round creation, settlement, or public-page edit occurred.

## 6. Gate 0 status

**NO-GO.** Critical blockers remain: Owner bootstrap/assignment/auth generation parity, D1 migration parity, public route/screenshot baseline, complete Market Reference feed mapping, and a verified rollback bridge against both D1 0028 and the approved post-migration schema.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.
