# Run 579 — Owner bootstrap, manual Admin provisioning and Global 50.00% release sequence

**Timestamp:** 2026-12-28T13:39:31+07:00 Asia/Jakarta  
**Task:** `G0-579-OWNER-BOOTSTRAP-GLOBAL-SEED-RELEASE-SEQUENCE-AND-PRIVILEGED-ROLE-QA-001`  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Identity and production state

- GitHub main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this evidence update: `audit/gate0-v11`, HEAD `8a0adc711022dccdda2d63a552ee30673310d94e`.
- Candidate PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`, final candidate HEAD `0413b847b5f45d746bed1101bc803552d618d935`, OPEN/DRAFT/UNMERGED.
- Worker `biner`: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration 0028.
- Production D1 SELECT counts: Owner 0, active Owner 0, owner_guard 0, active Admin 0, Admin/CLOSED 1. `users.auth_epoch` and `admin_user_assignments` are absent.
- Worker secret metadata only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were never read.
- D1 read-only metadata: `changed_db=false`, `rows_written=0`.

## 2. Defect reproduced and candidate fix

Candidate PR #170 originally accepted `ADMIN_USERNAME/ADMIN_PASSWORD` secret pairs in `controlLogin('admin')`. When the matching internal Admin account was absent, the login path called generic `ensureControlUser` and inserted a new Admin account. This bypassed the locked manual Owner provisioning rule.

Candidate correction:
- Runtime commit `26ca78a7e25c070e0eec7adf6affd6f9e43984aa`: Admin login ignores legacy Admin secret bindings, resolves only an existing Owner-managed `managed-admin-*` record, verifies its stored password hash, and never creates an Admin row.
- Defense-in-depth commit `0413b847b5f45d746bed1101bc803552d618d935`: generic control-account bootstrap rejects non-Owner roles with `ADMIN_PROVISIONING_REQUIRES_OWNER`; the helper can only create the singleton Owner.
- Tests added: four control-login unit tests; a disposable local-D1 integration test for legacy secret rejection and Owner-created Admin login; and an Owner-only bootstrap-helper source regression test.

## 3. Global seed ordering

Migration 0031 is actor-gated: it seeds Global only when an active Admin exists. If migration 0031 is applied before an Admin exists, it leaves no Global row. The candidate `POST /api/owner/admins` path contains an idempotent Global 50.00% PROBABILITY seed and immutable audit insertion in the same D1 batch as the Owner-authorized Admin creation.

The new integration test verifies this sequence on disposable local D1:
1. Apply the full candidate migration chain with no users; assert no Admin and no Global policy.
2. Attempt login with legacy Admin secret bindings; expect `401 INVALID_CREDENTIALS` and zero Admin rows.
3. Login using synthetic direct Owner credentials; verify singleton Owner/owner_guard.
4. Owner manually creates one Admin through `POST /api/owner/admins`.
5. The created Admin logs in and accesses the Admin portal.
6. Assert exactly one enabled Global policy at 50.00% (`5000 bp`, `PROBABILITY`), exactly one immutable `POLICY_ENABLED` audit event, and `actor_role='admin'`.

## 4. CI and restore status at evidence time

- G0-537 #52240687204: still IN_PROGRESS on the earlier source commit `26ca78a...`; not accepted as final-head PASS.
- G0-537 #52241155735: PENDING from the restore-trigger commit `44b97b2...`.
- G0-537 #52241272315: PENDING for final source commit `0413b847...`.
- Restore #52241155775: production snapshot export (read-only), exact 0028 verification, isolated local restore, candidate migrations and restored-clone integrity/Global-policy verification completed; exact source/regression suite still IN_PROGRESS. No overall PASS is claimed.
- A new restore rehearsal on final HEAD `0413b847...` remains required.
- PR #170 has zero formal review submissions. Independent security approval remains outstanding.

## 5. Production impact

No public page, auth page, Worker, D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed. No production migration, provisioning or deployment was performed. All production D1 operations were SELECT-only with `rows_written=0` and `changed_db=false`.

## 6. Decision

**Gate 0 remains NO-GO.** Candidate QA improves the Owner/Admin provisioning contract, but production has no Owner credentials, no Owner, no owner_guard, no active Admin, and remains on Worker v89 / D1 0028. Exact final-head CI/restore, independent security review, Owner-vs-Admin Koin permission decision, production parity and live acceptance remain incomplete.

**Next task:** `G0-580-OWNER-KOIN-ROLE-BOUNDARY-AND-EXACT-HEAD-RESTORE-ACCEPTANCE-001`.

## 8. Final regression follow-up (2026-12-28 13:50 WIB)

- Current PR #170 head at exact-head QA/restore trigger: `26a5e2d794c236d263461ad9bebb7f28ee4c2905`. Runtime Owner-only bootstrap guard source commit: `0413b847b5f45d746bed1101bc803552d618d935`.
- First G0-537 run #52240687204 failed 9 tests. The failures exposed stale Admin-secret expectations, schema-bridge tests that had not manually provisioned Admin through Owner, source assertions using the old variable name, and local integration fixture escaping. All identified causes were corrected in later candidate commits.
- Corrected tests now:
  - seed a managed Admin identity in fake D1 with a stored PBKDF2 hash;
  - use legacy Admin secret bindings that differ from the Owner-managed login;
  - require Owner provisioning in migration 0039/0040 schema-bridge tests;
  - assert the generic control bootstrap helper is Owner-only;
  - reject legacy Admin secret auto-provisioning in a real disposable local-D1 Worker integration test;
  - verify the Owner-created Admin and Global 50.00% policy/audit sequence after migration 0031 previously ran without an Admin.
- Final exact-head restore #52242249464: read-only production export, exact 0028 verification, isolated local restore, candidate migrations and restored-clone integrity/Global policy checks PASS; source/regression suite still IN_PROGRESS.
- Final G0-537 #52242249337: source pack PASS; source/regression suite IN_PROGRESS; direct Owner credential/Admin/Global 50.00% acceptance PENDING.
- Audit branch CI #52241473829 PASS.
- No production mutation or deployment. Gate 0 remains NO-GO pending final CI/restore, independent review, production Owner readiness and all remaining parity/acceptance evidence.
