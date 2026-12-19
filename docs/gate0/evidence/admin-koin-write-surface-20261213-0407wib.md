# Gate 0 Evidence — Admin Koin credit and Winrate write surface

**Task:** `G0-OUTCOME-ADMIN-WRITE-SURFACE-120`  
**Captured:** 2026-12-13T04:07:00+07:00 (Asia/Jakarta)  
**Candidate:** PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`

## Admin manual Koin credit

- `handleKoinApi` routes `/api/admin/koin/*` only after `assertAdmin(user)`; Member routes require `assertMember(user)`.
- `POST /api/admin/koin/credit` reads `targetUserId`, amount and reason. Target must exist with role `user`, status ACTIVE, and an already-provisioned `coin_accounts` row. It cannot create/provision the account.
- Amount parser uses integer minor units and ROUND_UP to 0.01; zero/negative/malformed values are rejected. Reason is required (minimum five characters).
- One atomic D1 batch performs account compare-and-set, Member `ADMIN_CREDIT` ledger entry, house `ADMIN_CREDIT_ISSUANCE` counter-entry, audit log and completed idempotency response. A payload replay returns the same response without a second ledger event; key reuse with a different payload returns 409. Failure at audit rolls back balance, Member/house ledger, audit and idempotency.
- Tests 455–530 cover success, replay, payload mismatch, rollback and Admin/Owner target rejection.

## Admin Winrate policy writes

- `PUT/POST /api/admin/koin/winrate` and `POST /api/admin/koin/winrate/pause` are behind `assertAdmin`.
- Per User target must be role user, ACTIVE and verified. Per User cannot set mode/batch size; it inherits Global. Global validates PROBABILITY/BATCH_QUOTA and batch size. Both require explicit enabled state, reason 5–180 chars and valid effective window.
- `savePolicy` appends a version with actor, reason and effective dates, and writes policy audit + general audit + idempotency completion in one D1 batch. Policy version and audit rows are immutable at schema level.
- Global pause creates a new Global version with enabled=false; `findEffectivePolicy` checks Global before Per User, so pause blocks all new rounds.
- No dedicated integration tests were found for the policy-write handler, pause mutation, actor/reason audit or policy idempotency.

## Readiness and release risk

- `KOIN_ROUND_ENGINE_READY=false` blocks only createRound and scheduled settlement. Admin credit and policy-write handlers do not check this flag.
- If the candidate migration/Worker were deployed while Gate 0 is NO-GO, Admin credit/policy mutations would still be callable even though round creation is disabled. This is candidate-only and no production migration/deployment occurred.
- This is a manual Admin grant, not a Member top-up/payment endpoint. No cash-in/out route is introduced here.

## Decision

Admin role/target validation and credit atomicity/idempotency are source- and test-proven. Policy-write integration coverage is incomplete. Readiness gating does not prevent Admin Koin mutations before Gate 0 GO. **Admin write surface: PARTIAL / NO-GO for deployment before Gate 0 GO.** No write endpoint was called.
