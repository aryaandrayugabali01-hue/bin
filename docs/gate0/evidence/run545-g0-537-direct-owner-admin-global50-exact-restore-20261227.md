# Gate 0 Run 545 — G0-537 Owner/Admin/Global 50 QA and exact restored-clone acceptance

**Timestamp:** 2026-12-27T08:30:34+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive check:** 65 entries; `unzip -t` passed; exact pinned SHA matched.

## 1. Source and runtime identity

- Repository: `aryaandrayugabali01-hue/bin`; production branch `main`; HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; exact candidate HEAD `55754515f74b20e40f7a10711cead51986a0aeb4`; PR #170 remains Draft/open/unmerged.
- Audit branch receiving this record: `audit/gate0-v11`.
- Cloudflare Worker: `biner`, version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 production binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Owner/Admin/Global QA evidence

### Fresh direct credential rehearsal on existing QA D1

G0-537 workflow run #5, GitHub Actions run `51982902703`, job `160723268199`, completed SUCCESS on 2026-12-26T17:36:01Z (2026-12-27 00:36 WIB).

- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: 489 tests, 488 passed, 0 failed, 1 skipped.
- QA target: existing `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, migration head `0041_koin_topup_qris.sql` (38 migrations).
- Direct Owner credential login without bootstrap key: PASS.
- Exactly one active Owner and one `owner_guard` singleton row: PASS.
- Owner-created Admin credential and direct Admin login: PASS.
- Owner/Admin role boundary: PASS.
- Initial Global Winrate: 50.00% / 5000 bp / PROBABILITY / enabled.
- Global policy actor: active Admin, not Owner; one matching immutable `POLICY_ENABLED` audit row: PASS.
- The run used a local Worker with the remote QA D1 binding. Production Worker was not deployed.

The later G0-537 workflow run #9 (`52031938444`) also passed, but its script took the existing-fixture branch and re-verified persisted QA state. It is not represented as a second fresh credential-creation run.

### Exact candidate against a restored production snapshot clone

The exact-head restore workflow `52031938441` completed SUCCESS on candidate HEAD `55754515f74b20e40f7a10711cead51986a0aeb4`. Job `160880253556` passed:

1. Read-only production D1 snapshot export.
2. Exact migration-0028 snapshot verification.
3. Restore into isolated local D1 and apply the candidate migration chain through 0040.
4. Restored-clone integrity, foreign-key, migration and Global-policy verification.
5. Exact candidate source/regression suite.
6. Removal of snapshot SQL and local Wrangler state.

The test `tests/admin-assignment-restored-d1-http.integration.test.mjs` passed on that restored clone. It starts the candidate Worker locally against the restored local D1, configures ephemeral direct Owner credentials, logs in without a bootstrap key, verifies the Owner singleton guard, creates two managed Admins, logs both in, verifies Owner is denied Admin Koin APIs and Admin is denied Owner-management APIs, and verifies Global 50.00% / PROBABILITY / enabled with Admin actor and one audit event. It also retains Admin A/B assignment isolation, foreign `user_id` tampering rejection, freeze/reactivate `auth_epoch` and session-revocation assertions.

- Exact restored-clone regression: 492 passed, 0 failed, 0 skipped.
- Biner CI run `52031940590`: SUCCESS; source pack/check passed; 492 tests, 491 passed, 0 failed, 1 skipped.
- Production Worker deployment job: SKIPPED.

This closes the fresh direct Owner → Admin → Global 50 acceptance in QA and on the exact candidate restored-production clone. It does not make the production Worker or D1 schema ready.

## 3. Fresh production D1 read-only recheck

All queries below were SELECT/PRAGMA only. Each returned `rows_written=0` and `changed_db=false`.

- Applied migration head remains `0028_winrate_multiplier_contract.sql`; migrations 0031, 0032, 0033, 0035, 0039 and 0040 are absent.
- Role/status aggregate: 1 Admin CLOSED and 11 Member/user CLOSED; no Owner.
- `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin accounts, Admin Koin operations, Koin ledger, Koin rounds, policy versions and policy audits: all 0 rows.
- The production stake-validation trigger still permits 10,000,000 cents (100,000.00 Koin), not the approved 50,000.00 cap.
- Legacy `koin_policy_batches` storage and batch-related schema remain in production.

