# Run 254 — Owner identity/custody trace and restore dispatch-path check

**Timestamp:** 2026-12-17T04:30:10+07:00 (Asia/Jakarta)  
**D1 read timestamp:** 2026-12-17T04:31:42+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN254-OWNER-IDENTITY-AND-SECRET-CUSTODY-TRACE-WITH-RESTORE-DISPATCH-PATH-CHECK`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authoritative package verification

- Library file `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` was reopened and materialized for this run.
- SHA-256 exactly matches the required value above.
- `unzip -t`: PASS; no archive errors.
- `MANIFEST.json`: 64 declared payload files; all 64 byte lengths and SHA-256 values match.
- Root `README.md` SHA-256: `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Active root README, master plan, product decisions, Admin Winrate specification, Gate 0 checklist, WBS, and release control were inspected. `99_ARSIP_NON_AKTIF` was excluded from active instructions.

## 2. Fresh repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `385b602261b5fa292bd6b5eb8afda3d467ec5ed6`.
- PR #60 remains OPEN and DRAFT, based on current main; exact head is the audit branch SHA above.
- Production domain: `https://biner.my.id`.
- Worker `biner`: active version v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Worker binding: `DB` → `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare deployment list and secret-name inventory were read using GET only. Secret names present: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap names are absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. No secret values were requested or read.

## 3. Production D1 read-only snapshot

- D1 schema query returned 25 table rows: 24 application tables plus Cloudflare internal `_cf_KV`. This is the observed `sqlite_master` inventory.
- D1 metadata endpoint reports `num_tables=0`, which conflicts with the SELECT-only `sqlite_master` inventory. Treat metadata `num_tables` as inconsistent; the SQL inventory is the observed schema evidence.
- Applied migration count: 28; latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Owner users: 0; `owner_guard`: 0; sessions: 3; auth attempts: 0; audit logs: 10.
- Legacy wallets: 18; legacy ledger rows: 0.
- Koin accounts: 0; Koin ledger: 0; policy versions: 0; policy batches: 0; rounds: 0; policy audit rows: 0.
- Read-only D1 queries reported `rows_written=0`; no DDL/DML or migration was executed. `changed_db=false`.

### Active production trigger evidence

- `koin_policy_config_only_winrate` rejects a GLOBAL policy unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`.
- `koin_round_probability_only` rejects every non-PROBABILITY round and any non-null `batch_id` / `batch_position`.
- `koin_round_validate_settlement` currently accepts `win_profit_percent` 85–95 and total multiplier 1.85x–1.95x.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin).

These active constraints conflict with the active ZIP: README line 172 and Admin Winrate spec define both PROBABILITY and BATCH_QUOTA; README line 151 defines a 0.89–0.95 win-profit factor (total return 1.89x–1.95x). The active ZIP does not establish a production stake minimum/maximum; the current trigger bounds therefore remain unapproved. This is a critical Gate 0 contract mismatch, not permission to migrate.

## 4. Owner identity and secret-custody trace

### Active-package facts

- `01_RENCANA/01_WORK_BREAKDOWN.md` lines 74–82 requires inspection of account creation, invitations, bulk provisioning, credential reset, and initial allocation.
- `03_AUDIT_TAHAP_0/02_CHECKLIST_AUDIT_TAHAP_0.md` lines 136–145 requires individual-account provisioning, username/credential issuance and reset, ownership checks, A/B isolation, and resource-ID tampering checks.
- A search of all active package folders (excluding `99_ARSIP_NON_AKTIF`) found no designated Owner identity, Owner username, secret custodian, bootstrap-key custodian, credential reset authority, or distribution procedure.
- Therefore the designated production Owner and secret custodian remain **BELUM DIKETAHUI**. No identity or credential was inferred from QA fixtures.

### Candidate PR #102 facts

- PR #102 remains OPEN/unmerged; head `ee168075587340bc12177e4d2d1bf82cc1a986b1`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Submitted GitHub reviews: 0; inline review threads: 0; requested reviewers: 0.
- Exact-head Actions #1413 / run `49834605631`: source pack PASS; 30 migrations applied only to isolated local D1 PASS; `npm run check` PASS; `npm test` 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO; deploy SKIPPED.
- Candidate `isValidBootstrapKeyFormat()` explicitly cannot prove entropy. A deterministic value derived from a fixed public input passed its shape heuristic. The operator CSPRNG generation/custody process is not defined in the active ZIP.
- Candidate integration fixture sets `OWNER_USERNAME=qa-owner-control` while the promoted Member A has a different QA email. The bootstrap key plus authenticated Member session selects the promoted Owner; configured control username is not bound to that Member identity. Whether this separation is intended is **BELUM DIKETAHUI**.
- Candidate code adds useful singleton, atomic-batch, fail-closed credential, rate-limit, CSRF, and synthetic isolation protections, but CI is not an independent human security review and does not establish the missing Owner identity/custody procedure.
- The candidate `wrangler.jsonc` declares the three Owner secret names, but the active production v89 secret-name inventory does not contain them.

