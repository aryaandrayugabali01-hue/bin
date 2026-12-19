# Run 87 — G0-AUTH-OWNER-BOOTSTRAP-PRODUCTION-READINESS-087

- **Timestamp:** 2026-12-13T00:23:49.662+07:00 (Asia/Jakarta) / 2026-12-12T17:23:49.662Z (UTC)
- **Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- **Package integrity:** ZIP test PASS; manifest declares 64 payload files and all 64 byte-length/SHA-256 checks PASS; package README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- **Repository:** production `main` `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` before this commit `ab733ed950701163a49944a6072850347c294882`.
- **Production Worker:** `biner`, version 65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic; script etag `a7414c3cfc8f686765dab1b13c3720d3058d49d7ebd73688f9e5ef102274dca7`.
- **D1:** `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.


## Production D1 read-only evidence

Executed only these SQL statements against existing production D1 `biner-db`:

1. `SELECT name, sql FROM sqlite_master WHERE type='table' AND name IN ('owner_guard','users')`
2. `SELECT role, COUNT(*) AS total FROM users GROUP BY role`
3. `SELECT COUNT(*) AS owner_guard_rows FROM owner_guard`

Results:

- `owner_guard` exists with singleton primary key `singleton_id=1`, `owner_user_id TEXT NOT NULL REFERENCES users(id)`, and `created_at`.
- User role counts: `admin=1`, `user=3`, `owner=0`.
- `owner_guard_rows=0`; no production Owner has claimed the singleton guard.
- Each D1 response reports `rows_written=0` and `changed_db=false`.
- No user identifiers, names, emails, phone numbers, password hashes, session tokens, or secret values were selected or exposed.

## Deployed Worker configuration

Cloudflare version 65 metadata shows these binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The production version does **not** list `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`. Secret values were not read.

## Main versus candidate code

- Current main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: the generic session selector at line 1092 routes every `/api/owner/*` path, including `POST /api/owner/bootstrap`, through `biner_owner_session`; line 1093 requires that session before route handling. The first-Owner bootstrap cannot be reached by a normal Member session on current main.
- PR #40 candidate branch `fix/gate0-owner-bootstrap-session-main-current`, head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1`, source blob `19068c462a8e888b2f8c835c96b991fda268d91d`: exact `POST /api/owner/bootstrap` uses `biner_session` and requires role `user` (`1092-1094`). Handler validates `env.BINER_BOOTSTRAP_KEY` with a minimum 32-character supplied key, then batches singleton guard claim, Member→Owner promotion, audit row and separate Owner session creation (`1493-1534`).
- Because `BINER_BOOTSTRAP_KEY` is absent from deployed v65 bindings, the candidate handler would fail closed in production until its required secret binding is configured through the approved release/change-control process.

## Candidate CI and release state

- PR #40 remains **OPEN / DRAFT / UNMERGED**; base main remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Candidate head CI #585 / run `49001430921`: validation job SUCCESS; local D1 migrations and export/restore steps SUCCESS; production deployment job SKIPPED. Recorded candidate test suite: `npm run check` PASS and `npm test` 419/419 PASS.
- The candidate QA result does not alter production Owner readiness, production binding configuration, or the D1 role counts.

## Decision

**Owner production readiness remains NO-GO.** Three independent facts agree: current main's bootstrap session path is wrong, production has zero Owner rows and zero owner_guard rows, and deployed v65 has no `BINER_BOOTSTRAP_KEY` binding. PR #40 is a tested candidate only; it is not deployed and its production bootstrap secret is not configured.

## Change boundary

Only SELECT statements were run against production D1. For all three queries: `rows_written=0`, `changed_db=false`. No production Worker, D1 schema/data, user, role, session, balance, ledger, round, settlement, public/auth page, or secret was changed.
