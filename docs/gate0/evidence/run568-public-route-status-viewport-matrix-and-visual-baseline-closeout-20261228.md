# Run 568 — Public route status, viewport matrix, and visual baseline closeout

**Task ID:** `G0-568-PUBLIC-ROUTE-STATUS-VIEWPORT-MATRIX-AND-VISUAL-BASELINE-CLOSEOUT-001`  
**Timestamp:** 2026-12-28T03:27:22+07:00 (Asia/Jakarta)  
**Mode:** GitHub source read-only; Cloudflare Worker/control-plane GET; Workers Observability dry query; production D1 SELECT-only; audit-branch documentation only. No Browser Rendering request was sent because the preceding run recorded an active Browser Rendering cooldown.

## 1. Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- `unzip -t`: PASS.
- Embedded manifest: 64/64 files SHA-256 verified; no mismatch.
- Root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, product decision/revision and Admin Winrate specification were reread. The ZIP remains immutable. Apply the later 15 December and 19 December BOS amendments only to their stated scopes: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; stake 100.00–50,000.00 Koin; non-cash closed-loop; initial Member Koin 0; manual Admin provisioning; Top Up disabled; profit component r=0.85–0.95 inclusive in 0.01 steps, N=M×r, H=M+N, total return 1.85x–1.95x including stake. No Koin/IDR exchange value.

## 2. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; starting HEAD: `9b7c41281f169d4a4012dc5ad4dede2bda21d774`.
- Existing audit PR #60 remains open. Biner CI runs #4508 and #4507 both completed SUCCESS on the exact starting HEAD `9b7c41281f169d4a4012dc5ad4dede2bda21d774`; production deployment checks were skipped. Restore workflow #830 was skipped on this documentation-only branch run.
- Worker: `biner`, active version 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; backend `production`.
- D1 applied migration count: 28; latest `0028_winrate_multiplier_contract.sql`.

## 3. Public route source ownership

Current-main source blobs:
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; public non-API handler lines 1008–1036.
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`; public landing composition begins around line 1804.
- `src/legal-pages.js`: privacy/terms renderer and copy.
- Static asset ownership: `src/static-assets-brand.js` (5 paths), `src/static-assets-core.js` (6 paths), `src/static-assets-extra.js` (11 paths).

Source-declared page behavior:
- `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login` → `APP_HTML`, HTTP 200 unless the global system pause produces its documented blank 200 shell.
- `/privacy`, `/privacy-policy` → privacy renderer, HTTP 200.
- `/terms`, `/terms-of-service` → terms renderer, HTTP 200.
- `/mou/{uuid}` → retired route, HTTP 410.
- `/favicon.svg` → 301 to `/brand/biner-favicon.webp`.
- `/manifest.webmanifest` → manifest JSON, HTTP 200.
- Unknown paths → 404 fallback.
- `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, and `/.well-known/security.txt` are not declared by the non-API route handler or static asset maps; they currently fall through to 404.

Existing source review still finds public metadata/legal copy describing wallet, trading and transaction/deposit/withdrawal concepts. This conflicts with the current non-cash Koin product contract. Public/auth pages remain frozen; no copy or route was changed.

## 4. Current Worker-observed route status — last 24 hours

Cloudflare Workers Observability query:
- Query ID: `g0-568-public-route-status-normalized`.
- Run ID: `xrs21imrcpb99clm0n03gnfa`.
- Dataset: `cloudflare-workers`; Worker filter `$workers.scriptName=biner`; host filter `biner.my.id`.
- Window: `2026-12-27T03:27:22+07:00` through `2026-12-28T03:27:22+07:00`.
- View: calculations grouped by full request URL, method and response status; `dry=true`; no saved query or application write.

| Source-declared page/route | Observed result in window |
|---|---:|
| `GET /` | 200 × 248 |
| `GET /index.html` | 200 × 11 |
| `GET /admin` | 200 × 11 |
| `GET /admin/login` | 200 × 12 |
| `GET /owner` | 200 × 11 |
| `GET /owner/login` | 200 × 13 |
| `GET /privacy` | 200 × 15 |
| `GET /privacy-policy` | 200 × 11 |
| `GET /terms` | 200 × 16 |
| `GET /terms-of-service` | 200 × 11 |
| `GET /manifest.webmanifest` | 200 × 4 |
| `GET /favicon.svg` | 301 × 2 |

The query-auth states `/?auth=login` and `/?auth=register` had no event in this 24-hour window; both were captured with HTTP 200 in the persisted Run 557 screenshot matrix. No-event is not classified as failure.

Unmapped path observations:
- `/robots.txt`: 404 × 39.
- `/sitemap.xml`: 404 × 4.
- `/favicon.ico`: 404 × 40.
- `/.well-known/security.txt`: 404 × 40.
These are not source-declared routes. They are recorded as unowned 404 paths, not silently treated as successful public routes.

Public API observations:
- `GET /api/health`: 200 × 7.
- `GET /api/config`: 200 × 7.
- `GET /api/market`: 200 × 103 plus 22 telemetry events with status 0 (no HTTP response status recorded). Current live response body and freshness remain BELUM DIKETAHUI.
- Status 0 is not an HTTP status and is not counted as a 200.