## 4. Remaining Gate 0 blockers

- Production parity: Worker v89 and D1 0028 do not contain the candidate Owner/auth-generation/assignment, 50,000 cap, Global seed or batch-retirement changes.
- Production Owner and `owner_guard` are absent. Current production user rows are all CLOSED; status provenance is BELUM DIKETAHUI.
- Active Worker metadata has no Owner credential/bootstrap secret binding names. No secret values were read.
- PR #170 is still Draft/open/unmerged; current formal review submissions: 0. Independent security approval remains outstanding.
- Public route baseline remains incomplete. Six durable viewport screenshots are stored on the audit branch. Fresh Browser Rendering content checks returned HTTP 200 for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login`. Remaining route aliases/assets and same-viewport comparison are still incomplete; direct web retrieval errors are not treated as origin status.
- Market Reference provider entitlement, approved symbol/timeframe coverage, freshness and error-state acceptance remain BELUM DIKETAHUI.
- Restore/rollback is proven only on isolated QA/local clones, not as a production release acceptance.

**Gate 0 decision: NO-GO.** No production deployment, D1 migration, Owner/Admin provisioning, balance/ledger/round/settlement mutation or public/auth page change is authorized by this run.

## 5. Change statement and next work

- Changed: audit documentation only, on `audit/gate0-v11`.
- Not changed: public pages, auth pages, production Worker, Worker traffic, production D1, balances, ledger, rounds, settlements, users, secrets, bindings or domain.
- Next exact Gate 0 work: close checklist item 2 with a complete public-route HTTP/screenshot baseline and source ownership evidence; then continue unresolved item 7 market provider/entitlement/freshness verification.

## 6. Public screenshot artifacts captured during Run 545

- Browser Rendering captured and stored six JPEG viewport artifacts on `audit/gate0-v11`:
  - `evidence/public-root-mobile-390x844.jpg` — 390×844 — SHA-256 `8887ebefc0f18317a4c227de258c158334b292ca539db875999d58747f739f4b`.
  - `evidence/public-root-desktop-1440x900.jpg` — 1440×900 — SHA-256 `8b4b406ac0fdafb0672a96c849990e3c9a9402ae072aa9a62f088385d32e4723`.
  - `evidence/public-privacy-desktop-1440x900.jpg` — 1440×900 — SHA-256 `19a696fa127ec9fd6d8479a1cb86588aa2bceecfe062d312c52fb819d57810fa`.
  - `evidence/public-terms-desktop-1440x900.jpg` — 1440×900 — SHA-256 `bea27e6ef35376f07a3dee4644afa4428335cc201013e0f335c800c6cfa6d6cb`.
  - `evidence/public-admin-login-desktop-1440x900.jpg` — 1440×900 — SHA-256 `6f15e6cd51ff9729bf229ce9af05b545bbafe302fe99ac5375aeeaf53607b1df`.
  - `evidence/public-owner-login-desktop-1440x900.jpg` — 1440×900 — SHA-256 `42c452745c71c25019e97f6dc0c144072072f075e37b200f9a7bea84a0905c7d`.
- All six files are stored in the existing audit branch; no public/auth source was changed. The mobile root capture visibly preserves the existing public marketing copy and asset-market content; this is baseline evidence, not a request to alter the frozen public page.
- Direct web open for `/`, `/privacy`, `/terms`, `/admin` and `/owner` still returned tool-level Internal Error / inaccessible results. No origin HTTP status or site downtime is inferred.
- Existing Run 539 telemetry remains supplemental route-status evidence. Current synthetic HTTP smoke results, route aliases/assets, and same-viewport visual comparison are still incomplete; PUBLIC_BASELINE remains PARTIAL / NO-GO.

## 8. Current public route and API status matrix

### Run 545 current canonical route and public API status matrix — 2026-12-27T08:44+07:00

Capture method: Cloudflare Browser Rendering `content` endpoint, JavaScript-enabled Chromium, `waitUntil=domcontentloaded`; response `meta.status`, `meta.finalUrl`, title and content type recorded. No authenticated session or private credentials used.

| Route | HTTP | Final URL / title | Evidence |
|---|---:|---|---|
| `/` | 200 | `Biner | BINER` | Fresh content check |
| `/index.html` | 200 | `Biner | BINER` | Fresh content check |
| `/admin` | 200 | `Admin Login | Biner` | Fresh content check |
| `/owner` | 200 | `Owner Login | Biner` | Fresh content check |
| `/admin/login` | 200 | `Admin Login | Biner` | Fresh content check + screenshot |
| `/owner/login` | 200 | `Owner Login | Biner` | Fresh content check + screenshot |
| `/privacy` | 200 | `Kebijakan Privasi | BINER` | Fresh content check + screenshot |
| `/privacy-policy` | 200 | `Kebijakan Privasi | BINER` | Fresh content check |
| `/terms` | 200 | `Syarat dan Ketentuan | BINER` | Fresh content check + screenshot |
| `/terms-of-service` | 200 | `Syarat dan Ketentuan | BINER` | Fresh content check |
| `/favicon.svg` | 301 → 200 | Redirects to `/brand/biner-favicon.webp` | Fresh redirect chain |
| `/brand/biner-favicon.webp` | 200 | `image/webp` | Fresh content check |
| `/manifest.webmanifest` | 200 | `application/manifest+json` | Fresh content check |
| `/robots.txt` | 200 | `text/plain` | Fresh content check |
| `/sitemap.xml` | 404 | No sitemap response | Fresh content check |
| `/mou/00000000-0000-0000-0000-000000000000` | 410 | Retired route | Fresh content check |
| `/api/health` | 200 | `application/json` | Fresh content check |
| `/api/config` | 200 | `application/json` | Fresh content check |
| `/api/market` | 200 | `application/json` | Fresh content check |

Root link extraction discovered `/?auth=login` and `/?auth=register`; their separate query-state recheck was rate-limited (HTTP 429 from Browser Rendering), so those two states remain BELUM DIKETAHUI for this run. Individual non-favicon static asset paths beyond the tested favicon remain BELUM DIKETAHUI. The route matrix is substantially refreshed, but pixel/SSIM comparison and asset-by-asset smoke coverage remain open; PUBLIC_BASELINE is PARTIAL / NO-GO.


### Run 545 Member auth query-state status recheck

- `/?auth=login`: HTTP 200; final URL preserved; document title `Biner | BINER`.
- `/?auth=register`: HTTP 200; final URL preserved; document title `Biner | BINER`.
- The Browser Rendering `content` response is the server HTML wrapper and did not expose a rendered form/DOM state. A screenshot attempt for the login query state was rate-limited (HTTP 429), so the modal's visible state and screenshot evidence remain BELUM DIKETAHUI.
- Both query-state URLs are therefore route-available (HTTP 200), but their client-rendered auth UI acceptance is not closed.


## 9. Higher-quality root screenshot and qualitative comparison

- Higher-quality root desktop capture: `evidence/public-root-desktop-1440x900-q60.jpg` — 1440×900, DPR 1, JPEG quality 60, 2-second post-navigation wait; SHA-256 `d37c31db22e68665f38cbff840c83b0b7b65b2ea19b822b76b30f49654cbde16`.
- Qualitative side-by-side comparison with the prior Run 465 root screenshot at the same 1440×900 viewport: header/logo, hero text/artwork, award strip, feature row and market ticker layout are unchanged. Quote values and percentage changes differ, consistent with the live market snapshot; no structural visual regression was observed.
- Pixel/SSIM numeric comparison has not been run. The prior and current captures are different image encodings/quality, so the qualitative result is not reported as a pixel-equivalence test.
