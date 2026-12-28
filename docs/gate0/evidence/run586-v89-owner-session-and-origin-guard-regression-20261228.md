# Run 586 — v89 Owner-session and Origin-guard regression correction

**Timestamp:** 2026-12-28T20:29:42+07:00 Asia/Jakarta  
**Task ID:** `G0-586-V89-LOCAL-D1-0028-OWNER-SESSION-AND-CSRF-REGRESSION-EXECUTION-001`  
**Mode:** Production read-only + synthetic isolated local-D1 QA.  
**Decision:** Gate 0 remains **NO-GO**.

## Authority and baseline

- Library package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Archive integrity: `unzip -t` PASS.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`.
- Run 586 test correction commit: `a2196411f7b1f09de52bacffe0d2f87842dbbbcd`.

## Regression execution

The prior exact-head CI `52296829604` completed with **441 passed, 1 failed, 0 skipped**. The failing case was the newly added v89/current-main integration test. It correctly reached the current-main 403 cross-origin guard but asserted the error code at the wrong JSON level.

Source evidence: `src/index.js` defines `fail()` as `{ ok:false, error:{ code, message } }`. The test incorrectly read `mainError.code`; it now reads `mainError.error?.code`. Only the audit-branch test file changed.

Reruns:
- Biner CI push run: `52304833312`.
- Biner CI pull-request run: `52304840515`.
- At this evidence capture both runs had completed source packing, dependency installation and isolated full migration history; the source/regression validation step was still **IN_PROGRESS**. No PASS is claimed pending final workflow conclusions.

## Owner permission boundary

The active ZIP's Admin Winrate security section requires Admin authorization for policy updates. The clean-main candidate's `src/index.js` lines 166–171 accepts an Admin session and explicitly rejects Owner Koin Admin operations with HTTP 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN`. This is consistent with Admin-only Koin policy operations. Owner's separate Admin-account lifecycle/provisioning permission is distinct; it does not imply Koin policy or Koin provisioning permission.

PR #170 is still Draft/open/unmerged at `26a5e2d794c236d263461ad9bebb7f28ee4c2905`. Exact-head CI `52242255414` and isolated production-snapshot restore `52242249464` are successful. Formal review submissions and inline review threads remain zero.

## Fresh production D1 read-only state

Cloudflare D1 Studio SELECT:
- Migration count 28; latest `0028_winrate_multiplier_contract.sql`.
- Owner users 0; owner_guard rows 0; active Admin users 0.
- Koin accounts 0; Koin ledger rows 0; Koin rounds 0.
- `admin_user_assignments` absent; enabled Global policies 0.
- Query metadata: `rowsWritten=0`.

## Change boundary

No public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, secret or binding changed. The only code change is the test assertion on the existing audit branch; documentation changes are audit-only.

## Decision and next task

Gate 0 remains **NO-GO**. Exact-head rerun CI is pending at this capture; independent formal review and production parity/bootstrap/assignment/live acceptance evidence remain outstanding.

Next exact task: `G0-587-VERIFY-RUN586-EXACT-HEAD-CI-AND-OWNER-ADMIN-RELEASE-BOUNDARY-001`.
