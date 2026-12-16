# Gate 0 Evidence — Admin wallet target-role enforcement

**Task:** `G0-AUTH-ADMIN-TARGET-ROLE-108`  
**Captured:** 2026-12-13T03:54:20+07:00 (Asia/Jakarta)  
**Authority package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Current-main finding

- Main HEAD: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- `src/index.js` blob: `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- Current `POST /api/admin/wallet/adjust` reads target account from `body.userId` and performs wallet/ledger updates by that target ID. The inspected handler has no target-role predicate before creating idempotency state or executing the batch (main source lines 1922–1935).
- This is a source-proven privileged target-scope gap. No production mutation or live exploit attempt was performed.

## Existing candidate correction

- PR #40 branch: `fix/gate0-owner-bootstrap-session-main-current`.
- Candidate head: `7b549b1e10045999cd7cf42fd98735a8fec07fc2`.
- Candidate `src/index.js` blob: `75e7d52a2bc55284a074dbc3be079bbcd1cac11e`.
- Candidate now resolves target role and returns 403 `WALLET_TARGET_ROLE_FORBIDDEN` for Admin/Owner targets before idempotency; the atomic wallet UPDATE repeats `EXISTS(SELECT 1 FROM users WHERE id=? AND role='user')` to close a role-change race.
- Test `tests/gate0-admin-wallet-target-role.test.mjs`, blob `f159fedebdbd830c83f763c02fa56019b394221f`, covers: valid Admin rejected when targeting Admin; valid Admin rejected when targeting Owner with zero ledger/idempotency/audit writes; valid Admin can adjust a Member; and target role changing to Owner between lookup and batch is rejected with no wallet/ledger/audit mutation.
- Actions #597 / run `49023168432` on the exact candidate head: validation SUCCESS; local D1 migrations and export/restore steps passed; test log reports **420/420** passed, 0 failed; Worker deploy job SKIPPED.
- PR #40 remains OPEN/UNMERGED. The current main/production path is not fixed by this candidate.

## Gate 0 decision

**Current production main: FAIL for privileged wallet target-role boundary. Candidate PR #40: PASS in isolated CI only.** Do not reuse this legacy economic-wallet endpoint for Koin provisioning or Winrate outcomes. Gate 0 remains NO-GO until candidate review/merge/release conditions and all remaining critical gates are satisfied.

No public/auth page, production Worker, D1, balance, ledger, round, settlement, user, role, session, secret, or deployment was changed.
