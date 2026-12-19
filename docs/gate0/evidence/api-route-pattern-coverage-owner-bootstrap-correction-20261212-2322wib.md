# API route coverage and Owner bootstrap correction — 2026-12-12T23:22:11+07:00

- **Task:** G0-API-ROUTE-COVERAGE-077
- **Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Current source:** `src/index.js` on main; route extraction scanned the full current file.

## 1. Mechanical route inventory reconciliation

The current-main `src/index.js` scan found 58 distinct API route-match patterns (exact paths, prefix paths, includes and regex/dynamic patterns). All 58 path literals/patterns occur in the existing `docs/gate0/API_INVENTORY.md`; no route pattern was missing from the inventory by literal comparison.

Two exact dispatchers do not declare the HTTP method in the same route condition and need method semantics to be read from the called handler/preceding rewrite:

- `/api/trade/open` is a legacy alias rewritten to `/api/trading/open` before handler dispatch.
- `/api/dipay/callback` dispatches to the callback handler; method/signature validation is inside the handler rather than the route condition.

The route-string reconciliation does not prove request/response schema, role enforcement, rate-limit behavior, retry behavior or external consumer ownership for every route. Those remain covered only where separate source evidence exists.

## 2. Correction to Run 76 Owner bootstrap statement

The earlier Run 76 statement that current main has no `POST /api/owner/bootstrap` route was incorrect. GitHub code search returned no result, but direct current-main source inspection at `src/index.js` around line 1492 shows the route exists. Direct source evidence supersedes the search result.

Current-main route behavior:

1. The handler requires `env.BINER_BOOTSTRAP_KEY` and rejects missing/short/incorrect keys with HTTP 403.
2. The target user is `user.id` from `getSessionUser(request, env)`; the route does not accept a client-supplied `user_id` to select the Owner.
3. It performs `owner_guard` insert/read, then user-role update and audit insert as sequential D1 statements.
4. It returns `role: owner` but does not create a distinct Owner session/cookie in this route. The existing Member session is re-evaluated against the changed DB role on the next request.
5. There is no batch/transaction rollback cleanup if a later statement fails after the guard/role mutation. This is the specific gap addressed by draft PR #40's batch/session candidate.

The deployed Worker settings still have no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` or `OWNER_PASSWORD`. Production D1 still reports `owner_guard=0` and active Owner users=0. Therefore the route is present but unusable with the current deployed bindings; no Owner identity is established.

## 3. Server-side identity evidence

Current-main `getSessionUser()` parses the session cookie, hashes the token and joins `sessions` to `users` using the token hash and expiry. The resulting `user.id` and `user.role` are server-loaded. The Owner bootstrap target therefore comes from the authenticated session, not a free-form client user ID.

## 4. Candidate comparison

PR #40 remains OPEN/DRAFT/UNMERGED. Its candidate uses a D1 batch for guard/role/audit/session creation and issues a dedicated Owner session cookie. It requires the same missing `BINER_BOOTSTRAP_KEY` and does not establish production readiness until the binding and Owner bootstrap are authorized through the release process.

## 5. Decision

- Route string inventory coverage: 58/58 literals/patterns present in API_INVENTORY.
- Method/handler mapping: two dispatcher cases require explicit handler-level method notes.
- Server-side session identity: verified for the current Owner bootstrap target.
- Owner bootstrap readiness: **NO-GO** due missing deployed key, no Owner guard/user, and the current main handler's non-atomic/no-distinct-session behavior.
- No source, test, Worker, D1, secret, role, session, user or deployment was changed.
