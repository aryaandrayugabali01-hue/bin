# Gate 0 — Owner bootstrap and role isolation audit (Run 145)

**Task:** G0-OWNER-BOOTSTRAP-AND-ROLE-ISOLATION-163 — CLOSED  
**Timestamp:** 2026-12-13T11:41:10+07:00 (Asia/Jakarta)  
**Main:** 109877939349191b5951fd765bf57c581642762e  
**Candidate PR:** #51, head c640658e57fecd1a0db74ae7f99360ef7f79c5f3  
**Mode:** source/CI review; Worker binding-name metadata only; no secret values read; no account mutation.

## 1. Current-main bootstrap deadlock

- Current main selects biner_owner_session for every /api/owner/* path before requireUser().
- /api/owner/bootstrap is handled only after that session check. A Member biner_session therefore cannot reach the bootstrap handler.
- Current controlLogin(role='owner') requires both OWNER_USERNAME and OWNER_PASSWORD; when absent it returns 503 CONTROL_LOGIN_NOT_CONFIGURED.
- Production Worker settings expose no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY binding names.
- Production D1 has active Owner=0 and owner_guard=0.
- Therefore current main has no usable production Owner login/bootstrap path.

## 2. PR #51 candidate fix

- For POST /api/owner/bootstrap, session selection uses biner_session; all other /api/owner/* routes continue to use biner_owner_session.
- Ordinary biner_session requests are required to have role user; bootstrap is the explicit exception.
- Bootstrap requires an active Member session and a 32+ character BINER_BOOTSTRAP_KEY. It claims singleton owner_guard, promotes only that same user, writes OWNER_BOOTSTRAPPED audit and creates the Owner session in one D1 batch.
- If the original Set-Cookie response is lost, the same authenticated user may recover only when their role is owner and owner_guard.singleton_id=1 points to that same user. Recovery creates a replacement four-hour Owner session and OWNER_BOOTSTRAP_SESSION_RECOVERED audit event in a D1 batch.
- A different Member is rejected by the singleton guard; invalid key is rejected.
- Dedicated Owner username/password configuration disables bootstrap and directs the operator to separate Owner login.

## 3. Exact-head CI and review

- PR #51 remains OPEN, mergeable, not merged.
- Exact head: c640658e57fecd1a0db74ae7f99360ef7f79c5f3.
- Actions #682 / run ID 49063521908: validation SUCCESS; npm run check and npm test passed 298/298, 0 failures, 0 skipped.
- Local-D1 integration test “Owner bootstrap recovers a lost Set-Cookie response on local D1 without changing guard ownership” passed.
- Deploy existing BINER Worker job SKIPPED.
- Fresh Codex code review on exact head reports no major issues and no unresolved findings. The earlier P2 review thread is resolved/outdated.
- A separate Codex security review was requested for exact head c640658e57fecd1a0db74ae7f99360ef7f79c5f3; comment ID 7666066909. Security review result is pending.

## 4. Remaining production prerequisites and security questions

- Production still lacks BINER_BOOTSTRAP_KEY or the paired OWNER_USERNAME + OWNER_PASSWORD bindings. No secret values were read or changed.
- No Owner account and no owner_guard row exist in production.
- Candidate bootstrap route has no route-specific rateLimitAuth/authBlocked call in the inspected code; whether an external Cloudflare rate-limit rule exists is BELUM DIKETAHUI. Security review requested to assess bootstrap-key brute-force protection and constant-time comparison.
- PR #51 is a non-production fix candidate; it has not been merged or deployed.

## Decision

**Owner bootstrap code candidate: QA PASS; production Owner readiness: NO-GO.** The current main deadlock is reproduced by source control flow; the candidate passes local-D1 recovery and ownership regression tests. Production remains blocked by missing secret configuration and absent Owner/guard records. No production account, session, secret, D1 row, Worker or deployment changed.
