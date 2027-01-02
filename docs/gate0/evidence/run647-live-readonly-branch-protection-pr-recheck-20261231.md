# Run 647 — live read-only, branch protection, PR and public-origin recheck

**Timestamp:** 2026-12-31T01:32:16+07:00 Asia/Jakarta  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** read-only production inspection; isolated QA workflow-result review; audit-branch documentation only.

## 1. Authority and repository identity

- Re-materialized the exact Library ZIP and verified SHA-256 byte-for-byte. Archive root contains `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; the README, Master Plan, Gate 0 checklist and release-control document were reopened.
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing `audit/gate0-v11` head before this evidence update: `585986637b4e9b8a22637c3484517702fc287f99`.
- GitHub compare `main...audit/gate0-v11`: 1,831 commits ahead, 0 behind, 300 changed paths. The diff includes `.github/workflows/deploy.yml`, multiple Gate 0 workflows, source/runtime paths and audit docs. This branch is not a clean documentation-only delta and is not a safe merge/release candidate as a whole.
- PR #170: OPEN / DRAFT / UNMERGED; head `98128360dd1ee4eb9acb31876a3b71f74031f6f8`; base `242fe22363af465aa926dbb27acfd1e89f68d711`; compare to current main: 189 ahead, 4 behind, 61 changed files, `mergeable=false`, `mergeable_state=dirty`; formal review submissions: 0.
- Direct GitHub branch metadata: `main.protected=false`. Rulesets read returned HTTP 403 because this repository/account plan does not expose that endpoint. Production environment required-reviewer and prevent-self-review settings remain unverified.

## 2. Deployed Worker and D1

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- Binding: `DB` → `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 applied migrations: 0001 through 0028; latest is `0028_winrate_multiplier_contract.sql`.
- Read-only schema checks confirm `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Aggregate SELECT: active Owner 0; active Admin 0; `owner_guard` rows 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; batch policy rows 0.
- Production `koin_rounds` definition still includes legacy `.vxc` symbols. Its table CHECK permits `BATCH_QUOTA`, while the active BEFORE INSERT trigger rejects non-`PROBABILITY` and non-null batch fields. The stake trigger still enforces 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin.
- Worker secret list was filtered to names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Every D1 query in this run was SELECT/PRAGMA only; each query reported `rows_written=0`, `changed_db=false`.

## 3. QA workflow evidence

- Main CI run [52756784966](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52756784966): validation job SUCCESS; `npm run check` and `npm test` completed; deployment job SKIPPED. Previously recorded exact test result: 419/419 passed.
- Isolated production-snapshot restore run [52789285372](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285372): SUCCESS. Snapshot export was read-only and restore/migrations ran against isolated local D1.
- Owner/Admin/Global-50 QA run [52789285067](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285067): SUCCESS on disposable local D1. Previously recorded test result: 519 passed, 0 failed, 1 skipped.
- These runs prove candidate QA behavior only; they do not provision or validate a production Owner, production Admin assignment, production migration parity or a live rollback.

## 4. Public origin

- Fresh web-reader retrieval was attempted for `/`, `/login`, `/register`, `/privacy`, and `/terms`. All returned tool-level internal access errors; no HTTP status or production outage is inferred.
- Historical accepted baseline remains 48/48 captures, 28/28 expected HTTP checks and 24/24 cross-host visual pairs. No fresh screenshot or same-viewport comparison was captured in this run.
- Current public baseline therefore remains PARTIAL.

## 5. Gate decision and production impact

- **Gate 0 remains NO-GO.** Critical blockers: no production Owner/active Admin, missing Owner secret bindings, missing assignment/auth-epoch schema, migration 0028 and 100,000 Koin cap, incomplete public-origin recapture, incomplete Market Reference/provider entitlement, unverified protected environment reviewers, and no accepted live schema-aware rollback.
- Production Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements and public/auth pages were not changed.
- Next exact task: reconcile the candidate PR #170 against current main in a dedicated non-production QA path, prove the current Worker actor/session predicate on restored D1, and obtain Owner custody plus independent release protection before any protected release.


## 6. Independent GitHub reviewer access

- The second connected GitHub identity returned repository HTTP 404 on `get_repo`; it has no usable repository access through this connection. The primary identity has admin/push permission and is the PR author. No independent review submission exists on PR #170. An independent reviewer must be granted repository access by the repository owner before the protected-review requirement can be met.
