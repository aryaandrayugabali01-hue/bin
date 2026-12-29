# Run 598 — API External Consumer and Recovery Inventory

**Task ID:** `G0-598-API-EXTERNAL-CONSUMER-AND-RECOVERY-INVENTORY-001`  
**Timestamp:** 2026-12-29T08:27:36+07:00 (Asia/Jakarta)  
**Mode:** production control-plane read-only; production D1 SELECT-only; source and test work confined to `audit/gate0-v11`.

## 1. Authority and baseline identity

- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Archive SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Archive has 65 entries; embedded manifest lists 64 payload files. All 64 SHA-256 entries verified; 0 mismatches.
- GitHub main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `2c9d942684f15995399d87a49850800948198a3f`.
- New audit-only regression-test commit: `88ba55a7acd193cdd907030af6e97e88414ae54c`.
- Cloudflare Worker `biner`: active version 89 at 100%; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.
- D1 Studio SELECT/PRAGMA metadata: 24 named tables returned; migration ledger latest ID 28. Read-only query metadata reported `rowsWritten=0`; no DML/DDL/migration was executed.

## 2. Current-main API ownership and endpoint map

Current-main source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.

Member Koin endpoints:

- `GET /api/koin/policy`
- `GET /api/koin/account`
- `GET /api/koin/rounds?status=all|active|finished`
- `POST /api/koin/rounds`
- `GET /api/koin/rounds/{uuid}`
- `GET /api/koin/ledger?limit=1..100`

Admin Koin endpoints:

- `GET /api/admin/koin/overview`
- `GET /api/admin/koin/policies`
- `POST /api/admin/koin/policies/global`
- `POST /api/admin/koin/policies/per-user`
- `POST /api/admin/koin/pause`
- `POST /api/admin/koin/accounts/{uuid}/provision`
- `GET /api/admin/koin/accounts/{uuid}`
- `GET /api/admin/koin/audit`
- `GET /api/admin/koin/batches` returns HTTP 410 `LEGACY_FEATURE_DISABLED`.

Member ownership is derived from the authenticated `biner_session` and the server-side `currentUser()` result. Koin Admin routing uses authenticated Admin/Owner session cookies; current main's `requireKoinAdminUser()` and `handleKoinRequest()` both accept `admin` and `owner`. The approved Admin Winrate authority does not fully resolve Owner access to Koin policy/provisioning. PR #170's candidate narrows these operations to Admin-only but remains OPEN/DRAFT/UNMERGED and has zero formal reviews. Member `user_id` query tampering is covered by the D1 integration test: account, round-list and ledger reads remain session-owned.

## 3. Idempotency, retry and error contract

- `Idempotency-Key` is mandatory for Koin round creation and must match `^[A-Za-z0-9._:-]{16,128}$`; invalid keys return HTTP 400 `INVALID_IDEMPOTENCY_KEY`.
- Round deduplication is scoped to authenticated `user_id` plus idempotency key. Same key/same payload returns the original round with `replayed:true`; same key/different payload returns HTTP 409 `IDEMPOTENCY_KEY_REUSED`. A uniqueness race re-reads the existing row.
- Global/Per User policy writes, Global pause and Admin provisioning also use idempotency keys/request IDs and unique database constraints.
- Error envelope: `{ok:false,error:{code,message}}`. Confirmed examples include 400 validation errors, 401 `UNAUTHENTICATED`, 403 `FORBIDDEN`/cross-origin rejection, 404 `ROUND_NOT_FOUND`, 409 insufficient/unprovisioned/idempotency conflicts, 410 retired batch route, 503 paused/unconfigured policy, and sanitized 500 Koin errors.
- The Member UI persists a pending key and payload in `sessionStorage`; uncertain network/server failures keep the original key/payload. It polls Koin state every 2 seconds while a round is RUNNING and every 30 seconds otherwise. The `api()` helper has no explicit timeout, automatic retry or exponential backoff.
- There is no dedicated server endpoint to look up a round by idempotency key. A Member can refresh the round list, but if the browser's pending sessionStorage record is lost, exact request-key reconciliation is not directly exposed.
- Current-main `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/koin/rounds/{uuid}`, `GET /api/koin/ledger`, and `GET /api/admin/koin/overview` invoke `settleDueRounds()`. These GET requests may transition due rounds and write settlement/account/ledger state; they are not pure reads.

