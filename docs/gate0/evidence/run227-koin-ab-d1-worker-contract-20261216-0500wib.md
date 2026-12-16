# Run 227 — Koin A/B local-D1 coverage, deployed baseline, and active-contract reconciliation

**Captured:** 2026-12-16T05:00:44+07:00 (Asia/Jakarta)  
**Mode:** read-only production inspection; candidate-branch test-only changes; isolated local-D1 fixture code only.

## Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP integrity: PASS.
- Embedded manifest: 64 entries declared and 64/64 payload files verified by byte count and SHA-256.
- Authority re-read: root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`. README remains highest authority. No archive document was used as an active instruction.

## GitHub baseline

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch at run start: `audit/gate0-v11`, commit `93b53da` (full SHA captured in GitHub branch lookup).
- PR #102 branch: `security/owner-guard-final-mainline-20261215`.
- PR #102 latest head after this run's candidate test commits: `14c772aa33959a35041bf8ea3dbd751465d10284`.
- Compare to main: 52 commits ahead, 0 behind. PR remains OPEN and UNMERGED; no submitted reviews or review threads. GitHub reported mergeable=false at the final capture.

## Concrete candidate-branch QA work

1. Commit `ac4f791e6e7abd3b401ceacbf7f20d28b89dec87` — `test(koin): verify Member A/B isolation against local D1`.
   - File: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`.
   - Added isolated QA-only D1 rows for two Member accounts, account balances, provision ledger events, and one future RUNNING round per account.
   - Added real Wrangler Worker + local D1 assertions for authenticated account/balance and embedded round statistics, round lists, round details, and ledger reads.
   - Foreign `user_id` query parameters are deliberately supplied; ownership must remain the authenticated session. Foreign round IDs must return 404.
   - Added test block begins at line 357; fixture seed begins at line 267; foreign-round checks begin at line 407.
   - Fixtures are local QA only. The legacy symbol and 1.85x–1.95x snapshot values are used only because the current migration triggers require them; they are not acceptance of the active ZIP's market or payout contract.

2. Commit `14c772aa33959a35041bf8ea3dbd751465d10284` — `test(koin): stop asserting required BATCH_QUOTA is absent`.
   - File: `tests/koin-engine.test.mjs`.
   - Removed the negative assertion that treated `BATCH_QUOTA` absence as an expected contract.
   - Retained the explicit TODO for BATCH_QUOTA implementation, isolated batches, randomized order, and remainder audit.
   - Retained TODOs for 0.89–0.95 win-profit factor and stake-bound reconciliation.
   - This corrects a stale test expectation only; runtime, migrations, and production data are unchanged.

3. Syntax validation:
   - Both updated test modules were parsed from the exact committed blobs using an async-module syntax check after removing static import declarations and replacing `import.meta.url` for parsing.
   - Result: PASS for both modules.
   - This is syntax validation only, not execution of the Wrangler/D1 integration test.

## CI evidence

- Parent candidate head `d2ec591909e0484821224f68d9b000669ea9213d` had GitHub Actions run #1326 / run ID `49655092400`, validation job `152938148998`: SUCCESS.
- The job log confirms `npm run check && npm test`; result: 368 tests, 365 pass, 0 fail, 3 TODO. Local full migration validation passed. Production deployment job was SKIPPED.
- The new exact head `14c772aa33959a35041bf8ea3dbd751465d10284` has no workflow runs for `pull_request` or `push` at capture time, and the combined commit status is empty.
- Therefore the new local-D1 A/B test has **not** been executed by CI at this capture. Do not carry the parent-head PASS forward as exact-head acceptance.

## Production Worker and binding

- Worker: `biner`; latest active deployment routes 100% traffic to version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (version 89).
- Version created: `2026-12-15T04:30:15.055542Z`; deployment created: `2026-12-15T04:30:16.168586Z`.
- Version annotation only identifies `workers/triggered_by=version_upload`; no source commit SHA/build revision is present. Exact source-to-deployment mapping remains BELUM DIKETAHUI.
- Compatibility date: `2026-11-16`; flag: `nodejs_compat`; D1 binding `DB` maps to existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret metadata was inspected by name only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the deployed Worker secret-name list; no secret values were read.

## Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, 438272-byte file.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- Current counts: `owner_guard=0`; `users.role='owner'=0`; `users.role='admin'=1`; `users.role='user'=3`; `koin_accounts=0`; `koin_ledger=0`; `koin_policy_versions=0`; `koin_policy_batches=0`; `koin_rounds=0`; legacy `wallets=18`.
- Active triggers:
  - `koin_policy_config_only_winrate` rejects Global policy modes other than PROBABILITY and rejects batch size.
  - `koin_round_probability_only` rejects non-PROBABILITY rounds and any batch ID/position.
  - Settlement trigger requires win-profit 85–95% and total multiplier 1.85x–1.95x.
  - Stake trigger enforces 100.00–100,000.00 Koin, a hard range not established by the active ZIP.
- Current Time Travel bookmark: `0000037a-00000000-00005142-7dfac9e1208e58b9178167f6ed4e1552`.
- The bookmark advanced from the previous observed bookmark while every SQL query reported `rowsWritten=0`. Cloudflare's current Time Travel documentation says bookmarks can advance due to internal maintenance without application SQL writes; bookmark movement is not evidence of user-data mutation.
- No export, restore, DDL, DML, migration, provisioning, or production write was performed. Query metadata: `rows_written=0`; `changed_db=false`.

## Active ZIP contract mismatch — critical