### Decision

Owner readiness remains **NO-GO** because the active package requires provisioning/credential/reset audit but does not identify the designated Owner or secret custodians, production has no Owner/guard, Owner secrets are absent, and PR #102 has no independent human review. Do not generate or provision a production Owner identity from test fixtures.

## 5. Restore workflow and dispatch capability

- Current-main `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. It exports the production D1 snapshot, restores to isolated local D1, then applies current-main local migrations before its checks. That is a restore-plus-migration test, not exact snapshot equivalence.
- Candidate PR #102 adds required boolean `confirm_production_export=true`, checks out the exact dispatched candidate, restores the snapshot to isolated local D1 without applying migrations to the snapshot, compares integrity/foreign keys/schema/table-content hashes, runs source/check/test, and removes temporary SQL files.
- The candidate workflow explicitly warns that production export can temporarily block D1 queries and requires D1 Write permission.
- The connected GitHub toolset provides GET-based workflow reads and rerun operations for existing jobs, but exposes no workflow-dispatch action/API. The current run therefore could not dispatch the workflow through the available connector.
- No workflow run, production export, local snapshot restore, D1 restore/undo, or Worker rollback was initiated. Time Travel bookmark and previous Worker v88 remain references only, not recovery acceptance.

**Restore acceptance: NOT VERIFIED.** The missing dispatch capability is a concrete connector limitation; production export/restore was not substituted with an unapproved direct mutation-capable request.

## 6. Current audit-branch CI

- PR #60 exact current head `385b602261b5fa292bd6b5eb8afda3d467ec5ed6`: Actions #1456 / run `49898378142` completed SUCCESS.
- Validation job: source packing PASS; full migration history applied only to isolated local D1 PASS; `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 TODO.
- Production deploy job: SKIPPED.
- This is audit-branch CI evidence only, not production release acceptance.

## 7. Production boundary

Public/auth pages, Worker version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secret values were not changed. No DDL/DML, migration, provisioning, export, restore, deployment, or rollback occurred. All D1 reads were SELECT-only.

## 8. Gate 0 decision

**GATE 0: NO-GO.** Critical unresolved items include Owner identity/custody and independent review, restore acceptance, active-ZIP versus production BATCH_QUOTA/payout constraints, and the still-open public visual baseline and other Gate 0 acceptance items.

**Next exact task:** `G0-RUN255-CURRENT-MAIN-API-OWNER-SCOPING-AND-RESOURCE-ID-TAMPERING-TRACE`. Trace every Member/Admin/Owner endpoint on current main, prove session-derived owner scoping and direct-resource-ID rejection, and update the API/auth decision matrix with source-line and regression evidence. Continue on the existing audit branch; no production mutations.


## 9. Run 254 supplemental — CSPRNG generation utility added to existing security candidate

To address the reproducible operator-key-generation gap without provisioning any secret, the existing PR #102 branch `security/owner-guard-final-mainline-20261215` was updated:

- Added `scripts/generate-owner-bootstrap-key.mjs`, using Node `crypto.randomBytes(32)` and lowercase hexadecimal encoding. It emits a key only when invoked directly; imports used by tests do not print a value.
- Added `tests/owner-bootstrap-key-generator.test.mjs`: verifies the source uses Node crypto rather than `Math.random`, output is exactly 32 bytes / 64 lowercase hex characters, and 128 consecutive generations are distinct.
- Added draft `docs/gate0/OWNER_BOOTSTRAP_SECRET_CUSTODY.md` with explicit non-authorization status, unresolved Owner/custodian assignments, secret handling boundaries, identity-binding blocker, and required evidence before production bootstrap.
- Local verification on the exact same source/test content: `node --check scripts/generate-owner-bootstrap-key.mjs` PASS; `node --test tests/owner-bootstrap-key-generator.test.mjs` 3/3 PASS, 0 fail.
- Latest PR #102 head is `46a0f23c4b704aea22421407b3e421eddfe23aa0`; exact-head Actions #1460 was QUEUED at capture. Earlier run #1458 was cancelled by the subsequent update; run #1459 was superseded/cancelled.

This closes only the local CSPRNG generation utility and regression coverage. No key was generated during this run, no Worker secret was set/rotated, no Owner was provisioned, and no production auth/Worker/D1 state changed. Identity assignment, custodian approval, identity-to-control-username binding, and independent human review remain NO-GO.
