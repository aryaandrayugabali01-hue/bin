# Run 94 — G0-API-OWNER-RESOURCE-ISOLATION-094

- Timestamp: 2026-12-13T00:42:24.569+07:00 (Asia/Jakarta) / 2026-12-12T17:42:24.569Z (UTC).
- Authoritative ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and manifest 64/64 payload hashes PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Production main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; active Worker v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Server-side owner derivation

- `currentUser(request, env, cookieName)` reads only the named session cookie, hashes it, and joins `sessions.user_id` to `users.id` while checking expiry and ACTIVE status (`src/index.js:239-251`). `requireUser` rejects missing/expired session (`253-257`). Member data endpoints use the server-derived `user.id`, not a client-supplied `user_id`.
- `GET /api/transactions` scopes ledger, deposits, withdrawals, exchanges and positions by `user.id` (`1170-1176`). `GET /api/trading/positions` scopes positions by `user.id` (`1398-1411`). `PATCH /api/profile` and password change use `user.id` (`1111-1130`). `GET/POST /api/notifications` scopes list/count/update by `user.id`; notification mutation verifies both notification ID and owner ID (`1257-1286`). MOU list/sign uses `user.id` and resource ID together (`1229-1255`). Dipay invoice status also uses invoice ID plus `user.id` (`1099-1102`).
- Admin and Owner namespaces apply `requireRole(user,['admin'])` or `requireRole(user,['owner'])` before their operations (`src/index.js:1506-1508`). Admin/Owner resource mutations are therefore role-gated; target IDs still require target-role checks.

## Confirmed main-branch defects

- The common authenticated route selects `biner_session` for Member routes, but main does not apply a Member-role guard after `requireUser`. A stale `biner_session` attached to an account whose role has become Admin/Owner could still enter Member APIs. Existing `role-isolation.test.mjs` checks cross-cookie portal separation, but does not cover an Admin/Owner token copied into `biner_session`.
- `POST /api/owner/bootstrap` is routed through `biner_owner_session` because every `/api/owner/*` path selects the Owner cookie (`1092-1093`); the bootstrap handler is therefore unreachable to a normal Member session. In addition, active Worker v65 has no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding.
- Current production D1 SELECT: roles/status = 1 active Admin, 3 active Members, 0 Owner; `owner_guard` rows = 0; active Owner count = 0. All query metadata `rows_written=0`, `changed_db=false`.
- Current main Admin wallet adjustment accepts target `userId` from request body and does not enforce Member-only target role in the atomic update. Owner/Admin target role checks and race-safe revalidation are not present on main.

## Candidate remediation and QA evidence (PR #40)

- PR #40 `fix/gate0-owner-bootstrap-session-main-current`, head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1`, remains DRAFT/open/unmerged. It routes only exact `POST /api/owner/bootstrap` through Member session, enforces `requireRole(user,['user'])` for Member namespace, restricts bootstrap to active Member, atomically claims `owner_guard`/role/audit/session, and adds Member-only target role checks to Admin wallet adjustment plus race-safe target revalidation.
- PR #40 adds A/B tests:
  - `gate0-account-ownership`: wallet rows, transaction/ledger history, position history, profile client-userId tampering, MOU list/sign ownership.
  - `gate0-extended-ownership`: deposit, withdrawal, exchange, ledger, position history; wrong-role access.
  - `gate0-member-owner-isolation`: wallet, notification, MOU, position and auth profile A/B; foreign resource IDs and foreign `user_id` query rejected.
  - `gate0-user-session-role-guard`: Admin/Owner token copied into Member cookie rejected; valid Member session remains owner-scoped.
  - `gate0-admin-wallet-target-role`, `gate0-admin-owner-target-races`, `gate0-admin-owner-target-runtime`: target role and resource-ID race protections.
  - `owner-bootstrap-runtime` and `owner-bootstrap-local-d1.integration`: bootstrap key, role, atomic guard, session and recovery cases.
- PR #40 CI #585 / run `49001430921`: validate SUCCESS; `npm run check` PASS; `npm test` 419/419 PASS; local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 FK violations); production deploy job SKIPPED.
- This is candidate QA evidence only; PR is not merged and production is unchanged.

## Decision

- Member owner scoping by session is source-visible for balance, transaction/ledger, position, profile, notification, MOU and invoice routes. A/B resource-ID tests are now present and CI-validated in PR #40.
- Main-branch role guard and Owner bootstrap are defective; Owner bootstrap secret/configuration is absent and no Owner exists in production. Candidate fixes are validated but not deployed.
- **Auth/account isolation: PARTIAL / NO-GO** until PR #40 is accepted through change control and Owner bootstrap configuration/readiness is resolved. No production role/session/secret/user mutation is allowed during Gate 0.

## Change boundary

Only GitHub source/test and Cloudflare GET/SELECT metadata were read. Production D1 queries were SELECT-only with `rows_written=0`, `changed_db=false`. No source, public/auth page, Worker, D1, user, role, session, balance, ledger, round, settlement or secret was changed.
