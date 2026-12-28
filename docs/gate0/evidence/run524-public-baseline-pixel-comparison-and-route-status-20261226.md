# Run 524 — Public baseline pixel comparison and current route telemetry

**Timestamp:** 2026-12-26T14:31:20+07:00 (Asia/Jakarta)  
**Task:** G0-524-PUBLIC-BASELINE-PIXEL-COMPARISON-AND-ROUTE-STATUS-001  
**Repository:** aryaandrayugabali01-hue/bin  
**Main:** 242fe22363af465aa926dbb27acfd1e89f68d711  
**Audit branch:** audit/gate0-v11  
**Audit HEAD at evidence creation:** 85bf630bcad80c03682d8ff4db1f10ed0f19bbdc  
**Authority ZIP:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**ZIP integrity:** PASS

## 1. Current deployment identity

Cloudflare Primary account identity was verified. Worker architecture was re-read from the Cloudflare control plane:

- Worker: `biner`
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Traffic: 100%
- Deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Domain: `biner.my.id`
- D1 binding: `DB` → `biner-db`
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`

## 2. Screenshot comparison implementation

Added a deterministic offline screenshot comparison workflow on the audit branch:

- `scripts/gate0-public-screenshot-compare.mjs`
- `.github/workflows/gate0-public-screenshot-compare.yml`

The script decodes the PNG embedded in each archived Run465 SVG, decodes the persisted Run523 PNG, and calculates:
- global luminance SSIM;
- mean local 8×8 luminance SSIM;
- normalized RGB mean absolute error;
- exact RGB pixel ratio;
- SHA-256 for both decoded PNGs.

The workflow performs no browser navigation, production writes or deployment. It uploads a comparison report artifact.

Implementation commits:
- `83f3777b85cd3ee53e1016836b5c14773eb6a7c9` — comparison script.
- `77107da8e18fb5932bb3cf30f5807010647b281f` — workflow.
- `b7ffb9b2208c696f313234834d41986b0a2b01f2` — safe SVG data-URI parser.
- `85bf630bcad80c03682d8ff4db1f10ed0f19bbdc` — report syntax correction.

### Exact comparison result

GitHub Actions workflow **Gate 0 Public Screenshot Comparison #3**:
- Run ID: `51915848652`
- Result: **SUCCESS**
- Artifact: `gate0-public-screenshot-comparison-3`
- Artifact ID: `17899840233`
- Artifact SHA-256: `c922525e8584e1917a25170d1b919f9859aefe2bdaa27633e72a63aa86b9e984`

| Route | Viewport | Global SSIM | Local SSIM 8×8 | RGB MAE | Exact pixel ratio | Result |
|---|---:|---:|---:|---:|---:|---|
| /admin/login | 1440×900 | 0.812664 | 0.946654 | 0.008194 | 0.769656 | REVIEW |
| /terms | 1440×900 | 1.000000 | 1.000000 | 0.000000 | 1.000000 | PASS |

Thresholds: global SSIM ≥ 0.98 and local SSIM 8×8 ≥ 0.95.

The Terms screenshot is byte-identical to the Run465 baseline. The Admin Login screenshot has a measurable visual difference and fails both comparison thresholds. The observed difference is recorded for human review; the root cause is not yet established. No public/auth source change was made.

## 3. Current public route telemetry

Cloudflare Workers Observability read-only query:
- Dataset: `cloudflare-workers`
- Worker filter: `biner`
- Window: 2026-12-25T14:28:35.326+07:00 to 2026-12-26T14:28:35.326+07:00
- Returned event rows: 511
- Unique paths: 18
- Aggregated path/status groups: 19

| Route | Worker-observed status | Events |
|---|---:|---:|
| / | 200 | 84 |
| /index.html | 200 | 9 |
| /privacy | 200 | 14 |
| /privacy-policy | 200 | 12 |
| /terms | 200 | 23 |
| /terms-of-service | 200 | 12 |
| /admin | 200 | 12 |
| /admin/login | 200 | 17 |
| /owner | 200 | 12 |
| /owner/login | 200 | 12 |
| /manifest.webmanifest | 200 | 11 |
| /favicon.svg | 301 | 11 |
| /favicon.ico | 404 | 185 |
| /robots.txt | 404 | 25 |
| /sitemap.xml | 404 | 10 |
| /api/health | 200 | 11 |
| /api/config | 200 | 11 |
| /api/market | 200 | 39 |
| /api/market | status absent in one event | 1 |

These are observed Worker telemetry events, not synthetic route smoke tests. The single current Browser Rendering content request for `/` returned origin HTTP 200. Subsequent Browser Rendering content requests were rate-limited with HTTP 429; they were not retried. The 404 paths remain recorded findings and no public route was changed.

## 4. Fresh production D1 read-only verification

D1 database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- Latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`.
- Current schema inventory: 24 application tables.
- Users: 1 Admin, 11 Member, 0 Owner.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `auth_epoch`: absent from `users` and `sessions`.
- Koin accounts, admin operations, ledger, policy audit, batch, policy versions and rounds: 0 rows.
- `koin_policy_control`: singleton row exists, `is_paused=0`.
- Stake-bound trigger still permits up to 10,000,000 cents = 100,000.00 Koin.
- `koin_policy_versions` table CHECK still mentions BATCH_QUOTA, while its insert trigger rejects non-PROBABILITY Global policy inserts.
- `koin_rounds` table CHECK still mentions BATCH_QUOTA, while its insert trigger rejects non-PROBABILITY rounds and batch references.
- `koin_policy_batches` has only the no-delete trigger; INSERT/UPDATE retirement guards are absent.
- The current schema retains the profit component range 85–95 and total multiplier range 18,500–19,500 basis points; `payout_factor_bp` is required to remain NULL by the round insert/settlement triggers.

All D1 checks were read-only SELECTs. Every D1 Studio query reports `rowsWritten=0`; no D1 state changed.

## 5. CI and candidate review

- Public screenshot comparison #3: SUCCESS.
- Biner CI #3525 / run `51915848642`: source packing and local migration passed; regression suite was still running at the last poll. No PASS is claimed for this exact audit HEAD.
- PR #170: open, Draft, unmerged; candidate head `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`; zero formal reviews and zero requested reviewers.
- Historical candidate CI #3471 and restored-D1 #518 remain PASS on their exact candidate head; they do not establish production acceptance.

## 6. Gate 0 decision

**NO-GO.** The Terms desktop screenshot comparison passes, but Admin Login desktop comparison is REVIEW. Public route telemetry is updated, while current synthetic Browser Rendering route status is rate-limited for routes beyond the root. Production Owner, Admin assignment, auth epoch, 50,000 Koin cap, complete BATCH_QUOTA retirement, independent security review, rollback acceptance and live acceptance remain unresolved.

## 7. Production boundary

Public/auth source: unchanged.  
Worker production: unchanged.  
D1 production: unchanged.  
Balances, ledger, rounds, settlements and users: unchanged.  
Secrets, bindings, domain and traffic: unchanged.  
No production migration or deployment occurred.

**Next task:** `G0-525-ADMIN-LOGIN-SSIM-ROOT-CAUSE-AND-REMAINING-PUBLIC-ROUTE-COVERAGE-001`.
