# Run 226 — Owner/API security review, production D1 contract and public smoke

**Timestamp:** 2026-12-16T04:30:00+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Verified:** exact SHA-256 match; ZIP CRC/integrity PASS; manifest 64/64.  
**Mode:** production inspection read-only + PR branch/local-D1 QA only.

## Repository and PR identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch pre-run HEAD: `93efd8f3b04314e02ddb65594fb08df11d99fe46`.
- PR #102: OPEN, UNMERGED; base main above; current head after this run's candidate changes: `13e51d06f302368af72b876e4f7003a24568c83a`; 47 commits.
- PR #102 has 0 submitted reviews and no requested reviewers. Existing Codex review comment records a failed review due usage limit; no independent human security review is evidenced.
- Earlier exact-head CI #1321 on `89960878e6005be5d49d873b7c9e4786f0fbe74a` passed 365/365 with deployment skipped. That is not the current head.
- Test-only commit `cdad891c723dccb6298c437d23e15c4b93c3561f` triggered run #1322, cancelled during dependency installation before migration/test execution. Source fix commit `13e51d06...` triggered run #1323; at the time of this report, dependency installation passed and isolated local D1 migration validation was in progress. No result is claimed yet.

## Active production Worker and secrets

Cloudflare API read-only metadata:

- Worker: `biner`.
- Active version number: 89.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Traffic: 100% to version 89.
- Deployment timestamp: `2026-12-15T04:30:16.168586Z`.
- Production D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Active Worker secret *names* only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is listed. Secret values were not read.

The deployed v89 bundle was inspected read-only. It contains the legacy `currentUser` query without singleton `owner_guard` enforcement, legacy bootstrap writes as separate statements, no `Sec-Fetch-Site` check, and no `BATCH_QUOTA` token. The active source does not contain the PR #102 Owner-guard candidate markers. Exact deployed source commit remains **BELUM DIKETAHUI**.

## Owner, CSRF and API source review on PR #102 candidate

Source references at PR head `13e51d06...`:

- `src/index.js`: `currentUser` and role guard around lines 82–110; Owner guard/adoption helpers around 360–399; control login and atomic dual IP/username rate limiter around 423–560; unsafe-method Origin/Fetch-Metadata check around 586–603; Member-vs-Owner cookie selection around 757–764; Owner bootstrap around 820–915; Owner/Admin route guard and Owner mutations around 918–980.
- `src/koin-engine.js`: Member round creation and reads bind authenticated `user.id` (around 220–327); `handleKoinRequest` allows Admin/Owner for `/api/admin/koin/*` and only role `user` for `/api/koin/*` (around 517–540).
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: existing isolated Wrangler+D1 tests cover bootstrap rollback, singleton conflict, Owner recovery, dual rate limiting, cross-origin and same-site sibling-origin mutation rejection, and A/B profile/notification ownership.
- `tests/koin-engine.test.mjs`: round detail is scoped by both round ID and authenticated Member ID; source tests verify round/account/ledger reads use `user.id`.

### Candidate security findings

1. **Production Owner bootstrap is not ready.** Production has no Owner secret bindings, no Owner user, and no `owner_guard` row. PR #102 supplies the candidate flow but is not deployed.
2. **Owner/Admin Koin route contract is ambiguous.** `handleKoinRequest` explicitly accepts role `owner` on `/api/admin/koin/*`, but the outer router selects `biner_admin_session` for every `/api/admin/*` path. An Owner-only cookie therefore cannot reach those Koin Admin endpoints. This is fail-closed, not a privilege escalation; whether Owner is intended to administer Winrate remains **BELUM DIKETAHUI** in the active product contract.
3. **A/B test coverage is incomplete.** Source queries bind Koin account, rounds, detail, and ledger to authenticated `user.id`; explicit A/B integration assertions cover profile/notifications and round detail, but not yet the full account/ledger/statistics endpoint set.
4. **Owner mutation audit atomicity gap was found in the PR candidate.** Admin create, Admin disable, and system pause/resume previously committed the state mutation before a separate `audit()` call. An audit insert failure could leave a changed Owner-controlled state without its corresponding audit row.

### Fix and synthetic regression coverage added on the PR branch

