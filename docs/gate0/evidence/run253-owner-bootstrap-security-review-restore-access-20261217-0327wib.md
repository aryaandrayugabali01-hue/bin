# Run 253 — Owner bootstrap candidate security review and restore access

**Timestamp:** 2026-12-17T03:27:19+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN253-OWNER-BOOTSTRAP-CANDIDATE-SECURITY-REVIEW-AND-RESTORE-ACCESS`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive verification:** `unzip -t` PASS; manifest 64/64 file lengths and SHA-256 PASS. Root `README.md` and priority documents were reopened. Active package status explicitly says it is not proof of source/deployment completion.

## 1. Fresh identity and change boundary

- Repository `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch `audit/gate0-v11` before this run: `39f7fa40189eda61dca6cdcf834ac4985b573e6f`.
- PR #60: OPEN, draft, base main; head `39f7fa40189eda61dca6cdcf834ac4985b573e6f`; 414 changed files, all under `docs/`, zero source/runtime/test/workflow/migration/public/auth paths.
- Worker `biner`: active version v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Previous Worker candidate: v88, deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`, version `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 metadata: 24 tables, 438,272 bytes, APAC. SELECT-only schema query independently returned 24 tables and 28 applied migrations.
- D1 Time Travel bookmark GET: `0000037f-00000000-00005143-64a5a8ee6173256d56c4905bce00c8c5`.

## 2. Production Owner readiness — fresh read-only evidence

A new D1 Studio read used only SELECT statements. Aggregate result:

- Owner users: 0.
- `owner_guard` rows: 0.
- Session rows: 3.
- Auth-attempt rows: 0.
- Audit-log rows: 10.
- Koin accounts, policy versions and rounds: 0 each.
- Applied migrations: 28.

The current production Worker secret-name inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The required candidate Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or read.

D1 table definitions confirm `owner_guard` has singleton key `singleton_id=1`; `sessions` stores hashed session tokens and user IDs; `users.role` supports `user`, `admin`, and `owner`. The production database has no Owner identity or guard row to exercise against live data.

**Read/write metadata:** all SQL statements were SELECT-only; `rowsWritten=0`; `changed_db=false`.

## 3. PR #102 candidate and exact-head CI

- PR #102: OPEN, unmerged, head `ee168075587340bc12177e4d2d1bf82cc1a986b1`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- GitHub review submissions: 0.
- Inline review threads: 0.
- Requested reviewers: 0.
- Latest exact-head Actions run observed: #1413 / run `49834605631`; validation job `153551683278` SUCCESS; deploy job `153554534850` SKIPPED.
- Validation log: source packing PASS; 30 migrations applied only to isolated local D1 PASS; `npm run check` PASS; `npm test` 380 total, 377 pass, 0 fail, 0 skipped, 3 TODO.
- The three remaining TODOs are the known Gate 0 gaps: BATCH_QUOTA behavior/scope isolation/randomized order/remainder audit; payout factor contract 0.89–0.95 and total 1.89x–1.95x; and reconciliation of production stake bounds with the active ZIP.
- Audit PR #60 exact head `39f7fa40189eda61dca6cdcf834ac4985b573e6f`: Actions run `49885929798` SUCCESS; `npm run check` PASS; `npm test` 347/347, 0 fail, 0 skipped, 0 TODO; deploy job SKIPPED.

Candidate CI is regression evidence only. It is not an independent human security review, not a merge, and not production acceptance.

## 4. Static Owner bootstrap security review

Candidate source `src/index.js` and associated tests were inspected at the PR #102 head:

- `currentUser()`, lines 82–99, accepts an Owner session only when the singleton guard points to that same user and the database contains exactly one Owner.
- `isValidBootstrapKeyFormat()`, lines 342–355, requires 64 hexadecimal characters and applies uniqueness/delta/repeating-block heuristics. Its own comment says this cannot prove entropy.
- `ensureOwnerControlUser()`, lines 364–403, refuses implicit first-Owner creation from control login and validates the guard against exactly one active Owner.
- `admitDualRateLimitAttempt()`, lines 499 onward, applies an atomic IP + identity attempt limiter before password verification.
- Unsafe API requests check Origin and Fetch Metadata before mutating routes.
- `POST /api/owner/bootstrap`, lines 853 onward, fails closed unless both Owner login secrets exist, checks bootstrap-key format, rate-limits by IP and Member ID, compares the supplied key with a constant-time comparison, then batches guard claim, role promotion, Owner session insertion, audit event, and prior Member-session deletion.
- `POST /api/owner/sessions/revoke-all`, lines 767 onward, requires Owner role and exact guard binding, validates a reason, revokes Owner sessions and inserts its audit event in one D1 batch, then clears the Owner cookie.
- Candidate `wrangler.jsonc` declares the three required Owner secret names. Candidate `deploy.yml` runs the secret-name preflight before remote D1 migrations and Worker deployment.

