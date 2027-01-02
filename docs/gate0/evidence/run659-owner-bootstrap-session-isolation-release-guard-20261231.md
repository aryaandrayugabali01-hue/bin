# Gate 0 Run 659 — Owner bootstrap, session isolation, and release guard

Timestamp: 2026-12-31T11:29:39+07:00 (Asia/Jakarta)

## Authority and identity

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Reopened package; SHA-256 matches. ZIP CRC check passed; manifest declares 64 files (65 ZIP entries including the manifest).
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- PR #170 QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- PR #170 head before this run's fix: `433e5d9ca18708732060b943b1210c0ff1e5cda4`.
- PR #170 final head after this run's QA-branch fix: `236ea6a7f18f19ed316f0f9bf9fb518754398a20`. PR remains Draft/open, 198 commits, 62 changed files, zero formal reviews.
- Audit branch before this run's report update: `b4759ef16575a0e83b63bc2a79e32391e9380559`. PR #60 remains Draft/unmerged.
- Worker: `biner`, version 89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.

## Production D1 — SELECT/metadata only

Latest applied migration remains 0028. The live read-only queries confirmed:

| Item | Result |
|---|---:|
| Applied migrations | 28; latest ID 28 |
| Owner users | 0 |
| Active Admin users | 0 |
| owner_guard rows | 0 |
| users.auth_epoch column | absent |
| sessions.auth_epoch column | absent |
| admin_user_assignments table | absent |
| Koin accounts | 0 |
| Koin ledger | 0 |
| Koin rounds | 0 |
| Koin policy versions | 0 |
| koin_policy_control rows | 1 |
| koin_policy_batches rows | 0 |

The single Global control row is unpaused (`is_paused=0`). Trigger inventory confirms `koin_admin_operation_validate_user` checks only that the target is an ACTIVE Member; no Admin–Member assignment table or trigger exists in production. `koin_policy_batches_no_delete` is present, but the retired INSERT/UPDATE guards from migration 0040 are absent.

Every production D1 query in this run returned `rows_written=0` and `changed_db=false`. No DDL, DML, migration, restore or provisioning was executed against production.

## Owner bootstrap and role/session audit — PR #170 candidate source

Reviewed candidate source at final QA head `236ea6a7f18f19ed316f0f9bf9fb518754398a20`:

- `src/index.js:83-160`: schema capability probe, role-bound cookie names, session token hash, expiry, ACTIVE status, and `sessions.auth_epoch = users.auth_epoch`. On legacy D1 0028, Member sessions use the legacy query; privileged Admin/Owner sessions fail closed until the auth-epoch migration exists.
- Owner session acceptance additionally requires the singleton `owner_guard` row to point to the same user and exactly one Owner row to exist.
- `src/index.js:830-1000`: first Owner claim uses either direct Owner credentials or a 64-hex bootstrap key. Bootstrap is rate-limited and constant-time compared. The first-claim batch writes the guard, role promotion, Owner session and audit record together, then removes the Member session. The bootstrap key is not a recovery credential after the singleton Owner exists; direct Owner credentials are required for subsequent login/recovery.
- `src/admin-member-assignment.js:1-29`: Admin claim requires an Admin actor with a valid session auth epoch; target must be a Member; an existing active assignment blocks a second Admin claim. Assignment and audit insertion are batched.
- `migrations/0035_auth_session_generation.sql` adds user/session auth epochs. `migrations/0039_admin_user_assignments.sql` adds exclusive Admin–Member assignments, Owner-only release, assignment immutability and Koin Admin-operation/policy/audit assignment guards. Neither migration is live in production.
- `src/koin-engine.js:394-520`: Member policy/account/round/history/detail/ledger queries bind to the server-resolved `user.id`; round detail binds both round ID and `user.id`. Member GET account/rounds/ledger may reconcile due rounds, so these are stateful recovery reads and must be included in QA.
- `src/koin-engine.js:522-688`: Admin overview/policies/audit are assignment-filtered; Member provisioning and Per User policy require an active assignment; Admin Koin routes reject non-Admin roles; Member Koin routes reject non-Member roles; legacy batches return 410.
- Owner/Admin management routes are separated by cookie namespace and `requireRole`. Owner is not allowed to use Admin Koin endpoints. Admin cannot enter Owner management endpoints.

### Candidate test coverage and execution gating

- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: runs when `CI=true`; covers first claim, bootstrap audit rollback, session recovery, duplicate claim and race scenarios.
- `tests/owner-control-login-d1.integration.test.mjs`: runs when `CI=true`; covers direct Owner credentials and Admin login/session behaviour.
- `tests/owner-session-generation-race.test.mjs` and `tests/role-isolation.test.mjs`: unconditional regression tests.
- `tests/admin-assignment-restored-d1-http.integration.test.mjs`: requires both `CI=true` and `BINER_RESTORED_D1_INTEGRATION=1`; it is run only by the restored-D1 workflow and has not executed on this head because that workflow failed before runner allocation.

Static source review found the intended role/session and assignment checks in the candidate. This is not a test pass: exact-head candidate tests remain unexecuted.

## Concrete release-gate defect found and fixed on QA branch

The candidate `.github/workflows/deploy.yml` originally used two backslashes in each of three evidence checks:

- `GATE0_DECISION: GO`
- `BACKUP_RESTORE_VERIFIED: PASS`
- `WORKER_ROLLBACK_VERIFIED: PASS`

Bash `printf '%s\\n'` emits a literal backslash followed by `n`; the exact-line `grep -qx` therefore fails even when the evidence text is valid. Local reproduction showed bytes ending `5c 6e` and `grep` returned FAIL. The one-backslash form `printf '%s\n'` passed.

Applied a minimal QA-only fix:

- Commit `23fcb796164e1b804f28051dc156eced3656e732`: corrected all three workflow markers.
- Commit `ff4ecd7c534bb632a3493c1f4b2aab4eea4f7631`: added regression test in `tests/deploy-release-gate.test.mjs:88-99` to reject the double-backslash form.
- Commit `236ea6a7f18f19ed316f0f9bf9fb518754398a20`: added the exact-head QA/restore trigger.
- Re-read final candidate workflow: three corrected markers, zero broken markers.
- Local Bash reproduction and local Node regression-predicate check: PASS.

The same broken marker form remains in current main `.github/workflows/deploy.yml:120,123-124`; main was not changed. The fix is only on PR #170's QA branch.

## CI and restore status

- Current main CI #5320 / run `52756784966`: `npm run check`, full local migration history and `npm test` passed; test log ends with 419/419 pass, 0 fail. Deploy job skipped. This is main baseline evidence, not candidate acceptance.
- New candidate Biner CI #5492 / run `52901574570`: queued at the latest check; no result yet.
- G0-537 QA run #54 / `52901571836`: failed before runner allocation; no job steps or log URL.
- Production snapshot restore run #1139 / `52901571784`: failed before runner allocation; no export or local restore occurred.
- Audit-head CI #5490 / `52895365238`: failed before runner allocation; no job steps or log URL.
- Earlier exact-head PR #170 run #5435 / `52852378012` was retried; its latest attempt still had no steps/log URL. No candidate tests ran.
- GitHub Status showed the runner start-delay incident resolved at 2026-12-31 00:19 UTC; current repository runs still fail/queue before execution. The precise repository/account-level cause remains BELUM DIKETAHUI.

## Release protection

PR #170's QA workflow now declares `environment: production` and checks for a non-empty required-reviewer rule with `prevent_self_review=true` before Cloudflare credentials or production operations. Current main's deploy workflow does not yet contain that environment guard. PR #170 remains Draft with zero formal reviews. The live production environment's configured reviewers and account-plan entitlement are BELUM DIKETAHUI. GitHub documentation states that required-reviewer protection for private repositories is limited to GitHub Enterprise; the repository is private, so entitlement must be evidenced before release.

## Run outcome

- Gate 0: **NO-GO**.
- No production Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round, settlement or public/auth page was changed.
- No production deployment was attempted.
- No production D1 rows were written.

Next exact task: **G0-660** — check the queued candidate CI #5492 and exact-head restore/QA runs; verify the production environment reviewer rule and account entitlement; then continue the independent market/public/rollback evidence work while any runner-allocation blocker persists.


## Post-trigger rerun result (2026-12-31T11:31:42+07:00 Asia/Jakarta)

- Candidate Biner CI #5492, run `52901574570`, latest validation job `163778276818`: completed failure with no steps and no log URL.
- Production snapshot restore #1139, run `52901571784`, job `163778285695`: completed failure with no steps and no log URL; no export or local restore occurred.
- G0-537 QA #54, run `52901571836`, job `163778292394`: completed failure with no steps and no log URL; no QA test ran.
- Audit-head CI #5502, run `52901835608`, job `163778220171`: completed failure with no steps and no log URL.
- Failed jobs were retried through GitHub Actions; the latest attempts still ended before any job step or log was created. Exact runner/account cause remains BELUM DIKETAHUI.
- The corrected release guard and regression test remain committed on PR #170 QA branch. The local Bash and Node predicate checks remain PASS; full GitHub CI acceptance is still NOT EXECUTED.