- Test commit: `cdad891c723dccb6298c437d23e15c4b93c3561f`; updated test blob `ffc9a1ad097c8512960be956fae8117f056f75ff`.
- Source fix commit: `13e51d06f302368af72b876e4f7003a24568c83a`; updated `src/index.js` blob `4c7e6cb8312eb5653d0bb4773bd0c8e554f57f3a`.
- Three isolated local-D1 trigger scenarios were added: abort `ADMIN_CREATED` audit insert and assert no Admin row remains; abort `ADMIN_DISABLED` audit insert and assert Admin remains ACTIVE; abort `SYSTEM_PAUSED` audit insert and assert pause remains false.
- Owner Admin create, disable, and system pause/resume now place the state mutation and `auditStatement(..., requirePreviousChange=true)` in one D1 batch. This is a PR/QA-only source change. Run #1323 is still in progress at report time; the new regression tests are **PENDING CI** until that run completes.

## Production D1 read-only snapshot

Database metadata: `biner-db`, UUID above, storage version `production`, 24 application tables, file size 438,272 bytes, region APAC. The D1 Studio schema/trigger and row-count queries were SELECT-only.

Current table set (24): `audit_logs`, `auth_attempts`, `auth_identities`, `d1_migrations`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_audit`, `koin_policy_batches`, `koin_policy_control`, `koin_policy_versions`, `koin_rounds`, `ledger`, `owner_guard`, `sessions`, `system_control`, `user_notifications`, `users`, `wallets`, `withdrawal_requests`.

- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`. Latest history rows are 0028, 0027, 0026, 0025, 0024, 0023, 0022, 0021.
- Owner users 0; `owner_guard` 0.
- Koin accounts 0; Koin ledger 0; policy versions 0; policy batches 0; rounds 0.
- Legacy wallets 18.
- Query metadata: `rowsRead=51` for the count query, `rowsWritten=0`; aggregate `rows_written=0`, `changed_db=false`.

Live trigger definitions directly confirm:

- `koin_policy_config_only_winrate` permits only `PROBABILITY` for Global and rejects non-null batch size for Per User.
- `koin_round_probability_only` rejects any mode other than `PROBABILITY` and any batch ID/position.
- `koin_round_validate_settlement` requires win profit 85–95% and total multiplier 1.85x–1.95x. The authoritative ZIP requires profit factor 0.89–0.95 (total 1.89x–1.95x).
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100–100,000 Koin); the active ZIP specifies presets 250/500/1000/2500 but no such min/max, so the enforced bounds remain unapproved.
- Production `koin_rounds` trigger snapshot still encodes the 1.85x–1.95x payout rule. No migration was applied.

## Public smoke attempt

Cloudflare Browser Rendering content checks returned origin HTTP 200 for `/` and `/owner/login`. Subsequent requests for `/privacy`, `/terms`, login/register, `/admin/login`, assets and sitemap were rate-limited by the Browser Rendering service (HTTP 429, Retry-After 10s). These 429s are tool-level rate limits, not origin status. No origin failure is claimed. The screenshot endpoint was also rate-limited on the retry; no new screenshot/hash is claimed in this run.

The latest full baseline remains Run 222: 40 route checks (38×200, sitemap 404, invalid MOU UUID 410), 22 assets HTTP 200, six same-dimension numeric screenshot comparisons at 360/390/430/1440 and Privacy/Terms 390. Public baseline remains PARTIAL because positive MOU bearer-signing and Admin/Owner visual diffs are not proven.

## Change boundary

- Public pages/source: unchanged by this run.
- Production Worker: unchanged.
- Production D1/schema/data: unchanged; SELECT-only.
- Production balances, ledger, rounds, settlements, users, sessions, secrets: unchanged.
- PR #102 candidate branch: two commits added (regression tests and atomic Owner audit mutation fix).
- Audit branch: evidence/documentation only; not deployed or merged.

**Gate 0 remains NO-GO.** Critical gaps: PR #102 CI and independent review pending; Owner secrets/bootstrap not provisioned; Owner/Admin Koin route contract unresolved; full A/B Koin account/ledger/statistics tests incomplete; production BATCH_QUOTA and payout contract conflict with ZIP; public baseline and positive MOU flow incomplete; exact source-to-deployment commit and restore verification remain unknown.


