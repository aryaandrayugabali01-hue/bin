# Run 580 — Owner/Koin role boundary and exact-head restore acceptance

**Timestamp:** 2026-12-28T14:27:16+07:00 Asia/Jakarta  
**Task ID:** `G0-580-OWNER-KOIN-ROLE-BOUNDARY-AND-EXACT-HEAD-RESTORE-ACCEPTANCE-001`  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive checks:** SHA-256 exact match; `unzip -t` PASS.

## 1. Identity and live production snapshot

- Current repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `9f3ae1cba9befd9ceac11b5bb85e2d1ba16013a3`. Branch compare confirms it is based on current main (`behind_by=0`); audit-only changes remain off main.
- Candidate PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`, HEAD `26a5e2d794c236d263461ad9bebb7f28ee4c2905`, OPEN/DRAFT/UNMERGED; zero formal review submissions.
- Production Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- Production D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only migration history: 28 rows; latest `0028_winrate_multiplier_contract.sql`. Production schema inventory: 24 application tables plus Cloudflare `_cf_KV`.
- Read-only count snapshot: users=16; Owner=0; owner_guard=0; active Admin=0; closed Admin=1; Koin accounts=0; Admin Koin operations=0; Koin ledger=0; rounds=0; policy versions=0; policy audit=0; policy batches=0.
- D1 metadata: `rowsWritten=0`; no DDL/DML; `changed_db=false`.

## 2. Exact candidate-head CI and restore acceptance

### G0-537 direct Owner/Admin/Global QA

- Workflow run #31, ID `52242249337`, exact HEAD `26a5e2d794c236d263461ad9bebb7f28ee4c2905`: SUCCESS.
- Full source/regression output: 498 tests, 497 passed, 0 failed, 1 skipped. The skipped test is the restored-production-D1 HTTP integration, which is enabled by the separate restore workflow.
- Dedicated disposable-local-D1 acceptance script: PASS.
- Direct Owner credential login: PASS; bootstrap key not used.
- Singleton Owner/owner_guard: PASS.
- Owner manually creates Admin: PASS.
- Managed Admin direct login and role boundary: PASS.
- Global policy: exactly 50.00% / 5000 bp, enabled, PROBABILITY; actor is the newly created Admin, not Owner.
- Immutable Global policy audit: PASS.
- QA target was isolated local D1; no remote D1, Cloudflare API mutation, or deployment.

### Production-snapshot restore workflow

- Workflow run #875, ID `52242249464`, exact same HEAD: SUCCESS.
- Production D1 export was read-only; exported snapshot was verified at migration 0028 before local restore.
- Isolated local restore and candidate migration chain completed; restored clone integrity and foreign-key checks passed.
- Restored-clone acceptance: canonical Koin symbol schema PASS; 50,000.00 Koin maximum PASS; BATCH_QUOTA write retirement PASS.
- Restored-D1 HTTP integration test `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone`: PASS. It asserts Owner Koin overview returns 403, managed Admin Koin overview returns 200, and Admin A/B assignment/resource isolation.
- Full restored-clone source/regression suite: 498 passed, 0 failed, 0 skipped.
- Temporary production snapshot files and local Wrangler state were removed by workflow cleanup.

## 3. Owner-versus-Admin Koin API boundary

- Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: `requireKoinAdminUser()` accepts an Admin session, then an Owner session; the Koin dispatcher permits `admin|owner`.
- Candidate PR #170: `requireKoinAdminUser()` explicitly rejects Owner with HTTP 403 / `OWNER_ADMIN_OPERATIONS_FORBIDDEN`; Admin remains allowed. The restored-D1 integration test above proves this candidate behavior on the isolated production snapshot.
- The active product authority states manual Admin Koin provisioning only, but does not expressly define whether Owner may call Koin Admin policy/provisioning APIs. Therefore the exact Owner permission is **BELUM DIKETAHUI**. Candidate PR #170 is evidence of one proposed implementation, not an approved product decision. No change was made to main or production.
- PR #170 remains Draft and has no independent security review. Candidate role behavior must not be treated as production authorization until that review and product-contract reconciliation are complete.

## 4. Gate 0 result

**Gate 0 remains NO-GO.** Exact-head local Owner/Admin/Global QA and snapshot restore acceptance are now PASS, but production remains Worker v89 / D1 0028 with no Owner, owner_guard, active Admin, Koin account, ledger, round or Global policy. Current-main and deployed-v89 parity remains incomplete. Owner Koin permission is still BELUM DIKETAHUI; independent security review is outstanding.

## 5. Production impact

Public pages: NO CHANGE. Auth pages: NO CHANGE. Production Worker: NO CHANGE. Production D1: NO CHANGE. Balances, ledger, rounds, settlements and users: NO CHANGE. Secrets, bindings, domain and traffic: NO CHANGE. All production D1 queries were SELECT-only with `rowsWritten=0`.

## 6. Next exact task

`G0-581-EXTERNAL-CONSUMER-EDGE-RATE-LIMIT-AND-OPTIONS-CONTRACT-RECHECK-001` — independently close the remaining API inventory questions (external consumers, Cloudflare edge rate-limit/WAF policy and OPTIONS/preflight behavior) while preserving the Owner Koin permission as BELUM DIKETAHUI until authoritative policy/security review exists.