Source-declared assets observed with HTTP 200 in the same window include `/brand/biner-favicon.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light-wide.webp`, `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/usdt.svg`, `/hero/1795070629700.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, and `/run-block/assets/list.svg`. Remaining source-declared assets had no matching request event in this window; no-event is not a failed HTTP check. The complete 22-asset synthetic HTTP matrix remains pending.

## 5. Persisted screenshot and visual comparison evidence

Run 557 manifest:
`docs/gate0/screenshots/run557-browser/manifest-run557-48.json`.

- Generated: `2026-12-27T20:30:01+07:00`.
- Routes: 12 (`/`, `/index.html`, `/?auth=login`, `/?auth=register`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`).
- Hosts: `https://biner.my.id` and the existing `workers.dev` hostname.
- Viewports: desktop 1365×900 DPR 1; mobile 390×844 DPR 2.
- Captures: 48/48; all recorded HTTP 200; all 48 SHA-256 fields present. Capture acceptance PASS.
- Visual comparison state: `PARTIAL_ROOT_DESKTOP_MOBILE_QUALITATIVE`; API route matrix remains PENDING.

Visual evidence already persisted:
- Root desktop/mobile canonical-vs-workers.dev: qualitative review found no structural drift; dynamic market ticker values differ between capture times.
- Run 524 `/terms` at 1440×900: global SSIM 1.000000, local SSIM 1.000000, RGB MAE 0, exact pixel ratio 1.000000 — PASS.
- Run 524 `/admin/login` at 1440×900: global SSIM 0.812664, local SSIM 0.946654, RGB MAE 0.008194, exact pixel ratio 0.769656 — REVIEW; root cause remains BELUM DIKETAHUI.
- The other 11 route-specific same-viewport visual comparisons and numeric pixel/SSIM checks remain incomplete.
- Direct web-reader open of `https://biner.my.id/` returned a tool-layer inaccessible-URL result without an origin HTTP status. It is not treated as evidence of downtime.
- Browser Rendering was not retried during the cooldown recorded by Run 567. No new screenshot bytes or hashes were created in this run.

**PUBLIC_BASELINE remains PARTIAL / NO-GO.** The 48/48 capture set and current page-route telemetry are positive evidence, but route-specific visual comparison, the 22-asset synthetic status matrix, current API response validation and the Admin Login visual discrepancy remain open.

## 6. Production D1 SELECT-only recheck

- `biner-db` remains production UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- `d1_migrations`: 28 rows; latest `0028_winrate_multiplier_contract.sql`.
- Users aggregate: 1 Admin/CLOSED; 4 Member/ACTIVE; 11 Member/CLOSED. No Owner role row was observed.
- `owner_guard` exists with 0 rows; `admin_user_assignments` and `koin_topup_orders` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows each.
- `koin_policy_control`: singleton row exists; `is_paused=0`.
- `koin_policy_versions` table CHECK still admits `BATCH_QUOTA`; the current insert trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy and requires no batch size.
- `koin_rounds` table CHECK still admits `BATCH_QUOTA` and legacy symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; current insert trigger `koin_round_probability_only` rejects batch references and requires the approved immutable payout snapshot.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents = 100.00–100,000.00 Koin. The approved 50,000.00 cap is not live.
- `koin_policy_batches_no_delete` exists; production INSERT/UPDATE retirement guards for the batch table are absent. Migration 0033 is not live.
- Migrations 0030–0033 are not applied. Therefore canonical visual-only symbols, Global 50.00% seed, 50,000.00 stake cap and full batch write retirement are not production-parity complete.
- All D1 statements were SELECT-only. Each successful D1 query reported `rows_written=0` and `changed_db=false`. No DDL, DML or migration was executed.

## 7. Gate 0 decision

**GATE0_DECISION: NO-GO.**

This run closes a measurable part of checklist item 2: current source ownership and 24-hour route telemetry were refreshed; the persisted 48-capture manifest was revalidated. Critical gaps remain:
1. Public visual baseline is partial: 11 route comparisons, numeric pixel/SSIM coverage and full asset HTTP matrix remain incomplete; Admin Login remains REVIEW.
2. Public metadata/legal copy remains inconsistent with the locked non-cash product contract and is frozen pending separate approval.
3. Production Worker v89/D1 0028 remain behind main for canonical market symbols, 50,000 cap and full BATCH_QUOTA retirement.
4. No active Owner/Admin bootstrap prerequisite is present in production; owner_guard is empty and migration 0031 has not run.
5. Market provider live timestamps/freshness, upstream rights and fallback acceptance remain incomplete.
6. Exact-current-head restore/rollback, independent security review and live acceptance remain incomplete.

## 8. Change boundary

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, Koin accounts, ledger, rounds, settlements and users: unchanged.
- Secrets/bindings/domain/DNS/WAF: unchanged.
- No provisioning, migration, DDL, DML, deployment or production release.
- No Browser Rendering call during the recorded cooldown.
