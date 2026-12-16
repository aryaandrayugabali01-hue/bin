# Gate 0 Evidence — production Owner bootstrap readiness

**Task:** `G0-AUTH-OWNER-BOOTSTRAP-PRODUCTION-READINESS-109`  
**Captured:** 2026-12-13T03:55:10+07:00 (Asia/Jakarta)  
**Authority package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Current production facts

- Worker `biner` deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- Worker settings expose only these secret binding names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding exists. No secret values were retrieved.
- Production D1 role counts: 1 active Admin, 3 active Members, 0 Owner accounts. `owner_guard` has 0 rows.
- All D1 queries were read-only; `rows_written=0`; `changed_db=false`.

## Current-main bootstrap defect

- Main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- Session selection routes all `/api/owner/*` paths, including `POST /api/owner/bootstrap`, through `biner_owner_session`; the bootstrap handler itself expects an authenticated Member identity to promote. A normal Member cookie therefore cannot reach the intended bootstrap handler.
- The handler also requires `BINER_BOOTSTRAP_KEY`; that secret binding is absent in production. The dedicated Owner login path requires `OWNER_USERNAME` and `OWNER_PASSWORD`, also absent.

## Existing candidate repair

- PR #40 head `7b549b1e10045999cd7cf42fd98735a8fec07fc2` routes only the exact bootstrap POST through `biner_session`, requires active Member role, atomically claims the singleton guard, promotes the Member, records audit, creates a separate HttpOnly/Secure/Strict Owner session, and rolls back on failure.
- `tests/owner-bootstrap-runtime.test.mjs` covers successful promotion, recovery of same-member guard, rollback after audit/session failure, invalid key, cookie separation, Admin-role rejection, existing Owner guard and dedicated Owner credential mode.
- CI #597 / run `49023168432` passed 420/420 tests and local D1 migration/export/restore; production deploy skipped.
- Candidate remains OPEN/UNMERGED. No bootstrap key or dedicated Owner credentials have been provisioned.

## Decision

**Production Owner bootstrap: NOT READY / NO-GO.** Candidate source and QA are validated, but production has no required bootstrap or Owner login secret and no Owner/guard record. No production bootstrap POST, secret change, role change, session creation or D1 write was attempted.