## 4. Settlement recovery and Cron failure visibility

- `settleDueRounds()` selects up to 100 due `RUNNING` rounds per invocation and conditionally updates only rows still `RUNNING` with `ends_at<=now`; the state predicate is the concurrency guard.
- `tests/koin-engine-d1.integration.test.mjs` verifies a synthetic transient settlement write failure leaves the round `RUNNING`, concurrent recovery calls settle exactly one copy, a subsequent retry is a no-op, and account/ledger totals reconcile.
- Production v89's pinned source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and current main both use `ctx.waitUntil(settleDueRounds(env).catch(logError))` in `scheduled()`. The catch logs but resolves the promise. Cloudflare's current Scheduled Handler documentation says a rejected `waitUntil` promise is recorded as a failed Cron invocation; swallowing the rejection prevents that failure signal. The current Cron schedule is every minute.
- The existing audit branch already contains the candidate correction from commit `33423c54b4bf0ca0f0f4f8d308cefba0a92d3e8c`: await `settleDueRounds(env)`, log and rethrow failures. The candidate regression assertion was added in commit `af2b795e77bb8921d6e2046bf5cca7a8f5a98592`.
- This run strengthened `tests/koin-scheduled-recovery.test.mjs` with two runtime tests: a synthetic D1 scan failure must reject the scheduled handler, and an empty due-round scan must resolve. Commit: `88ba55a7acd193cdd907030af6e97e88414ae54c`. CI for this new commit was queued at evidence capture; its final result is recorded in the QA baseline when complete.
- Candidate code/test is on the audit branch only. Current main and production v89 still have the swallowed-Cron-failure behavior. No manual reconciliation endpoint or persisted `PENDING/PROCESSING/RECONCILIATION_REQUIRED` state was found; current round states are `RUNNING` and `SETTLED`.

## 5. External consumers, CORS and rate limits

- Current Cloudflare architecture discovery completed incoming-service discovery and did not surface a named incoming Worker service binding or Queue consumer. GitHub repository searches did not return an indexed application-client inventory.
- This does not prove there are no external browser/mobile/partner clients. Consumers outside the connected Cloudflare account and repository remain **BELUM DIKETAHUI**.
- Current main has an Origin / `Sec-Fetch-Site: cross-site` guard for POST/PUT/PATCH/DELETE, but `CORS_HEADERS` contains security headers only; no explicit `OPTIONS` handler or `Access-Control-Allow-*` contract exists.
- No Koin per-route rate limiter was found in current-main source. Authentication attempt limiting exists; the previously inventoried Cloudflare leaked-credential WAF rule is not a Koin API quota.
- Public retrieval of `https://biner.my.id/api/health` and `/api/config` was unavailable through the current web retrieval layer; live HTTP status/header acceptance remains **BELUM DIKETAHUI**.

## 6. QA and release evidence

- Audit branch CI #52418146011 on pre-run HEAD `2c9d942684f15995399d87a49850800948198a3f` completed SUCCESS: source pack, `npm run check`, `npm test`; 442 passed, 0 failed, 0 skipped; production deploy job SKIPPED.
- New exact-head CI after adding the runtime Cron tests: run #52425326775, initially QUEUED at evidence capture. Do not count it as PASS until completed.
- PR #170 remains OPEN/DRAFT/UNMERGED; PR #127 is MERGED (2026-12-19).
- No production Worker deployment, D1 migration, provisioning, balance/ledger/round/settlement/user mutation, secret/binding change or public/auth page change occurred.

## 7. Gate 0 decision

API inventory remains **PARTIAL / NO-GO**. The current-main and production Cron handlers hide settlement failures from Cron invocation status; the audit branch contains a candidate fix and new runtime regression tests but is not deployed. External non-Worker consumers and live HTTP/OPTIONS behavior remain unknown. Idempotency is implemented for writes, but there is no lookup-by-key recovery endpoint and the UI has no timeout/backoff. GET endpoints that trigger settlement remain side-effecting. Koin route-level rate limiting and the Owner/Admin policy boundary remain unresolved.

**Production side effects:** none. D1 inspection was SELECT/PRAGMA only; `rowsWritten=0`. No public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain or traffic changed.

**Next exact task:** `G0-599-DEPLOYED-V89-CRON-RECOVERY-PARITY-AND-EXTERNAL-API-ACCEPTANCE-001`.
