# Run 162 — API route and account-isolation audit

- Timestamp: 2026-12-14T03:26:00+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification: ZIP integrity PASS; MANIFEST expected 64 files, 64/64 byte-length and SHA-256 checks PASS. Active root README, Master Plan, final product decisions, 11 December revision, Admin Winrate spec, Gate 0 checklist, data invariants, interaction flow, QA acceptance and change-control read. `99_ARSIP_NON_AKTIF` excluded.
- Repository: `aryaandrayugabali01-hue/bin`; current `main` SHA `109877939349191b5951fd765bf57c581642762e`; audit branch `audit/gate0-v11`. No main merge or production deploy.
- Current-main source: `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- PR #51 candidate: branch `fix/gate0-owner-bootstrap-main-20261213-current`, exact head `959821075a105fbc526917e6a8cc864d4feaf106`; candidate source blob `c7cd3d04beaa96e0914301c5757801d34068a02a`; OPEN, unmerged, undeployed.

## Current API inventory from source

Public/auth:
- `GET /api/health`, `GET /api/config`, `GET /api/market`.
- `GET /api/auth/google/start`, `GET /api/auth/google/callback`.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`.
- `GET/POST /api/admin/login`, `POST /api/admin/logout`.
- `GET/POST /api/owner/login`, `POST /api/owner/logout`.

Current authenticated Member:
- `PATCH /api/profile`.
- `POST /api/profile/password`.
- `GET/POST /api/notifications`.

Admin:
- `GET /api/admin/users`, `POST /api/admin/users/:id/status`.
- `GET/POST /api/admin/invites` (POST is locked and returns `INVITATION_WHITELIST_LOCKED`).
- `GET /api/admin/audit`.

Owner:
- `POST /api/owner/bootstrap`.
- `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/:id`.
- `GET/POST /api/owner/system`.
- `GET /api/owner/audit`.

The central retired-feature guard returns HTTP 410 `LEGACY_FEATURE_DISABLED` before legacy wallet, transaction, deposit, withdrawal, exchange, trading, Dipay, MOU and legacy market-query handlers. These retired paths are not active Member Koin APIs. Exact request/response/error schemas for every surviving route and all external callers are not fully evidenced; those details remain BELUM DIKETAHUI.

## Ownership and role findings

- `currentUser()` resolves a hashed session token to an active server-side user. Protected Member handlers use `user.id` from that resolved session for profile updates, password lookup/update/session revocation, and notification list/unread/read queries. No client-supplied `user_id` is used as the acting Member owner in those handlers.
- Admin and Owner URL namespaces select separate session cookies and enforce distinct `admin` and `owner` role gates. Owner bootstrap is a special Member-session path only in PR #51 candidate; production main still has the pre-bootstrap cookie-selection defect.
- Existing candidate runtime tests: profile A cannot update B by supplying B's `id`/`user_id`; notification list is A-only; B's notification ID returns 404 and remains unread; mark-all-read affects only A.
- Added candidate test commit `60cb87b40232de8aa3b20f1ec64d91cd7682c348`: role matrix denies Member and opposite privileged role across 5 Admin routes and 6 Owner routes, including resource-ID mutation paths; role-cookie substitution returns 401; correct Admin/Owner read routes remain accessible.
- Added candidate test commit `959821075a105fbc526917e6a8cc864d4feaf106`: Member A password change ignores B's body IDs, changes only A's password, revokes only A sessions, and writes audit against A; wrong current password causes no mutation.
- Exact-head CI run #746 `49159783108` was still in progress at evidence capture. Earlier run #745 was cancelled after the next commit superseded its head. No PASS is claimed for these new tests until run #746 completes.

## Production D1 read-only snapshot

Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- Roles: Admin=1, Member=3; Owner=0.
- Wallet rows=18; legacy ledger rows=0; sessions=3; owner_guard rows=0; user_notifications rows=0.
- 18 application tables plus migration ledger; SQLite internal `_cf_KV` and `sqlite_sequence` also appear in sqlite_master.
- Every executed statement was a single SELECT; D1 metadata `rowsWritten=0` for all queries; `changed_db=false`.

## Gate 0 decision and risks

- Member Koin balance/ledger/round/history/statistics APIs are absent from current main.
- No Koin round, reservation, policy, batch quota, outcome or settlement schema/API is evidenced in production.
- Full Koin A/B ownership tests cannot exist against absent Koin resources; acceptance remains open until those APIs are implemented after Gate 0 GO.
- External consumers beyond the known same-origin app/provider integrations remain BELUM DIKETAHUI.
- PR #51 explicit security review receipt is for older head `62f1b6a941f764679d6855ad527d9e126e7e9c24`, not this latest head. Distributed-IP PBKDF2 workload and safe step-up/challenge remain open; no security sign-off is claimed.
- Production Owner remains absent. Prior secret-name inventory found no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; no values were read.

## Production impact

No public/auth page, production Worker, D1 schema/data, balance, ledger, position, round, settlement, user, session, or secret was changed. No production SQL write, DDL, migration, restore, provisioning, or deployment occurred.

**Decision: GATE 0 NO-GO.**

## Deployed Worker identity snapshot

- Read-only Cloudflare architecture snapshot at 2026-12-13T20:26:31.740Z: Worker `biner`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100% traffic. The deployment timestamp is 2026-12-12T23:40:41.144535Z.
- Existing binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; no resource was mutated.


## CI #746 failure analysis and test-harness correction

- Exact-head CI #746 / `49159783108` failed `npm test`: 327 passed, 2 failed, 0 skipped. Both failures were in the new role-matrix test because its request helper chose the cookie name from the actor role. Protected Admin/Owner paths deliberately read their namespace cookie first, so the Member token was sent as `biner_session` and the handler correctly returned 401 before role validation; the test incorrectly expected 403.
- The password ownership tests passed in this run. No application source failure was observed.
- Corrected the test helper so the cookie namespace follows the protected route prefix while the token still belongs to the deliberately wrong role. Fix commit: `7b2e7a1699073193da305349e3ae72d0f237a552` on the same PR #51 candidate branch.
- New exact-head CI result is pending/not yet returned. Do not claim test PASS until it completes.


## Corrected exact-head CI and security re-review request

- PR #51 head `7b2e7a1699073193da305349e3ae72d0f237a552`; Actions run #747 / `49160050419` completed SUCCESS. `npm run check` PASS; `npm test` 329/329 PASS, 0 failures, 0 skipped. The earlier #746 harness-only failures were corrected by binding the cookie namespace to the requested route prefix.
- Posted explicit exact-head security re-review request on PR #51: comment `7679842080`. This is a request, not a review result; formal P1/P2 findings or no-findings response remain pending.
- PR remains OPEN, unmerged and undeployed. Deployment job was not invoked.
