# Run 95 — G0-AUTH-OWNER-BOOTSTRAP-READINESS-095

- Timestamp: 2026-12-13T00:43:08.498+07:00 (Asia/Jakarta) / 2026-12-12T17:43:08.498Z (UTC).
- Authoritative ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and manifest 64/64 payload hashes PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Production main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; active Worker v65; D1 `biner-db`.
- Candidate PR #40 head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1`, draft/open/unmerged; CI #585 419/419 PASS; deploy SKIPPED.

## Verified candidate bootstrap contract

From PR #40 `src/index.js` blob `19068c462a8e888b2f8c835c96b991fda268d91d`:

1. Exact `POST /api/owner/bootstrap` uses the authenticated `biner_session` Member cookie; other `/api/owner/*` routes continue to use `biner_owner_session`.
2. The Member route guard requires role `user`; bootstrap accepts only an ACTIVE Member and rejects an already initialized Owner or non-Member role.
3. If both `OWNER_USERNAME` and `OWNER_PASSWORD` are configured, bootstrap returns `OWNER_LOGIN_SEPARATE`; otherwise it requires Worker secret `BINER_BOOTSTRAP_KEY` and request JSON `{ "bootstrapKey": "..." }`. Key length must be at least 32 characters and exact-match the secret.
4. A successful request generates a random Owner session token (4-hour expiry), hashes it, and executes one D1 batch: claim singleton `owner_guard`, promote only the requesting active Member, insert `OWNER_BOOTSTRAPPED` audit, create Owner session, and remove the guard if the promotion did not complete. It returns the Owner session cookie; no client-supplied user ID is accepted.
5. Tests cover missing/wrong key, wrong cookie, Admin-role rejection, audit/session insert failure rollback, single-owner guard, and successful promotion/session.

## Current production preconditions (metadata only)

- Active Worker v65 binding names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding. Secret values were not read.
- Production D1 SELECT: active roles = 1 Admin, 3 Members, 0 Owner; `owner_guard` count = 0. `rows_written=0`, `changed_db=false`.
- Thus Owner bootstrap is not currently configured and no Owner identity exists in production.

## Post-Gate0 runbook (documented, not executed)

1. **Code gate:** accept/merge PR #40 only through the existing repository change-control after review. It is currently draft/open/unmerged.
2. **Secret provisioning:** through the existing Worker `biner` only, set a fresh random 32-byte hex value as secret `BINER_BOOTSTRAP_KEY` using the existing Cloudflare secret-management process. Never place the value in Git, reports, browser logs or chat. Do not set `OWNER_USERNAME` and `OWNER_PASSWORD` simultaneously if using the bootstrap path.
3. **Identity prerequisite:** use the already existing, verified ACTIVE Member account designated by the owner. The account must have a valid Member session. No account creation/provisioning is part of this runbook.
4. **Single request:** send one `POST /api/owner/bootstrap` with the Member session cookie and JSON `{ "bootstrapKey": "<secret>" }`. Do not retry blindly after timeout; first inspect `owner_guard`, user role, audit row and session count using read-only queries to resolve whether the atomic batch committed.
5. **Acceptance:** verify exactly one `owner_guard` row points to the promoted account; exactly one ACTIVE Owner exists; `OWNER_BOOTSTRAPPED` audit exists; Owner session cookie is issued; Member endpoints reject Owner role; Owner endpoints accept Owner role; A/B isolation and Admin target-role tests pass.
6. **Key retirement:** after verified bootstrap, remove/rotate `BINER_BOOTSTRAP_KEY` via existing Worker secret management so the bootstrap endpoint fails closed; retain the singleton owner guard. Do not expose the key.

## Gate0 boundary and decision

- This is a runbook only. No secret was created/set/rotated, no user was promoted, no Owner session was created, and no production D1 write or Worker deploy occurred.
- Owner bootstrap readiness is **PARTIAL / NO-GO** until PR #40 is accepted and the post-Gate0 secret/bootstrap change is separately authorized and verified. The runbook does not authorize execution during Gate 0.
