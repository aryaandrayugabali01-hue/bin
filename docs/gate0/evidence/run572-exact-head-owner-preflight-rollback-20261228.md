# Run 572 — Exact-head rollback and Owner preflight

**Task ID:** `G0-572-EXACT-HEAD-WORKER-ROLLBACK-COMPATIBILITY-AND-OWNER-SECURITY-REVIEW-PREFLIGHT-001`  
**Timestamp:** 2026-12-28T06:39:47+07:00 Asia/Jakarta  
**Decision:** `GATE0_DECISION: NO-GO`

## Authority and identity

- Package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified against the Library file).
- Repository: `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this report: `audit/gate0-v11` at `da810866bc2b39a599d4c13de235e022c4c26e69`.
- QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; code fix `87845a210f98e58bef6077ac5d3d51439462c71b`; exact trigger head `da3e5ce300bef63406e313ed6802edcb50d9e52a`.
- Production Worker: `biner` v89, 100% traffic; domain `https://biner.my.id`.
- Production D1: binding `DB`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028` (28 migration rows).

## Read-only production evidence

The production Owner-state preflight's exact SELECT statements were executed through the existing D1 API. Both returned `changed_db=false` and `rows_written=0`.

| Fact | Result |
|---|---:|
| `owner_guard` table exists | 1 |
| Owner rows | 0 |
| `owner_guard` rows | 0 |
| Admin/CLOSED | 1 |
| Member/ACTIVE | 4 |
| Member/CLOSED | 11 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |
| Applied migration head | 0028 |

Worker secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The Owner preflight names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or exposed. Therefore the production Owner authentication preflight remains NO-GO.

## Code change and regression tests

The prior preflight accepted `changed_db=true` when `rows_written=0`. That did not prove a read-only SELECT. Commit `87845a210f98e58bef6077ac5d3d51439462c71b` changes `scripts/check-owner-secrets.mjs` to require both `changed_db === false` and `rows_written === 0` for each Owner-state SELECT. `tests/owner-secret-preflight.test.mjs` adds rejection coverage for changed DB metadata and missing metadata. Existing nonzero/missing `rows_written` checks remain.

The direct production SELECTs now match the stricter invariant: `changed_db=false`, `rows_written=0`. The fix and tests are on the QA branch only.

## QA and rollback evidence

- **G0-537 #25 — PASS** (`52188586375`): 495 total, 494 passed, 0 failed, 1 skipped. Disposable local D1 verified direct Owner credential login without bootstrap key, singleton Owner guard, Owner-created Admin, Admin login/role boundary, initial Global Winrate 50.00% in PROBABILITY mode, Admin as policy actor, Owner excluded from Admin Koin operations, and policy audit. Local fixture was removed.
- **Production snapshot restore #844 — PASS** (`52188586420`): read-only production export, 60,767 bytes, SHA-256 `3ec8abdb29e9202533e0e0ad690211c5e495120ea474a0e2b4484f75558f5457`. Snapshot verified as D1 0028 with integrity/foreign-key checks. Restore and 8 pending migrations through `0040` ran only in isolated local D1. Restored migration history, integrity and foreign keys passed; 495/495 tests passed; temporary snapshot files were removed.
- **Rollback compatibility:** test confirms production Worker v89 is unsafe after `0035/0039`; the schema-aware candidate retained before those migrations is the safe rollback build. The release workflow deploys the candidate Worker before applying the auth/assignment migrations. This is a local rehearsal, not a production Worker rollback.
- **Biner CI #4536** (`52188591635`) was still running at the time of this report; final status remains pending.

## Security and policy risks

1. Owner secret bindings are absent and there is no production Owner. The candidate can pass synthetic local Owner QA, but production bootstrap/live Owner acceptance is not available.
2. Candidate source retains a direct Admin login path using `ADMIN_USERNAME/PASSWORD`; if no matching managed Admin exists, `ensureControlUser` can create an Admin account. Prior decisions confirm manual Koin provisioning by Admin and Owner control over Admin lifecycle, but do not explicitly resolve whether this legacy Admin-account bootstrap is permitted. Status: **BELUM DIKETAHUI**. No speculative change was made.
3. PR #170 remains Draft/unmerged with zero formal reviews. Independent security approval is absent.
4. Public baseline remains PARTIAL. The Run 572 Browser Rendering request returned HTTP 429 with a 1,804-second cooldown; prior 21/24 numeric comparisons and three REVIEW items remain unchanged.

## Production change boundary

No public pages, production Worker, production D1, balances, ledger, rounds, settlements, or users were changed. Production operations in this run were SELECT/metadata reads and a read-only snapshot export. Restore and migrations ran only in isolated local D1.

## Next exact task

Next task: `G0-573-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FAILURE-MODE-AUDIT-001`. Inspect the actual provider, symbol mapping, timestamps, freshness/stale threshold, refresh, loading, missing-data, disconnect, rate-limit and fallback behavior from source/tests. Retry the same-viewport public screenshot set after the 06:58 Asia/Jakarta cooldown. Keep production Owner readiness, legacy Admin bootstrap policy and independent review open. Gate 0 remains NO-GO.

## Final CI completion (2026-12-28T06:42:00+07:00 Asia/Jakarta)

Biner CI #4536 completed SUCCESS; production Worker deployment was skipped. This confirms the exact-head code/test gate only, not production release approval.
