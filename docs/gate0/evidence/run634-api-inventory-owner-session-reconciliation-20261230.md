# Run 634 — API inventory and Owner session reconciliation

**Timestamp:** 2026-12-30T17:28:17+07:00 Asia/Jakarta  
**Task:** G0-634-API-INVENTORY-ROUTE-AND-OWNER-SESSION-RECONCILIATION-001  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Expected SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Main HEAD:** 41f0116a1629fdaedbdd035d454d587c6a737f7c  
**Audit branch pre-run HEAD:** ae64affe00e53d5833c1a9e77a71b4229e102dfc

## 1. Authority package verification

- Reopened the exact Library ZIP at /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip.
- SHA-256 matched the expected value exactly.
- unzip -t completed successfully.
- Embedded MANIFEST.json declares 64 files; all 64 were present, byte counts matched, and SHA-256 hashes matched (64/64 PASS).
- Read root README.md, 00_PANDUAN/00_MASTER_PLAN.md, 02_KEPUTUSAN_PRODUK_FINAL.md, 03_CATATAN_REVISI_11_DESEMBER_2026.md, and 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md.
- The 19 December BOS override remains authoritative for the exact superseded decisions: PROBABILITY only, BATCH_QUOTA retired, 50.00% initial Global Winrate, 100.00–50,000.00 Koin stake, and profit component r=0.85–0.95 (step 0.01). The package's older 0.89 lower bound and BATCH_QUOTA option are not active decisions.

## 2. Fresh production identity

- Cloudflare Worker biner: active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b.
- Latest deployment ID: f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic allocation 100%.
- Domain: https://biner.my.id.
- Worker D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker settings metadata exposes secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner names OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY are absent. No secret values were read.
- Production D1 migration head: 0028_winrate_multiplier_contract.sql, 28 applied migrations.

## 3. Active current-main API route inventory

Source: main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.

| Method | Route | Auth / scope | Source |
|---|---|---|---|
| GET | /api/health | Public | index.js:631 |
| GET | /api/config | Public | index.js:642 |
| GET | /api/market | Public, legacy generic market snapshot | index.js:653 |
| GET | /api/auth/google/start | Public OAuth start | index.js:619 |
| GET | /api/auth/google/callback | OAuth state/nonce | index.js:623 |
| POST | /api/auth/register | Public, auth rate limit | index.js:661 |
| POST | /api/auth/login | Public, auth rate limit | index.js:703 |
| POST | /api/auth/logout | Member session | index.js:732 |
| GET | /api/auth/me | Member session | index.js:739 |
| GET/POST | /api/admin/login | Admin control session | index.js:743–747 |
| POST | /api/admin/logout | Admin control session | index.js:748 |
| GET/POST | /api/owner/login | Owner control session | index.js:755–759 |
| POST | /api/owner/logout | Owner control session | index.js:760 |
| POST | /api/owner/bootstrap | Member first claim or guarded Owner recovery | index.js:834–929 |
| PATCH | /api/profile | Session-derived Member | index.js:782–789 |
| POST | /api/profile/password | Session-derived Member | index.js:790–801 |
| GET/POST | /api/notifications | Session-derived Member | index.js:803–832 |
| GET | /api/admin/users | Admin | index.js:934–938 |
| POST | /api/admin/users/{uuid}/status | Admin | index.js:939 |
| GET/POST | /api/admin/invites | Admin; POST returns locked/403 | index.js:940–947 |
| GET/POST | /api/owner/admins | Owner | index.js:949–968 |
| DELETE | /api/owner/admins/{uuid} | Owner | index.js:970–984 |
| GET/POST | /api/owner/system | Owner | index.js:986–987 |
| GET | /api/admin/audit | Admin | index.js:988 |
| GET | /api/owner/audit | Owner | index.js:989–995 |
| GET | /api/koin/policy | Member | koin-engine.js:293–300 |
| GET | /api/koin/account | Member | koin-engine.js:302–314 |
| POST/GET | /api/koin/rounds | Member; POST requires Idempotency-Key | koin-engine.js:315–324 |
| GET | /api/koin/rounds/{uuid} | Member; round ID and session user ID both queried | koin-engine.js:325–330 |
| GET | /api/koin/ledger | Member | koin-engine.js:332–339 |
| GET | /api/admin/koin/overview | Admin/Owner in current main | koin-engine.js:410–428 |
| GET | /api/admin/koin/policies | Admin/Owner in current main | koin-engine.js:430–438 |
| POST | /api/admin/koin/policies/global | Admin/Owner in current main; idempotent policy version | koin-engine.js:440 |
| POST | /api/admin/koin/policies/per-user | Admin/Owner in current main; target Member validated | koin-engine.js:441 |
| POST | /api/admin/koin/pause | Admin/Owner in current main; idempotent | koin-engine.js:442–460 |
| POST | /api/admin/koin/accounts/{uuid}/provision | Admin/Owner in current main; manual/idempotent | koin-engine.js:462–500 |
| GET | /api/admin/koin/accounts/{uuid} | Admin/Owner in current main | koin-engine.js:502–511 |
| GET | /api/admin/koin/audit | Admin/Owner in current main | koin-engine.js:513–517 |
| GET | /api/admin/koin/batches | Retired; returns HTTP 410 LEGACY_FEATURE_DISABLED | koin-engine.js:519–521 |

