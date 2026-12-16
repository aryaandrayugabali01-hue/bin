# Gate 0 Evidence — retry, idempotency and duplicate mutation audit

**Task:** `G0-API-RETRY-IDEMPOTENCY-123`  
**Captured:** 2026-12-13T04:09:00+07:00 (Asia/Jakarta)

## Current-main generic idempotency

- `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`, lines 294–329.
- `beginIdempotency` requires a 16–128 character key, hashes request payload, inserts PROCESSING, returns stored response for COMPLETED, rejects payload mismatch with 409 and rejects existing PROCESSING with 409.
- The current-main helper does not read `created_at`, apply a TTL, or recover stale PROCESSING. Source search found no scheduled/background cleanup; only `releaseIdempotency` on caught failures deletes PROCESSING.
- If the Worker terminates after PROCESSING insert and before the D1 batch/catch, the same key can remain blocked indefinitely. Table-level expiry/cleanup trigger is BELUM DIKETAHUI.
- `runIdempotentBatch` releases PROCESSING when a caught D1 batch throws. D1 batch is atomic; a committed transaction includes the COMPLETED response.

## Current-main Dipay callback and invoice creation

- `POST /api/dipay/callback` is unauthenticated service-to-service, validates HMAC signature, caps raw body at 64 KiB, checks invoice ID/ref/amount/status, and updates only PENDING rows.
- Live settlement uses one D1 batch: conditional deposit transition, wallet credit, unique ledger key `dipay-credit-{invoiceId}`, user verification and audit. Duplicate callback sees already-paid status and returns duplicate without a second credit. Sandbox marks paid but never credits wallet.
- `dipayCreateInvoice` calls the external provider before the local deposit row/batch is committed. A process crash after provider invoice creation but before local commit can leave a provider invoice without a local row and a PROCESSING idempotency ticket; no automatic orphan-invoice reconciliation was found.
- If a caught D1 failure occurs after provider invoice creation, the catch releases the idempotency ticket and a retry may create a second provider invoice. No provider cancellation/reconciliation is wired in that path.

## Candidate Koin idempotency

- PR #38 `src/koin-engine.js` blob `c559b64e7d1b9c6fa64e3b32c954b3b83742d6aa` defines a 5-minute PROCESSING TTL based on `created_at`, then deletes/retries stale tickets. Completed requests replay stored response; payload mismatch returns 409.
- Admin credit and policy writes use idempotent D1 batches. Round create uses the same request-hash mechanism and includes reserve, Member ledger, round and COMPLETED response in one atomic batch, but it is blocked by `KOIN_ROUND_ENGINE_READY=false`.
- Candidate settlement does not use `idempotency_requests`; it relies on unique Member-ledger key `round-settle:{id}`, account compare-and-set and round state guard. No enabled settlement integration test exists.
- No test was found for the 5-minute stale PROCESSING recovery, concurrent retry race, or crash between provider/API side effect and local D1 commit.
- PR #38 CI #544 405/405 PASS; deploy skipped. PR #41 CI #602 353/353 PASS; deploy skipped.

## Other idempotent updates

- Notifications read update uses `WHERE user_id=sessionUser AND read_at IS NULL`, so repeat read is a no-op.
- Profile PATCH is session-owned but repeated identical PATCH can write duplicate audit events; no balance mutation.
- Admin wallet adjustment uses current-main generic idempotency and atomic batch, but current main still lacks the Admin/Owner target-role check; candidate PR #40 adds it.

## Decision

Dipay callback duplicate-credit prevention and candidate Admin credit idempotency are source/test-supported. Current-main stale PROCESSING recovery, Dipay orphan-invoice recovery, Koin settlement recovery and Koin policy-write tests remain incomplete. **Retry/idempotency Gate 0: PARTIAL / NO-GO.** No webhook replay, invoice creation, write endpoint, D1 mutation or production change was performed.
