# Run 581 — External consumer, edge rate-limit/WAF and OPTIONS/preflight recheck

**Timestamp:** 2026-12-28T15:29:24+07:00 Asia/Jakarta  
**Task ID:** `G0-581-EXTERNAL-CONSUMER-EDGE-RATE-LIMIT-AND-OPTIONS-CONTRACT-RECHECK-001`  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** `unzip -t` PASS.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Audit branch:** `audit/gate0-v11`; pre-run HEAD `8d57ad23525a579a28e1c87f2e9208739121df53`.  
**Candidate PR #170:** OPEN / DRAFT / UNMERGED; head `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; formal review list empty.  
**Production:** Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.  
**D1:** `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; previous exact read-only snapshot remains migration 0028.

## 1. External-consumer inventory

### Repository and same-account evidence

- Current-main Member/Admin UI uses relative same-origin `fetch(path, ...)` with `credentials:'include'` in `src/ui.js`; the app shell CSP sets `connect-src 'self'` in `src/index.js`.
- Cloudflare Worker architecture for `biner` shows the production custom domain, D1 binding and scheduled trigger; no Worker service binding to another Worker is surfaced.
- Cloudflare account Worker inventory contains 15 scripts. A source-content scan found `biner.my.id` / Koin API references only in `biner` and `biner-qa`; the other 13 scripts had zero matches.
- The QA Worker `biner-qa` has three `biner.my.id` strings: default Google OAuth callback URI and a legacy Dipay callback constant. The scan found zero direct `fetch('https://biner.my.id…')` / `fetch("https://biner.my.id…")` calls in that Worker.
- Cloudflare API Gateway discovery returned zero discovered operations (`count=0`, discovery state 200). Zone Access rules returned zero rules.
- GitHub global code search found two public domain-list dataset references, not an application consumer or integration.

### Decision

No additional in-account Worker consumer was identified by the bounded source scan. A complete registry of external browser/mobile clients, partner services, integrations, scheduled jobs outside this Cloudflare account, and third-party scripts remains **BELUM DIKETAHUI**. Zero API Gateway discoveries and zero repository search hits are not proof that no external consumers exist.

## 2. Cloudflare edge rate-limit and WAF configuration

Read-only Cloudflare API inventory for active zone `biner.my.id`:

- Zone Rulesets inventory contains Cloudflare Normalization Ruleset v6, Cloudflare Managed Response Firewall Default v2, Cloudflare Managed Free Ruleset v95, DDoS L7 ruleset v3600, and the zone `http_ratelimit` ruleset v1.
- The only rule in the zone `http_ratelimit` entrypoint is **Leaked credential check**: action `block`, expression `(cf.waf.credential_check.password_leaked)`, 5 requests per 10 seconds, 10-second mitigation timeout, keyed by `ip.src` and `cf.colo.id`. This is not a general Koin API path rate limit.
- Managed Free WAF ruleset v95 and DDoS L7 ruleset v3600 are present with enabled managed rules. The DDoS rules include managed high-request-rate protection for authentication endpoints and origin traffic; this is managed DDoS mitigation, not a documented per-route Koin quota.
- No custom `http_request_firewall_custom` entrypoint ruleset was found for the zone or account. The account has no `http_ratelimit` entrypoint.
- The legacy zone `/rate_limits` API returned HTTP 410 and explicitly directs callers to Rulesets API; no mutation was attempted.
- Current-main `src/koin-engine.js` contains idempotency-key validation/deduplication but no per-route rate-limit call. Current-main auth attempt limiting is separate and does not establish Koin endpoint throttling.

**Result:** Cloudflare managed WAF/DDoS protections exist, but a dedicated edge rate limit for Koin Member/Admin API paths is not evidenced. API rate-limit acceptance remains PARTIAL / BELUM DIKETAHUI.

## 3. OPTIONS / CORS / preflight contract

### Source evidence

- Current-main `src/index.js` `CORS_HEADERS` contains security headers only; no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, or `Access-Control-Allow-Headers`.
- Current-main `routeApi()` applies an Origin / `Sec-Fetch-Site` same-origin check only to POST, PUT, PATCH and DELETE. No explicit OPTIONS branch or preflight response exists.
- The Worker fetch handler dispatches every `/api/*` request to `routeApi()`; the unmatched route fallback is HTTP 404 `NOT_FOUND`. Therefore, source behavior indicates an unhandled OPTIONS request falls through to 404 when the global pause gate is not active.
- Deployed v89 script content was re-read through Cloudflare API. The module scan found zero occurrences of explicit `method === 'OPTIONS'`, `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Request-Method`, `Sec-Fetch-Site`, or `CROSS_ORIGIN_FORBIDDEN`. The deployed v89 bundle therefore lacks the current-main same-origin write guard and has no source-level CORS preflight contract.
- Current-main UI's same-origin fetch and `connect-src 'self'` indicate the first-party browser app is designed for same-origin API calls; they do not define an external-client CORS allowlist.

### Live probe limitation

- Attempted OPTIONS probes for `/api/health`, `/api/config`, `/api/koin/policy` and `/api/koin/rounds`, using an external Origin and requested POST headers. All curl attempts failed before HTTP with DNS resolution error (curl exit 6: `Could not resolve host: biner.my.id`).
- Web retrieval of `/api/health` and `/api/config` also returned an internal retrieval error.
- No live HTTP status, response headers, or production availability conclusion is claimed from these failed probes.

**Result:** Preflight is not implemented in current-main source; deployed-v89 source also lacks it. Live OPTIONS response remains **BELUM DIKETAHUI** because the execution environment could not resolve the domain.

## 4. Gate 0 decision and safety

- API inventory: PARTIAL. External consumer registry and live OPTIONS response remain unknown; Koin-specific edge rate limit is not evidenced.
- Production parity/security: NO-GO. Deployed v89 lacks the current-main Origin / Fetch Metadata write guard.
- No application source, test, public page, auth page, production Worker, D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.
- No production API mutation or side-effecting Koin GET endpoint was invoked.
- No application test suite was rerun because this run changed audit documentation only. Audit-branch CI is expected to validate the documentation commit; no CI PASS is claimed until an exact commit run is observed.

## 5. Source and API references

- Current-main `src/index.js`: CORS security-header block and route handler / Origin guard; see repository source links in `API_INVENTORY.md`.
- Current-main `src/ui.js`: same-origin API helper.
- Current-main `src/koin-engine.js`: Idempotency-Key validation and policy/round deduplication.
- Cloudflare API reads: zone Rulesets, `http_ratelimit` entrypoint, managed ruleset details, API Gateway discovery, Worker script inventory and deployed Worker content.

**Overall Gate 0:** NO-GO.  
**Next exact task:** `G0-582-PUBLIC-BASELINE-ROUTE-VISUAL-COVERAGE-AND-LIVE-RETRIEVAL-RETRY-001`.
