# Gate 0 Run 596 — Owner/Admin production parity and review acceptance

- **Task ID:** G0-596-OWNER-ADMIN-PRODUCTION-PARITY-AND-REVIEW-ACCEPTANCE-001
- **Timestamp:** 2026-12-29T06:26:26+07:00 (Asia/Jakarta)
- **Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Verification:** exact SHA-256 match; ZIP integrity PASS; embedded manifest 64/64 files verified.
- **Mode:** production control-plane metadata + D1 SELECT/PRAGMA read-only; candidate CI and disposable local D1 evidence only.

## 1. Identity recheck

| Resource | Verified state |
|---|---|
| Repository main | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Audit branch before this run | `e51669690b9783600beef0cef1ba2fa39428fe5e` |
| PR #170 candidate HEAD | `cff01d05321112c6669fe0df48776d34207cf23a` |
| PR #170 base | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| PR #170 state | OPEN, DRAFT, UNMERGED |
| Worker | `biner`, version 89, 100% traffic |
| Active Worker version | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16Z |
| Domain | `https://biner.my.id` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables |
| Applied migration | `0028_winrate_multiplier_contract.sql` (id 28) |

## 2. Current production Owner/Admin parity

Read-only D1 inspection confirmed:

- `owner_guard` table exists, with zero rows.
- `admin_user_assignments` table is absent.
- `users.auth_epoch` and `sessions.auth_epoch` columns are absent.
- Owner count = 0.
- Active Admin count = 0; one historical Admin account is CLOSED.
- Koin accounts = 0; Koin ledger = 0; Koin rounds = 0; policy versions = 0; policy audit rows = 0.
- No account PII was selected.

Current Worker binding metadata (names and types only; no values read):

- `DB` — D1 binding.
- `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — secret_text.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are not present.

The candidate `scripts/check-owner-secrets.mjs` accepts only the Owner direct-credential pair or the first-claim bootstrap key. With Owner count 0 and the observed binding names, its deterministic result is `OWNER_AUTH_MODE_NOT_CONFIGURED`. The candidate test explicitly confirms that `ADMIN_USERNAME` alone does not satisfy Owner authentication (`tests/owner-secret-preflight.test.mjs`, “No configured Owner authentication mode fails closed”). Therefore the candidate production release preflight cannot pass until an approved Owner authentication mode is configured.

## 3. Current-main versus PR #170 role boundary

Source comparison:

- Current main `src/index.js` allows `requireKoinAdminUser` to fall back from an Admin session to an Owner session. Current main also retains legacy Admin secret-based auto-provisioning through `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
- PR #170 candidate makes session cookies role-specific, binds privileged sessions to `auth_epoch`, rejects Owner access to Koin Admin operations, and requires an existing managed Admin account for Admin login.
- Candidate Owner management endpoints create/manage Admin accounts. Candidate `ensureControlUser` rejects non-Owner provisioning, so Admin accounts are manually created through the authenticated Owner endpoint.
- Candidate migration `0039_admin_user_assignments.sql` adds exclusive Admin–Member assignment and database guards. The candidate blocks Owner/Admin APIs on D1 0028 until the required schema exists.

This candidate separation matches the locked manual Admin-provisioning direction, but remains QA evidence only until approved and released.

## 4. Global 50.00% seed behavior

Candidate migration `0031_seed_global_winrate_50.sql` seeds only when an active Admin actor exists at migration time. In a fresh production database where migration 0031 runs before an Admin exists, it intentionally leaves Global unseeded.

The candidate Owner Admin-creation handler compensates by re-running the idempotent 50.00% PROBABILITY seed and immutable audit insert in the same D1 batch as first Admin creation. Exact-head G0-537 QA #33 verifies one enabled Global 50.00% policy, attributed to the created Admin, plus one immutable `POLICY_ENABLED` audit row. This was verified only on disposable local D1.

## 5. Exact candidate validation and review state

| Check | Exact run | Result |
|---|---:|---|
| Biner CI | #4782 / `52380239333` | SUCCESS; 498 passed, 0 failed, 1 skipped |
| Production snapshot restore | #936 / `52380228862` | SUCCESS; read-only export at production migration 0028, isolated local restore and migrations through 0040, verifier PASS, 499/499 tests |
| G0-537 Owner/Admin/Global-50 QA | #33 / `52380228891` | SUCCESS; direct Owner login, singleton guard, Owner-created Admin, Admin role boundary and Global 50.00% policy/audit PASS on disposable local D1 |

PR #170 currently has zero formal submitted reviews and zero inline review comments. The 24 December P1 finding about job-scoped Cloudflare token exposure is addressed in the candidate workflow: the token is scoped to the read-only export step, and `tests/production-backup-restore-workflow.test.mjs` asserts no token at job scope or in the dependency-install step (test lines 270–286). The 27 December Codex review attempt failed because the review usage limit was reached. A separate authorized human review is still outstanding.

Release-order comparison:

- Current main workflow applies D1 migrations before deploying the Worker.
- PR #170 candidate workflow deploys the schema-aware Worker first, then applies migrations. This is required because Worker v89 is not a safe rollback target after the auth-generation and assignment migrations.
- Candidate production deployment jobs were SKIPPED; no live rollout was performed.

## 6. D1 backup/restore boundary

Current D1 Time Travel bookmark lookup succeeded read-only. No restore was invoked. Cloudflare's current documentation says retention is 7 days on Workers Free and 30 days on Workers Paid; the account's applicable plan/retention remains BELUM DIKETAHUI. Cloudflare documents restore as destructive and in-place, requiring D1 Write permission. Official source: https://developers.cloudflare.com/d1/reference/time-travel/ (last updated 2026-12-08).

## 7. Production impact

All production SQL was SELECT/PRAGMA only. Each query reported `rows_written=0` and `changed_db=false`.

- Public pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- Worker secrets/bindings: unchanged.
- Domain, traffic and deployment: unchanged.

## 8. Gate 0 result

**GATE 0 remains NO-GO.**

Critical blockers confirmed:

1. Production has no Owner, no active Admin, no assignment/auth_epoch schema and no Global policy.
2. Owner authentication secrets are absent; candidate release preflight returns `OWNER_AUTH_MODE_NOT_CONFIGURED`.
3. PR #170 remains Draft/unmerged with no independent formal review.
4. Production schema and Worker remain at v89 / D1 0028; candidate migrations and role separation are not live.
5. Production rollback/retention acceptance and other Gate 0 market/frontend/API evidence remain incomplete.

**Next exact task:** `G0-597-MARKET-FEED-SOURCE-RIGHTS-AND-FRESHNESS-ACCEPTANCE-001` — continue an independent Gate 0 area while retaining Owner secret readiness and independent review as explicit blockers.
