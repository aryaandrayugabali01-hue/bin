# Run 511 — Public baseline telemetry and independent-review access

**Timestamp:** 2026-12-26T01:36:28+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Authority SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS; 65 entries. The 15/19 December BOS overrides remain controlling for their exact scopes.

## 1. Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`.
- Audit branch head before Run511: `d98c4423ec37c2cd6c101d24b9bb0a31d828d60f`.
- Run511 audit-only commits: `1be779d393a37349bf689c8cc93ec6acd01bba1e` (browser script), `f8c6a80f79b4a2cfb38de1b69b019079ed318c93` (workflow). Current audit head: `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`.
- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Worker binding `DB` → `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; custom domain `biner.my.id`; Cron `* * * * *`.
- Worker architecture metadata was re-read from Cloudflare at 2026-12-26T01:36:28+07:00. Logs/traces are enabled; the existing D1 binding and custom domain remain in place.

## 2. Fresh public-route telemetry

Cloudflare Workers Observability query:
- Dataset: `cloudflare-workers`.
- Query ID: `biner-gate0-public-route-matrix-20261226`.
- Query run ID: `lji5ofd3lfklj2g5h0jwc4ww`.
- Capture time: 2026-12-26T01:32:20.111+07:00.
- Window: 2026-12-25T01:32:19.723+07:00 through 2026-12-26T01:32:19.723+07:00.
- Filter: Worker script `biner`; grouped by request path and response status.
- This is observed Worker traffic, not a synthetic smoke test and not a screenshot capture.

| Route | Observed status | Events |
|---|---:|---:|
| `/` | 200 | 87 |
| `/index.html` | 200 | 5 |
| `/privacy` | 200 | 13 |
| `/privacy-policy` | 200 | 8 |
| `/terms` | 200 | 13 |
| `/terms-of-service` | 200 | 8 |
| `/admin` | 200 | 9 |
| `/owner` | 200 | 8 |
| `/admin/login` | 200 | 8 |
| `/owner/login` | 200 | 9 |
| `/manifest.webmanifest` | 200 | 13 |
| `/favicon.svg` | 301 | 7 |
| `/favicon.ico` | 404 | 138 |
| `/robots.txt` | 404 | 31 |
| `/sitemap.xml` | 404 | 7 |
| `/api/health` | 200 | 7 |
| `/api/config` | 200 | 7 |
| `/api/market` | 200 | 39 |
| `/brand/biner-favicon.webp` | 200 | 38 |

All 18 requested route observations matched the prior observed status baseline. The three 404 resources remain baseline findings; they do not establish an origin outage. Direct web retrieval of `https://biner.my.id/` and the public GitHub repository returned internal retrieval errors without an origin HTTP status.

## 3. Screenshot and visual-comparison automation

Created two audit-branch files:

- `scripts/gate0-public-baseline.mjs` — Playwright Chromium route GET checks, root screenshots at 360×844 / 390×844 / 430×932 / 1440×900, route screenshots at 390×844, PNG SHA-256, and same-dimension global/local SSIM plus normalized pixel error against Run493 390×844 and 1440×900 references.
- `.github/workflows/gate0-public-baseline.yml` — isolated audit-only workflow with `workflow_dispatch`, Playwright install, screenshot capture and 30-day artifact upload.

Local `node --check scripts/gate0-public-baseline.mjs`: PASS.

No workflow run was registered for audit head `f8c6a80f79b4a2cfb38de1b69b019079ed318c93` in either push or pull_request event lookup. The connected GitHub tool exposes no workflow-dispatch action, so the newly added workflow has not yet executed. No fresh screenshot or screenshot hash was produced in this run. The earlier Cloudflare Browser Rendering HTTP 429 cooldown remains; no rate-limit retry was sent.

## 4. Independent security-review availability

- PR #170 remains Draft/open at candidate head `0734662318b75f47d58800b142b5f516a66e8fc9`; requested reviewers: none; submitted reviews: 0; inline review threads: 0.
- PR #60 remains Draft/open at audit head `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`; requested reviewers: none; submitted reviews: 0.
- Main repository root and `.github` directory contain no `CODEOWNERS`, `SECURITY.md` or `CONTRIBUTING.md` file. `.github` currently contains only `workflows`.
- GitHub branch-protection read returned HTTP 403 for the connected integration. Required-review protection is therefore **BELUM DIKETAHUI**, not assumed absent.
- The connected GitHub fetch interface rejected the collaborators-list endpoint; no eligible independent reviewer candidate was established. The secondary linked identity is not used as a substitute reviewer.

**Result:** no independent human security review can be claimed. This remains a critical NO-GO item.

## 5. Fresh production D1 read-only parity

Direct D1 SELECT query returned:
- Latest migration: `0028_winrate_multiplier_contract.sql` (28 migration rows).
- Users: 12; ACTIVE Admin: 1; Owner: 0; `owner_guard`: 0.
- `admin_user_assignments`: absent; `auth_epoch` absent from both `users` and `sessions`.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows.
- Live stake trigger remains 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000-cent cap.

D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No DDL, DML, migration or restore overwrite occurred.

## 6. QA and decision

- Audit head predecessor `d98c4423ec37c2cd6c101d24b9bb0a31d828d60f`: Biner CI #3295 (push) and #3296 (pull_request) SUCCESS. Snapshot Restore #481 was SKIPPED.
- Current Run511 head `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`: no workflow run registered at capture time.
- PR #170 candidate exact-head CI #3124 and isolated restore #434 remain successful historical candidate evidence (483/483); candidate is not deployed and has no independent review.

**Gate 0 decision: NO-GO.** Public route telemetry advances HTTP observations, but synthetic browser smoke, route screenshots, same-viewport comparison, independent security review, Owner/auth schema parity, 50,000 Koin production cap, Market Reference entitlement/freshness, and production restore/rollback/live acceptance remain open.

## 7. Production boundary

No public/auth page, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, secrets, bindings, domain or traffic were changed. The only changes are audit-branch test automation and audit evidence.
