# Run 265 - Public baseline and Worker source provenance

**Task ID:** `G0-RUN265-PUBLIC-BASELINE-AND-WORKER-SOURCE-PROVENANCE-CLOSEOUT`  
**Timestamp:** 2026-12-17 08:37:20.689 WIB (latest D1 read); route smoke 08:35:08-08:35:15 WIB; screenshot 08:36:14 WIB.  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**ZIP CRC:** PASS. **Manifest:** 64/64 payload files verified against SHA-256.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11` (pre-run head `2f4ff2adf826fffc48b87f9907077bad03935eda`).  
**Mode:** read-only production inspection + audit-branch evidence writes only.

## 1. Worker v89 to Git source provenance

Cloudflare version metadata for Worker `biner` reports:

- Version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Version created `2026-12-15T04:30:15.055542Z`.
- Script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Metadata source is `wrangler`; no Git commit SHA is recorded in the version metadata.

The deployed Worker content endpoint returned `index.js` and `index.js.map`. The source map contains nine `sourcesContent` entries. Each source content was converted to a Git blob SHA-1 and compared with the Git tree at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (2026-12-15T04:28:49Z). **All 9/9 source blobs match exactly.** This identifies the source snapshot used by Worker v89 despite the missing commit annotation.

| Deployed source-map module | Git blob SHA-1 | Match at commit 2b416 |
|---|---|---|
| `src/public-shell.js` | `6434c250fd31318fcda08d19b8545d2073522eec` | PASS |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | PASS |
| `src/legal-pages.js` | `83f212262ac46d6ccbe3fa48a3a26c7503663d6c` | PASS |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | PASS |
| `src/static-assets-core.js` | `31d00596ac6efe372c19497bba5f297c1137196f` | PASS |
| `src/static-assets-extra.js` | `fd11281d511e001c9126ba3f2481175a97f1cb86` | PASS |
| `src/static-assets-brand.js` | `1ae4a61cbf8c526575f171e942a1ca11b60cb463` | PASS |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | PASS |
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | PASS |

Current main is `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` (2026-12-15T05:53:51Z), 20 commits ahead of `2b416`. Seven source modules remain byte-identical, while two source files have changed since the deployed snapshot:

- `src/ui.js`: deployed `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`; current main `f11188470a6e39df566a3844792b4538eee3dbe4`.
- `src/koin-engine.js`: deployed `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`; current main `a7f05d48dc95c113fa9651cf179af580cceb95d2`.

The main-to-v89 delta also contains migrations 0029 and 0030 and related documentation/workflow changes. Production D1 remains at migration 0028. **Provenance is now evidenced; current-main/production parity remains NO-GO.** Worker v89 is the source snapshot at commit 2b416, not the current main tree.

## 2. Fresh public route and static-asset smoke

A fresh Cloudflare Browser Rendering Playwright script performed GET-only `page.goto` navigation, one browser page, `waitUntil: commit`, no cookies and no authentication.

- 42 URLs checked: 20 public page/API routes and 22 static assets.
- Result: **40 HTTP 200, one expected HTTP 404, one expected HTTP 410**.
- Expected 404: `/sitemap.xml`.
- Expected 410: deliberately invalid retired MOU UUID `/mou/00000000-0000-0000-0000-000000000000`.
- Static assets: **22/22 HTTP 200**.
- No unexpected 4xx/5xx. The favicon alias resolved to its final WebP URL with HTTP 200; source code separately confirms the 301 redirect behavior.
- Browser user agent: HeadlessChrome 159.0.0.0.

Full path, final URL and content-type rows are stored in `evidence/public/run265-public-route-asset-smoke-20261217-0835wib.json`.

## 3. Fresh public homepage screenshot

- Route: `https://biner.my.id/`; origin HTTP 200; title `Biner | BINER`.
- Capture: 390x844 CSS px, DPR 1, JPEG quality 60, viewport-only.
- Captured: `2026-12-17T01:36:14.566Z` / `2026-12-17T08:36:14.566+07:00`.
- Raw JPEG bytes: 42,304.
- Raw JPEG SHA-256: `dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc`.
- Screenshot artifact: `evidence/public/run265-home-v89-390x844-20261217.jpeg.base64`.
- Metadata: `evidence/public/run265-home-v89-390x844-20261217.json`.

A numeric same-viewport pixel-diff/SSIM against the prior screenshot was not run in this execution. Admin/Owner visual comparison remains outstanding. The screenshot and route smoke close the fresh capture/status portion, not the entire public visual baseline.

## 4. Production D1 read-only snapshot

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB`.
- 24 application tables plus Cloudflare internal `_cf_KV` (25 tables in `sqlite_master`).
- Latest applied migration: `0028_winrate_multiplier_contract.sql`; migrations 0029 and 0030 are not applied.
- Active Owner users: 0; active Admin users: 1; active Member users: 3; `owner_guard`: 0.
- Legacy `wallets`: 18 rows.
- Koin accounts, Koin ledger, Koin rounds, policy versions, policy batches, policy audit and Koin admin operations: 0 rows.
- All SQL was read-only. `rows_written=0`; `changed_db=false`.

## 5. Candidate CI and review status

PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions run #1484 / `49933039320` is SUCCESS. Validation job passed; full migration history was applied only to isolated local D1; `npm run check` passed; `npm test` reported 384 total, 381 passed, 0 failed, 3 TODO. Production deploy job was SKIPPED. PR #102 remains OPEN/unmerged with zero submitted reviews and zero review comments. This CI result does not replace the independent security review requirement.

## 6. Change boundary

No public/auth source, current main, production Worker/version/traffic, production D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets were changed. No production migration, DML, deployment, provisioning or settlement occurred. Only evidence/documentation was written to `audit/gate0-v11`.

**Run result:** Worker v89 source provenance and fresh 42-URL/22-asset public smoke are now evidenced. Public visual comparison, current-main/production parity, Owner readiness, production D1 migration alignment, payout range and outcome-mode contract remain open. **Gate 0 remains NO-GO.**

**Next exact task:** `G0-RUN266-MAIN-TO-WORKER-DELTA-AND-OWNER-BOOTSTRAP-READINESS` - inspect the two changed deployed source modules against current main, trace whether the delta touches frozen public/auth/shared components, and continue the Owner bootstrap/secret custody review without production mutation.
