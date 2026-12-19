# Owner bootstrap production binding check — 2026-12-12T23:22:11+07:00

- **Task:** G0-AUTH-OWNER-BOOTSTRAP-SECRET-076
- **Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Worker:** `biner`, v65, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic.
- **D1:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- **Mode:** GET-only Worker settings + SELECT-only D1. Secret values were never requested or printed.

## 1. Deployed Worker settings

Cloudflare `GET /accounts/{account_id}/workers/scripts/biner/settings` succeeded. The only deployed binding names are:

- D1 binding `DB`
- Secret bindings `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` or `OWNER_PASSWORD` binding is present. The separate Worker architecture read confirms the same deployed binding set. Secret values were not accessed.

## 2. Actual production Owner state

Read-only aggregate query returned:

| Measure | Count |
|---|---:|
| `owner_guard` rows | 0 |
| active Owner users | 0 |
| active Admin users | 1 |
| active Member users | 3 |

Query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.

## 3. Main versus candidate code

- GitHub code search on current main for `/api/owner/bootstrap` returned no source match; production v65 does not expose this bootstrap route.
- PR #40 head `dc72300ad274eb5380e17bd519423a365cfdc423` remains **OPEN / DRAFT / UNMERGED**. Its candidate adds `POST /api/owner/bootstrap` and requires `env.BINER_BOOTSTRAP_KEY` with a supplied key length of at least 32 characters.
- The candidate's seven tests include a missing/incorrect-key test asserting the account and guard remain unchanged. The latest candidate CI previously passed 418/418; that does not provision the missing production binding or Owner.
- The candidate also supports a separate Owner credential pair via `OWNER_USERNAME` and `OWNER_PASSWORD`, neither of which is deployed.

## 4. Decision

Production currently has no Owner guard, no active Owner user, no bootstrap endpoint in main, and no Owner bootstrap/credential binding. The existing Admin credential pair is not an Owner identity. Owner bootstrap cannot be completed from the deployed configuration, and the draft PR does not change production.

No secret was set, no account was provisioned, no role was changed, no session was created, no D1 data was written, and no Worker deployment occurred. **Owner bootstrap remains a critical Gate 0 blocker.**


## Correction — Run 77 direct source verification — 2026-12-12T23:22:11+07:00

The earlier statement “current main contains no `POST /api/owner/bootstrap` route” was based on a GitHub code-search miss and is incorrect. Direct fetch of current-main `src/index.js` around line 1492 confirms the route exists. It requires `env.BINER_BOOTSTRAP_KEY`, uses `user.id` from the server-loaded session, then performs sequential `owner_guard` insert/read, user role update and audit insert. It does not create a separate Owner session/cookie and has no batch rollback cleanup. The deployed binding is still absent and production Owner guard/user counts remain zero. PR #40 draft candidate improves atomic batch/session handling but is unmerged and still requires the missing key. Correct status: route present, binding absent, Owner not bootstrapped.