Candidate local-Wrangler/D1 regression coverage includes:
- bootstrap/recovery with real local D1 batch semantics and synthetic Member A/B ownership;
- audit failure rollback and concurrent singleton claims;
- missing Owner recovery credentials fail closed without promoting the Member;
- Owner session revocation and fresh reauthentication;
- old/new credential and bootstrap-key rotation;
- concurrent control-login and Member-login rate limits.

### Findings and unresolved security requirements

1. **Owner target identity and credential custody remain BELUM DIKETAHUI.** The candidate integration test sets `OWNER_USERNAME=qa-owner-control` while the bootstrapped Member A has a distinct `qa-owner-a-…@example.test` email (test lines 231–243). The bootstrap handler checks that the configured login pair exists but does not bind that username to the Member session being promoted. In this implementation, the authenticated Member plus possession of the bootstrap key selects the Owner record; the configured username/password are subsequently used for control login. This may be an intentional operator-selected bootstrap flow, but the active ZIP does not identify the designated Owner, credential custodian, bootstrap-key custodian, reset authority, or distribution procedure. Do not infer those identities from test fixtures.
2. **Bootstrap-key format validation is not entropy validation.** A deterministic 32-byte value generated from a fixed public input passed the candidate's structural format check in a local reproduction. This confirms the code comment: the validator cannot prove CSPRNG entropy. Before any real secret is provisioned, the operator procedure must require a cryptographically random 32-byte value and secure custody; no such project-approved procedure is present in the active ZIP or current repository evidence.
3. **Production Owner readiness is absent.** Owner=0, guard=0, and all three required Owner secret names are absent on active v89. The candidate is not deployed. No live Owner bootstrap or credential operation was attempted.
4. **Independent human review is still absent.** GitHub reports zero submitted reviews, zero inline review threads, and zero requested reviewers on PR #102. The previous automated Codex review attempt reported failure/usage limit; it does not count as independent human approval.

Active ZIP evidence: `03_AUDIT_TAHAP_0/02_CHECKLIST_AUDIT_TAHAP_0.md` lines 136–145 requires credential issuance/reset and account ownership audit; `01_RENCANA/01_WORK_BREAKDOWN.md` lines 74–82 requires mapping existing account, invitation, bulk provisioning, credential reset, and allocation mechanisms. Neither defines the designated Owner identity or secret custodian. This remains an audit gap, not permission to invent credentials.

## 5. Restore workflow access and acceptance

Two different workflow versions were inspected:

- Current `main` workflow `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. It exports the remote database, restores to local D1, then applies current-main local migrations before verification. It therefore tests a restore-plus-migration path, not a pure snapshot-equivalence check.
- Candidate PR #102 workflow adds required boolean input `confirm_production_export` defaulting to false, a preflight that rejects an unconfirmed run, exact dispatched-commit checkout, remote export to ephemeral runner storage, restore to isolated local D1 without applying migrations to the snapshot, integrity and foreign-key checks, schema/table-content hashes (including exact 64-bit integer handling), candidate source/check/test, and cleanup of snapshot files.

The candidate workflow explicitly warns that production export may temporarily block D1 queries and requires D1 Write permission. The current connected GitHub toolset exposes repository/workflow reads through GET only; no workflow-dispatch action or POST API is available. Therefore no dispatch was made. No production export, local restore, D1 mutation, or Worker rollback rehearsal occurred. The bookmark and v88 version are recovery references only, not proof of recovery acceptance.

**Restore acceptance: NOT VERIFIED.** The exact workflow-dispatch capability and authorized runner execution path are unavailable in this run.

## 6. Gate 0 decision and production boundary

**GATE 0: NO-GO.** The Owner candidate has meaningful synthetic regression coverage, but Owner identity/custody, secret provisioning, independent human review, and restore acceptance remain open. Other previously documented Gate 0 blockers (production Koin/outcome contract mismatch, migration gap, market-reference mismatch, public visual baseline and release recovery) remain open.

Public/auth pages: unchanged. Production Worker/version/traffic: unchanged. Production D1 schema/data: unchanged. Balances, ledger, rounds, settlements, users, sessions, and secret values: unchanged. No migration, provisioning, export, restore, deployment, or rollback occurred.

**Next exact task:** `G0-RUN254-OWNER-IDENTITY-AND-SECRET-CUSTODY-TRACE-WITH-RESTORE-DISPATCH-PATH-CHECK`. Continue from active ZIP credential/provisioning checklist and current workflow/API capability evidence; keep the decision NO-GO until critical requirements are evidenced.