## Run 226 follow-up — screenshot and CI findings (2026-12-16T04:33:34+07:00)

### Fresh baseline screenshots

- Home `/`: `docs/gate0/evidence/public/run226-home-390x844.jpg.base64`; JPEG quality 60, full page, viewport 390×844, DPR 1, mobile/touch; decoded bytes 6,356; SHA-256 `a428573aee67d115fd683da6910158fa32c9a1909cc4e318f09a9cb595823456`.
- Privacy `/privacy`: `docs/gate0/evidence/public/run226-privacy-390x844.jpg.base64`; same viewport/settings; decoded bytes 250,221; SHA-256 `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70`.
- Terms `/terms`: screenshot request returned HTTP 422 from Browser Rendering with `Page.captureScreenshot: Cannot take screenshot with 0 width`; the follow-on content request was renderer-rate-limited (HTTP 429). This is not an origin status. The prior Run 222 Terms 390 baseline remains the latest successful Terms capture.
- No visual diff is claimed for the new two captures; they are stored as base64 text and can be decoded with `base64 -d`.

### Exact-head CI #1323 result and correction

- Run #1323 on PR head `13e51d06...`: local full D1 migration history PASS and `npm run check` PASS; `npm test` ran 365 tests with 363 pass / 2 fail.
- Failure 1: static test `tests/owner-admin-management.test.mjs` still expected the old standalone `audit()` calls. Updated it to assert the new `auditStatement(..., true)` atomic batch contract.
- Failure 2: the new Admin-disable rollback test hit the existing `LAST_ACTIVE_ADMIN` protection (HTTP 409) before reaching the synthetic audit trigger. Added a second QA Admin so the deletion test exercises the audit-failure rollback path.
- Follow-up commits on the same PR branch: `34cd0e93ce859bac3f783f801a72127a83f003b2` (integration fixture) and `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f` (static contract test). PR #102 is now 49 commits.
- Exact-head Actions run #1324 is IN_PROGRESS at capture time. No pass is claimed until it completes.


## Run 226 final verification — CI PASS and rendered public screenshots (2026-12-16T04:37:03+07:00)

### Exact-head CI #1324

- PR #102 exact head: `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f`.
- Actions run `49652831582` / #1324: SUCCESS.
- Full 30-migration D1 history on isolated local DB: PASS.
- `npm run check`: PASS.
- `npm test`: 365/365 PASS, 0 failed, 0 skipped.
- New Owner audit atomicity static assertion and Wrangler+D1 integration test both PASS.
- Production deployment job: SKIPPED.
- PR #102 remains OPEN/UNMERGED, 49 commits, 0 review submissions, no independent human security review.

### Fully rendered 390×844 public/auth screenshots

All files are stored as base64 text under `docs/gate0/evidence/public/`; decode using `base64 -d file.jpg.base64 > file.jpg`. All use DPR 1, mobile/touch, full-page JPEG quality 60.

- Home: `run226-home-rendered-390x844.jpg.base64`, wait for `.nx-public-landing` + networkidle2, 88,763 bytes, SHA-256 `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650`.
- Privacy: `run226-privacy-390x844.jpg.base64`, 250,221 bytes, SHA-256 `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70`.
- Terms: `run226-terms-rendered-390x844.jpg.base64`, wait for visible h1 + networkidle2, 268,819 bytes, SHA-256 `6c66db46d896c3d2d2cce75c4a2a9e5e5f4859a262dff47f9594ffb8161de295`.
- Admin login: `run226-admin-login-rendered-390x844.jpg.base64`, wait for visible `.auth-control` + networkidle2, 21,252 bytes, SHA-256 `f9c37f5f8e111eeaf2a61873df6c46b6025f80a5f65c405058f863fbe982cc4f`.
- Owner login: `run226-owner-login-rendered-390x844.jpg.base64`, wait for visible `.auth-control` + networkidle2, 20,796 bytes, SHA-256 `f914f016da12fad8f69e702cdd6983ca9a43dc404bf5705e1f5a9f7e910e82aa`.

