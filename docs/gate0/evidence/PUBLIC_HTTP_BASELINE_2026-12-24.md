# BINER Public HTTP and Visual Baseline — 24 December 2026

**Domain:** `https://biner.my.id`  
**Worker:** `biner`  
**D1:** `biner-db`  
**Evidence type:** read-only Cloudflare configuration plus external HTTP retrieval attempt.

## 1. Cloudflare DNS and Worker-domain configuration

Cloudflare account read-only API returned:

- Zone `biner.my.id`: `active`, zone ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- Apex DNS records returned:
  - `AAAA biner.my.id → 100::`, proxied `true`, TTL `1`.
  - `TXT biner.my.id` Google site verification record, unproxied.
- Worker Domain entry:
  - Hostname `biner.my.id`
  - Service `biner`
  - Environment `production`
  - `enabled=true`
  - `previews_enabled=false`
- No matching Worker Route pattern was returned. The hostname is attached as a Worker Custom Domain, so an explicit route entry is not required for this mapping.

This proves the Cloudflare zone and Worker-domain attachment are configured. It does not, by itself, prove that the public HTTP handler is healthy.

## 2. Public HTTP checks

External retrieval was attempted for:

- `https://biner.my.id/`
- `https://biner.my.id/api/health`
- `https://biner.my.id/api/config`

The web retrieval service returned “URL is not accessible via this tool” for all three URLs. No HTTP status code, response headers, body, or timing was captured.

Therefore:

`PUBLIC_HTTP_BASELINE_VERIFIED: NOT_CAPTURED`

The evidence does **not** establish an HTTP 4xx/5xx outage. It establishes only that the public response could not be captured from this inspection environment. Current health/API response remains **BELUM DIKETAHUI**.

## 3. Production source and visual evidence

- Cloudflare reports Worker version 89 at 100% traffic.
- The active v89 source still advertises Top Up as disabled and renders the six legacy `.vxc` instruments; its source lacks the 12-symbol catalog, assignment enforcement, `auth_epoch`, and Dipay Koin Top Up API.
- The uploaded 20-artboard Member image is a **mockup/reference sheet**, not a browser capture of the live website. It cannot prove that production renders those screens.
- Candidate PR #166 exact-head CI #2817 passed 489/489 tests after the Home/Arena/Log/Profil label correction. The deployment job was skipped.
- Candidate restore rehearsal #177 passed the production-snapshot restore, full migration chain through 0041, SQLite integrity, foreign-key check, and 485/485 tests. Runtime/migration blobs are reconciled in `WORKER_V89_ROLLBACK_AUDIT_2026-12-24.md`.

Thus the candidate's source-level UI tests pass, but an actual public browser screenshot comparison is still **BLOCKED** by the unavailable public HTTP retrieval.

## 4. Acceptance status

| Check | Result |
|---|---|
| Cloudflare zone active | PASS |
| Apex DNS record present | PASS |
| Worker Custom Domain attached and enabled | PASS |
| Worker version/traffic inspected | PASS — v89 / 100% |
| Public root HTTP status/body | NOT CAPTURED |
| `/api/health` HTTP status/body | NOT CAPTURED |
| `/api/config` HTTP status/body | NOT CAPTURED |
| Actual live-page screenshot | NOT CAPTURED |
| Candidate source UI regression suite | PASS — CI #2817, 489/489 |
| Worker v89 rollback compatibility | FAIL — see rollback audit |

No DNS record, Worker route, custom domain, deployment, traffic allocation, D1 data, binding, or secret was modified.

## 5. Additional candidate acceptance gaps

### Owner authentication preflight

The candidate's `scripts/check-owner-secrets.mjs` accepts either:
- direct `OWNER_USERNAME` and `OWNER_PASSWORD` secret bindings together; or
- `BINER_BOOTSTRAP_KEY` when no Owner exists.

A pre-existing Owner requires direct credentials for subsequent login/recovery. Production v89 currently has no Owner and none of these three bindings. The Owner preflight therefore cannot pass until an approved Owner authentication mode is configured. No secret value was requested, printed, created, or changed during this audit.

### Dipay payment acceptance

The current `tests/koin-topup.test.mjs` exercises:
- dashboard test callback acknowledgment;
- global-pause callback guard;
- missing credentials and missing sandbox flag;
- invalid HMAC rejection;
- minimum-not-configured fail-closed behavior and provider-configured minimum enforcement;
- POST-only callback handling;
- source/migration/UI wiring assertions.

That file does not execute a successful signed `invoice.paid` settlement against a transactional D1 test database, nor prove duplicate valid callback delivery results in exactly one balance credit and one `TOPUP_CREDIT` row. It also does not perform a successful end-to-end Dipay invoice creation/status roundtrip against a provider sandbox. CI passing is source/regression evidence, not live payment acceptance.

Production has no `DIPAY_API_KEY`, no `DIPAY_SANDBOX_API_KEY`, and Revisi 8 leaves the minimum Top Up **BELUM DIKETAHUI**. The system correctly fails closed while `DIPAY_MIN_TOPUP_IDR` is unset.

`DIPAY_LIVE_PAYMENT_VERIFIED: NOT_CAPTURED`

### Market-provider acceptance

The candidate's twelve-symbol catalog is immutable and ordered per Revisi 8, but each feed is marked `UNVERIFIED`. The BTCEUR provider symbol remains `PENDING_ASSET_PAIRS_LOOKUP`; the other provider-symbol mappings are candidates only. Five-minute Hybrid is disabled in the current runtime and is rejected by the Koin engine until resolution feed evidence is accepted.

`MARKET_PROVIDER_ACCEPTANCE: NOT_CAPTURED`