The central legacy guard in src/index.js:574–600 returns HTTP 410 for old wallet, transaction, deposit, withdrawal, exchange, trading, legacy Admin/Owner money routes, Dipay callback/invoice/status, MOU routes, and legacy market query variants. Plain GET /api/market remains a generic legacy snapshot and is not the Koin Market Reference contract. No active Top Up API route was found.

## 4. Session and ownership findings

- currentUser() at src/index.js:82–99 hashes the cookie token and joins sessions.user_id to users.id; active status and session expiry are checked server-side.
- Owner sessions additionally require an exact owner_guard(singleton_id=1, owner_user_id=user.id) match and exactly one Owner row.
- requireUser() at lines 101–105 returns the server-resolved user. Member Koin handlers use user.id; no client-supplied user_id is used to select the Member account.
- Member round detail includes both round UUID and session-derived user.id; ledger, account, round list and notifications queries are scoped by session-derived user ID.
- requireKoinAdminUser() at src/index.js:107–112 accepts an Admin session and, if absent, an Owner session. handleKoinRequest() at src/koin-engine.js:525–536 permits both roles on /api/admin/koin/*.
- Current main has no admin_user_assignments or auth_epoch reference in src/index.js; production D1 has no assignment table and no auth_epoch columns in users or sessions.
- Current main therefore does not enforce exclusive Admin–Member assignment on Koin overview, Per User policy, account detail or provisioning. The current main Admin API also has no assignment-scoped user listing.
- Candidate PR #170 exact head 6650170a20dcec942aa71a7fb107f7e556dafb33 contains auth_epoch, Admin–Member assignment checks and an explicit 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN for Owner sessions on Koin Admin endpoints. This candidate is not merged or deployed.

## 5. Owner bootstrap and production custody

- Current main Owner bootstrap requires either a complete OWNER_USERNAME + OWNER_PASSWORD pair for direct login, or a valid 64-hex BINER_BOOTSTRAP_KEY for first claim/recovery.
- All three Owner binding names are absent from the active Worker settings. The current deployed configuration therefore cannot initialize or authenticate a production Owner.
- Production D1 aggregate SELECT: Owner users=0; owner_guard rows=0; active Admin=0.
- Candidate PR #170 is OPEN/DRAFT/UNMERGED. Formal review submissions=0 and inline review threads=0. Candidate CI run 51897648121 passed 484/485 tests with one intentional skip and 0 failures; deployment job was SKIPPED. This is isolated candidate QA, not production Owner custody.

## 6. D1 schema and data parity observed during API audit

- D1 Studio lists 24 tables including d1_migrations (23 application tables), plus Cloudflare internal _cf_KV in sqlite_master.
- Read-only aggregate result: migration count=28, latest migration=0028; Owner=0; active Admin=0; owner_guard=0; admin_user_assignments absent; koin_accounts, koin_ledger, koin_rounds, policy versions and policy audit all 0 rows.
- users and sessions definitions have no auth_epoch columns.
- koin_policy_batches remains in production and has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Its schema and the koin_policy_versions/koin_rounds CHECK constraints still contain legacy BATCH fields. Existing policy/round triggers reject non-PROBABILITY inserts, but the batch table itself is not fully write-retired at DB level.
- The production round stake trigger still allows 100.00–100,000.00 Koin; migration 0032's 50,000.00 cap is not live. The production round symbol CHECK still uses six legacy .vxc symbols; migration 0030 is not live.
- All D1 Studio statements were read-only SELECTs; schema inventory reported rowsWritten=0. No DML, DDL, migration, provisioning or restore was run.

## 7. QA and live checks

- Main HEAD 41f0116a1629fdaedbdd035d454d587c6a737f7c: GitHub Actions run 52720740423, npm run check && npm test, 418/418 PASS, 0 failures, 0 skipped; deploy job SKIPPED.
- Audit branch pre-run HEAD ae64affe00e53d5833c1a9e77a71b4229e102dfc: GitHub Actions run 52722337196, 444/444 PASS, 0 failures, 0 skipped; deploy job SKIPPED.
- PR #170 candidate exact head 6650170a20dcec942aa71a7fb107f7e556dafb33: CI run 51897648121, 484 passed, 0 failed, 1 skipped; deploy job SKIPPED.
- Direct web-reader requests for /api/health, /api/koin/account, /api/admin/koin/overview and /api/admin/koin/batches returned internal access errors, not HTTP status codes. Live route status is therefore not inferred from this attempt.
- Previous Run 599 live Browser Run evidence recorded OPTIONS 404 on 11 sampled endpoints and no Access-Control-Allow-* headers. Current source still has no explicit OPTIONS handler. External consumers and their CORS requirements remain BELUM DIKETAHUI.

## 8. Decision and next action

**API inventory: PARTIAL / NO-GO. Auth and account isolation: NO-GO. Overall Gate 0: NO-GO.**

Critical unknowns remain: deployed v89 route-by-route HTTP/schema parity, external consumers, full request/response/error contracts, per-route Koin rate limits, Admin assignment and Owner operational boundaries in production, Owner credentials/singleton custody, and A/B runtime tests against the exact production-compatible candidate.

**Next exact task:** G0-635-API-RUNTIME-ERROR-AND-AB-OWNERSHIP-ACCEPTANCE-001 — capture endpoint-by-endpoint error/schema behavior and run synthetic A/B Member/Admin ownership tests on the isolated candidate; keep production read-only.

## Run 634 source-control correction — current PR heads and exact candidate QA

- PR #170 current head is 0acfa1cbdfa98558907480fbee969c6940d5558e (not the earlier historical candidate commit 6650170a20dcec942aa71a7fb107f7e556dafb33). The current head source blob src/index.js is 0fa2a6145c617aaeea2e1c4622b07f5766cd2a6e and contains auth_epoch session checks, Admin–Member assignment enforcement, and explicit 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN for Owner sessions on Koin Admin endpoints.
- Current PR #170 exact-head CI run 52618328309 completed SUCCESS: 519 tests, 518 passed, 0 failed, 1 skipped; deployment job SKIPPED. PR #170 remains OPEN/DRAFT/UNMERGED with 0 formal review submissions and 0 requested reviewers. Candidate QA does not establish production custody or release approval.
- The earlier 6650170a20dcec942aa71a7fb107f7e556dafb33 / run 51897648121 result (484 passed, 1 skipped) is historical candidate evidence, not the current PR #170 HEAD; it is superseded for current-candidate reporting.
- PR #127 is CLOSED and MERGED to main at merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd. Its merged contract pins r=0.85–0.95, PROBABILITY-only, BATCH_QUOTA retired, Global default 50%, stake 100–50,000 Koin and closed-loop non-cash.
- PR #103 is CLOSED but not merged; its atomic GLOBAL pause fix is confirmed present in current main. PR #102 remains OPEN and is auth/security scope only. PR #153 remains OPEN/DRAFT and its body explicitly identifies Top Up/payment/Rupiah changes conflicting with the active 15/19 December authority; it is not an approved implementation source.
