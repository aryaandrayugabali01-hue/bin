# Run 252 — Public route/asset refresh and restore acceptance

**Timestamp:** 2026-12-17T02:27:38.991+07:00 (Asia/Jakarta) / 2026-12-16T19:27:38.991Z  
**Task ID:** `G0-RUN252-PUBLIC-ROUTE-ASSET-REFRESH-AND-RESTORE-ACCEPTANCE`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** `unzip -t` PASS; manifest 64/64 byte-length and SHA-256 PASS.

## 1. Identity and release boundary

- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `1315872b8c7b9bd8aad026b5c86c8a9f246aeb62`.
- Worker: `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings expose secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap names are absent; no secret values were read.

## 2. Fresh public route and asset smoke

Cloudflare Browser Rendering Playwright, one browser page, GET-only `page.goto`, `waitUntil=commit`, no authentication and no cookies. Captured at 2026-12-16T19:27:38.991Z.

- **42 URLs checked:** 20 public page/API routes plus 22 static assets.
- **40 HTTP 200**, **1 HTTP 404**, **1 HTTP 410**.
- All **22/22 static assets** returned HTTP 200 with expected image/SVG media types.
- Public routes: 18×200; `/sitemap.xml` 404; deliberately invalid retired MOU UUID 410.
- `/favicon.svg` completed at HTTP 200 with final URL `/brand/biner-favicon.webp`; the navigation probe recorded the final response, not the intermediate 301.
- No unexpected 4xx/5xx response was observed in this 42-URL manifest.

The complete route, final URL and content-type matrix is stored in `evidence/public/run252-public-route-asset-smoke-20261217.json`.

## 3. Screenshot and visual baseline

- A new same-viewport screenshot was attempted through Browser Rendering but the screenshot endpoint returned HTTP 429, Cloudflare error 2001, Retry-After 16,292 seconds. No new image, byte length or screenshot SHA is claimed.
- Latest persisted root capture remains Run 249: 390×844 CSS viewport, raw JPEG SHA-256 `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`.
- Run 238 remains the latest numeric full-page comparison against the 11 December reference. Current Admin/Owner screenshot comparison and fresh pixel-diff are still open.
- Browser engine build for the Run 252 route smoke is BELUM DIKETAHUI.
- Web search returned no indexed domain result, web.open could not access the URL, and container DNS could not resolve the domain. These are probe-path limitations, not evidence of public downtime; the successful Browser Rendering route smoke above is the origin-status evidence.

**Public route/asset refresh: PASS. Overall public visual baseline: PARTIAL.**

## 4. Production D1 read-only snapshot

Fresh D1 Studio reads show 24 tables and 28 applied migrations through `0028_winrate_multiplier_contract.sql`.

- Owner users 0; `owner_guard` 0.
- Legacy wallets 18; legacy ledger 0.
- Koin accounts 0; Koin rounds 0; policy versions 0; batches 0; admin operations 0; policy audit 0; notifications 0.
- `koin_policy_control` singleton has `is_paused=0`, but there is no active GLOBAL policy version.
- 19 Koin triggers were inspected. Active triggers force PROBABILITY-only, reject BATCH_QUOTA, allow 85–95% profit / 1.85x–1.95x total payout, and enforce 100–100,000 Koin stake bounds. These remain inconsistent with the active ZIP's BATCH_QUOTA and 0.89–0.95 / 1.89x–1.95x contract; the ZIP does not define the production stake bounds.
- Every query was SELECT-only; each reported `rowsWritten=0`. Run metadata: `rows_written=0`, `changed_db=false`.

## 5. Restore acceptance

The existing `.github/workflows/biner-gate0-production-restore.yml` is confirmed `workflow_dispatch` only. It performs a read-only remote export into ephemeral runner storage, restores that snapshot into isolated local D1, applies current-main local migrations, verifies the clone, runs source packing/check/tests, then removes the SQL files.

The connected GitHub tools available in this execution expose workflow reads but no workflow-dispatch action. The workflow was not dispatched; no production export, local restore or rollback drill occurred. Restore acceptance remains **NOT VERIFIED**.

## 6. CI and branch evidence

- PR #60 remains draft/open and mergeable. Head `1315872b8c7b9bd8aad026b5c86c8a9f246aeb62`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- All 412 PR #60 changed files are under `docs/`; no source, migration, workflow, public/auth or runtime file is in that PR diff.
- Exact-head Actions #1450 / run `49874726671`: validation SUCCESS; `npm run check` PASS; `npm test` 347/347 PASS, 0 failed/skipped/TODO; full migration history applied to isolated local D1 PASS; production deploy SKIPPED.
- PR #102 remains OPEN/unmerged at `ee168075587340bc12177e4d2d1bf82cc1a986b1`; submitted reviews 0; reviewers requested 0. This does not satisfy independent Owner/security review.

## 7. Decision and change declaration

- Package verification: PASS.
- Identity and active Worker/D1 binding: PASS.
- Fresh public route/asset smoke: PASS.
- Public screenshot/visual comparison: PARTIAL.
- Production D1/ledger/outcome conformance: NO-GO.
- Owner readiness and independent security review: NO-GO.
- Production snapshot restore and Worker rollback acceptance: NO-GO.

**GATE 0 remains NO-GO.**

Public/auth pages: unchanged. Production Worker/version/traffic: unchanged. Production D1 schema/data: unchanged. Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged. No migration, provisioning, export, restore, deployment or production mutation occurred.

**Next exact task:** `G0-RUN253-OWNER-BOOTSTRAP-CANDIDATE-SECURITY-REVIEW-AND-RESTORE-ACCESS`. Continue static security review and exact-head QA on PR #102 while keeping the restore workflow dispatch blocker explicit; do not treat AI/source review as an independent human approval.


## 8. Supplemental recovery-reference check (2026-12-17T02:31:00.084+07:00)

- Fresh D1 Time Travel bookmark GET: `0000037f-00000000-00005143-64a5a8ee6173256d56c4905bce00c8c5`.
- Fresh Worker deployment-history GET: 90 deployments. Active v89 deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` uses version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; immediately previous v88 deployment `5e62d3db-d3eb-477b-9684-8654e03190ad` uses version `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- Bookmark and previous Worker version are recovery references only. No D1 restore or Worker rollback was executed; recovery acceptance remains NOT VERIFIED.
- No production D1 write, Worker deployment, traffic change or rollback action occurred.


## 9. Exact-head audit CI closeout (2026-12-17T02:32:47.238+07:00)

- Actions #1452 / run `49885384001` passed on commit `c530f98dc6b915c9ceaa5e96c2a51f13013e37a8`.
- Source packing PASS; full migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` 347/347, 0 fail, 0 skipped, 0 TODO.
- Production Worker deployment job SKIPPED. This does not constitute production restore or release acceptance.


### Run 252 PR #60 changed-file count correction (2026-12-17T02:33:44.345+07:00)

- A fresh `pulls/60/files` listing after the two Run 252 evidence artifacts were added reports **414 changed files**, with **0 non-docs paths**. The earlier 412 count was captured before those two new evidence files were part of the PR diff. This correction supersedes the earlier Run 252 count; all PR changes remain documentation-only.