The earlier fast-capture Home/Admin/Owner images are superseded: they were captured before client rendering completed. No pixel-diff comparison has yet been run for the new captures. Run 222 remains the numeric visual-diff baseline at 360/390/430/1440 plus Privacy/Terms 390.

### Production boundary

Worker v89 remains at 100% traffic; production D1 remains at 28 migrations and the previously recorded SELECT-only counts. No production deployment, D1 write, migration, export, restore, user/session/ledger/round mutation, or public page change occurred.


## Authority reconciliation — active ZIP requires BATCH_QUOTA (critical correction)

The active package was re-read at the exact verified SHA. Its highest-priority README explicitly requires both distribution modes at line 172: `PROBABILITY` and `BATCH_QUOTA`, with Global and each Per User batch isolated. `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md` lines 67–69 defines the same modes, randomized batch order and remainder/rounding audit; `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–48 defines BATCH_QUOTA. The earlier code-test assertion that BATCH_QUOTA was retired is therefore **non-authoritative and wrong** for this project.

Current repository test `tests/koin-engine.test.mjs` imports `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` and `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` (lines 19–20) and asserts BATCH_QUOTA is retired (lines 275–281). Those repo documents are outside the active ZIP and cannot override it. Current source `src/koin-engine.js`, migrations and production D1 still implement/restrict PROBABILITY only; production triggers reject BATCH_QUOTA. This remains a critical implementation blocker after Gate 0 GO.

The same test suite asserts 85–95% win profit / 1.85x–1.95x total (test lines 68–80 and 252–264), while the active ZIP requires profit factor 0.89–0.95 / total 1.89x–1.95x. It also asserts min/max stake 100–100,000 Koin (lines 31–43), but the active ZIP only specifies presets 250/500/1000/2500 and does not establish those hard bounds. These tests are stale acceptance evidence and must be reconciled with the active ZIP.

**Correct Gate 0 interpretation:** BATCH_QUOTA is REQUIRED, not retired. CI #1324 passing 365/365 confirms the current test suite, but does not prove product acceptance because the suite contains these stale assertions. Do not claim outcome-engine acceptance. Evidence source lines: active ZIP README.md:172; 00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md:67–69; 00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md:46–48.


## Run 226 — stale Koin test contract removed

- PR #102 new head: `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921` (50 commits; OPEN/UNMERGED).
- Updated `tests/koin-engine.test.mjs` blob `b31aa960b7f13183e39e68931d9a3711ff35e3c2`, commit `e3157712...`.
- Removed imports of non-authoritative `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` and `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md`, and removed the false test claiming BATCH_QUOTA is retired.
- Replaced that false acceptance with three explicit TODOs: BATCH_QUOTA + scope isolation/order/remainder; payout 0.89–0.95 / total 1.89x–1.95x; and reconciliation of unapproved 100–100,000 Koin hard bounds against active ZIP presets.
- Renamed current 1.85x–1.95x and 100–100,000 Koin tests to clearly label them as current legacy implementation state, not active product acceptance.
- Exact-head CI for `e3157712...` has not yet appeared at capture time; npm/check/test result is PENDING. Previous #1324 pass is for prior head `4bdff9...` only.
- No source/runtime code or production resources changed in this contract-test correction.


### Run 226 — Admin login status confirmation

- Browser Rendering content confirmed `GET /admin/login` HTTP 200, title `Admin Login | Biner`, final URL unchanged. The screenshot capture waited for visible `.auth-control` after networkidle2.
- The Owner login screenshot also waited for visible `.auth-control`; earlier content probe returned HTTP 200 for `/owner/login`.


## Run 226 final — exact-head CI #1325 PASS (2026-12-16T04:44:00+07:00)

- PR #102 current head `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921`, 50 commits, OPEN/UNMERGED, 0 review submissions.
- Actions run #1325 (`49654161209`) SUCCESS. `npm run check` PASS; full 30-migration local D1 history PASS; `npm test`: 367 tests, 364 pass, 0 fail, 0 skipped, 3 TODO.
- Three TODOs explicitly preserve active ZIP acceptance not yet implemented: BATCH_QUOTA distribution/isolation/shuffle/remainder; payout factor 0.89–0.95 / total 1.89x–1.95x; and stake-bound reconciliation.
- Deployment job SKIPPED. No production change.
