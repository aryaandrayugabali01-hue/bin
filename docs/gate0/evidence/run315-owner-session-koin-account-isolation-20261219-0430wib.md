# Run 315 — Owner/session and Member Koin account-isolation QA

- **Timestamp:** 2026-12-19T04:30:54+07:00 (audit snapshot; Asia/Jakarta).
- **Task ID:** `G0-RUN315-OWNER-SESSION-DRIFT-AND-KOIN-ACCOUNT-ISOLATION-QA`.
- **Mode:** production read-only inspection + non-production candidate test; no production mutation.

## Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP integrity: CRC PASS; 65 archive entries; 64/64 manifest payload hashes and byte lengths MATCH.
- Root `README.md` was reopened and treated as the highest authority. It explicitly separates Admin Winrate from payout factor and requires both PROBABILITY and BATCH_QUOTA. No archived source was used as an active instruction.

## Repository, Worker and D1 identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Audit branch: `audit/gate0-v11` (this run appends evidence and updates; final commit SHA is reported by the write result).
- Candidate branch: `candidate/gate0-zip-contract-owner-20261219`.
- Worker: `biner`, active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- Worker settings expose D1 binding `DB`, Admin credential names, and Google OAuth credential names. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` names are present in the current settings response. Secret values were not requested or read.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend `production`.
- D1 API database metadata reports `num_tables=0`, while D1 Studio's read-only `sqlite_master` query lists 24 application tables. The metadata discrepancy is **BELUM DIKETAHUI**; table inventory uses the actual read-only SQLite result.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.

## Production D1 read-only evidence

- User roles: 1 active Admin, 4 active Member, 0 Owner.
- `owner_guard`: 0 rows; `sessions`: 4 rows.
- Koin accounts: 0; Koin ledger: 0; Koin rounds: 0.
- Policy versions: 0; policy batches: 0; Admin operations: 0; policy audit: 0.
- Legacy wallets: 18; legacy ledger: 0.
- `koin_policy_control` singleton exists with `is_paused=0`.
- `owner_guard` table has a singleton primary key and Owner foreign key, but no D1 trigger references `owner_guard`; Owner/session enforcement depends on Worker code.
- D1 trigger definitions include `koin_round_probability_only`, `koin_round_validate_settlement`, and `koin_round_validate_stake_bounds`. The policy/round triggers reject BATCH_QUOTA, settlement constraints retain 85–95 profit-percent / 1.85x–1.95x total, and the stake trigger enforces 100–100,000 Koin. Current source uses a different 100–50,000 Koin bound. These are contract mismatches against the active ZIP; ZIP does not define numeric stake bounds.
- Every D1 query was SELECT-only. Query metadata reports `rowsWritten=0`; `changed_db=false`.

## Session and route ownership findings

- Current `main` `src/index.js:82–98` resolves identity from the session token hash joined to `sessions.user_id` and `users.id`; an Owner session is returned only when `owner_guard` points to that exact Owner and exactly one Owner role exists.
- `requireKoinAdminUser` checks the separate Admin session and then the guarded Owner session. `routeApi` supplies the resolved session user to `handleKoinRequest`.
- Current `src/koin-engine.js` explicitly rejects non-Admin/non-Owner callers on Admin Koin routes and rejects non-Member callers on Member Koin routes.
- Member account summary, statistics, active/history round list, round detail, and Koin ledger queries bind the authenticated `user.id`. Round detail additionally filters by both round ID and `user_id`, returning `ROUND_NOT_FOUND` for a foreign resource.
- Profile update binds `user.id`; notification list/read/mark-all queries bind `user_id`. Existing tests cover session-owned profile updates and cross-account notification reads/updates.
- Existing Koin test coverage verifies foreign round-detail isolation. It did not directly assert that account summary, round-list, and ledger endpoints ignore a client-supplied `user_id` query parameter.

## Concrete QA progress on the candidate branch

- Added a regression test to `tests/koin-engine.test.mjs` on the existing candidate branch. It requests account, rounds, and ledger with `?user_id=member-B` while the authenticated actor is `member-A`, then asserts all Koin ownership queries bind only `member-A`.
- Test commit: `57532ec17833209006161ac7396cfc0887742efc`.
- Exact-head CI run: `50393069095`, **IN_PROGRESS at this snapshot**. No pass claim is made until the exact run completes.
- Previous candidate head `7129473e6ce54b15c516954c0c7b86b69cd1d299` had CI run `50383211060`: 412 tests passed, 0 failed, 0 skipped; isolated local D1 migration validation passed; deployment job skipped.
- PR #126 remains draft/open. Automated review still has an unresolved P2 finding for `/api/config` versus payout/stake runtime mismatch and an outdated P1 thread for evidence links. No independent human security approval is recorded.
- Production A/B Koin runtime isolation was **not** exercised because production has zero Koin accounts, ledger rows, and rounds. It remains **BELUM DIKETAHUI** pending isolated QA data.

## Public baseline and release evidence

- Web smoke attempts for `/`, `/privacy`, `/terms`, and `/api/health` returned tool-level inaccessible errors before an HTTP response. No HTTP status or screenshot is claimed.
- Cloudflare D1 Time Travel documentation (last updated 8 Dec 2026) states restore overwrites the database in place. Worker rollback documentation (last updated 19 Nov 2026) states rollback creates a new deployment; associated storage state is not captured by Worker versions. No restore or rollback rehearsal was run.
- Source download for the deployed Worker bundle was truncated by the connector before the route-dispatch section. Therefore deployed v89 route parity is not re-proven in this run; Run 314 remains the last complete deployed-route inspection.

## Decision and change record

- **Gate 0: NO-GO.** Critical blockers remain: production Owner identity/custody and Owner secret bindings; deployed v89 session/bootstrap parity; actual two-account Koin runtime isolation; payout/BATCH_QUOTA/stake contract reconciliation; public HTTP/screenshot baseline; and restore/rollback rehearsal.
- Public pages/auth pages: unchanged.
- Production Worker and traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No migration, DDL, DML, provisioning, policy write, round request, or settlement request was sent.
- Next exact task: `G0-RUN316-ADMIN-ROLE-ENFORCEMENT-AND-LIVE-WORKER-SOURCE-PARITY-QA`.

## Run 315 follow-up — exact-head CI closeout (2026-12-19T04:30:54+07:00)

- Candidate PR #126 commit `57532ec17833209006161ac7396cfc0887742efc` exact-head CI run `50393069095` completed **SUCCESS**.
- Validation job `155475850268`: source packaging PASS; dependencies installed; full D1 migration history applied to an isolated local database PASS; `npm run check` PASS; `npm test` PASS.
- Test totals: **413 passed, 0 failed, 0 skipped, 0 todo**. The new authenticated-owner regression test is included in this 413-test run.
- Deployment job `155477839075` was **SKIPPED**. No Worker or production deployment occurred.
- This closes the candidate source-level test for Member account, rounds-list, and ledger requests ignoring a client-supplied foreign `user_id`. It does not substitute for a live two-account production/QA D1 exercise.
- PR #126 remains draft/open. The automated P2 payout/config runtime mismatch remains unresolved; the P1 evidence-link thread is outdated but still unresolved. No independent human security review is recorded.
- Gate 0 remains **NO-GO** for Owner production custody/session parity, live A/B Koin runtime isolation, payout/BATCH_QUOTA/stake reconciliation, public HTTP/screenshot baseline, and restore/rollback rehearsal.