- README lines 119, 133 and 172 require a server-selected win factor from 0.89–0.95 and both PROBABILITY and BATCH_QUOTA modes with isolated batches.
- `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–53 defines BATCH_QUOTA and batch-scope separation.
- Candidate `src/koin-engine.js` line 137 still hardcodes PROBABILITY; its policy validation rejects distribution-mode/batch fields.
- Production triggers also reject BATCH_QUOTA. Production settlement still accepts 85–95% profit (1.85x–1.95x total), while the active ZIP requires 89–95% profit (1.89x–1.95x total).
- These are confirmed source/schema incompatibilities. They are not repaired in this run because functional engine/schema changes remain behind Gate 0.

## Auth and account isolation findings

- Candidate `src/index.js` line 82 scopes session lookup and requires an Owner to match the singleton `owner_guard` identity.
- Lines 588–598 enforce same-origin / Fetch Metadata checks for unsafe methods.
- Lines 757 onward select Member, Admin, or Owner cookie contexts; the bootstrap route can use an authenticated Member session.
- Owner bootstrap checks a 256-bit hexadecimal key, uses dual IP/user rate limiting, and batches guard claim, role transition, Owner session creation, audit insert, and Member-session revocation. The local integration test injects an audit failure and checks rollback.
- Candidate `src/koin-engine.js` Member account, round, detail, and ledger queries bind the authenticated `user.id`.
- Outer route dispatch requires the Admin cookie/role for `/api/admin/*` and the Owner cookie/role for `/api/owner/*`; the Koin handler itself also allows `owner` for Admin Koin routes. Whether Owner should access Admin Winrate screens is not specified by the active ZIP: BELUM DIKETAHUI. Current outer dispatch is fail-closed.
- New real local-D1 A/B coverage is committed but remains unexecuted until exact-head CI or an equivalent isolated QA run occurs.

## Public baseline and change boundary

- No new public-route screenshot or same-run pixel diff was produced. The existing 390×844 captures from Run 226 remain the latest; public baseline remains PARTIAL.
- No public/auth source, application runtime source, migration, Worker deployment, production D1 row, balance, ledger, round, settlement, user, session, or secret was changed in this run.
- Only candidate test files were committed to PR #102; audit documentation is stored separately on `audit/gate0-v11`.

## Next exact work

1. Obtain exact-head CI for `14c772aa33959a35041bf8ea3dbd751465d10284`; verify the Wrangler local-D1 A/B integration test actually executes and passes.
2. Continue Gate 0 API/auth isolation review, including the Owner/Admin Winrate route contract.
3. Finish public-route status capture and same-viewport visual comparison; resolve Worker source-to-deployment provenance.
4. Keep Gate 0 NO-GO while any critical source/schema/deployment or recovery item remains unverified or incompatible.


## Run 227 follow-up — exact-head CI and deployed Worker code inspection

### Exact-head CI completed

- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284` completed Actions run #1328 / run ID `49659306249`.
- Validation job `152953411335`: SUCCESS. The job ran `npm run check && npm test`; 368 tests, 365 pass, 0 fail, 3 TODO. Full isolated local D1 migration step succeeded.
- The real Wrangler/local-D1 integration subtest `Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics` passed. This subtest includes the new A/B Koin account/statistics/round/detail/ledger assertions added in commit `ac4f791e6e7abd3b401ceacbf7f20d28b89dec87`.
- Deployment job `152955740184` was SKIPPED. No production deployment occurred.
- Exact-head CI is now PASS for code/test validation, but the 3 TODO acceptance items remain: BATCH_QUOTA, payout 0.89–0.95 / total 1.89x–1.95x, and stake-bound reconciliation.

### Active production Worker bundle inspection

- Read-only Cloudflare GET of `/workers/scripts/biner/content/v2` returned 2,570,868 bytes; SHA-256 of the raw response body: `78c561301bd1f4f66797f963b6b78ac2a4554cf6a9679d13c1e5e705df88bc0e`.
- Deployed bundle markers: `owner_guard` present; `/api/owner/bootstrap` present; `OWNER_LOGIN_SEPARATE` present; `Sec-Fetch-Site` absent; `BATCH_QUOTA` absent; `0.89` absent.
- Deployed `currentUser` query joins `sessions` to `users` and checks active status, but does **not** check that an Owner matches `owner_guard` or that only one Owner exists.
- Deployed bootstrap returns `OWNER_LOGIN_SEPARATE` when both Owner username/password bindings are set. Otherwise it inserts `owner_guard`, reads the guard, updates the user role, and inserts the audit as separate statements rather than one D1 batch. It does not issue a `biner_owner_session` cookie in the bootstrap response.
- This corrects an older shorthand: production contains an `owner_guard` insert/check, but the guard is not enforced during session resolution and bootstrap is not atomic. The candidate PR #102 adds guard-bound `currentUser`, same-origin/Fetch Metadata checks and atomic bootstrap/session/audit handling; those candidate changes are not deployed.
- Production bundle markers match current main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` behavior, but Worker metadata still contains no exact Git commit/build SHA. Source-to-deployment commit remains BELUM DIKETAHUI.

### Public web probe limitation

- A current web search for `site:biner.my.id` returned no indexed results, and direct web-open attempts for Home, Privacy, Terms, Admin login and Owner login were inaccessible through the web reader.
- This is a web-reader limitation, not an origin HTTP status. Run 226 Cloudflare Browser Rendering captures/status probes remain the latest origin evidence; public baseline remains PARTIAL.
