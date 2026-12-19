# Gate 0 Evidence — rate limits, Retry-After and CORS

**Task:** `G0-API-RATE-LIMIT-CORS-124`  
**Captured:** 2026-12-13T04:10:00+07:00 (Asia/Jakarta)

## Current-main Worker limits

- Auth/registration lockout: `auth_attempts` keyed by role + `CF-Connecting-IP`; after 8 failed attempts in a 15-minute window, blocked for 15 minutes. Responses use HTTP 429 `RATE_LIMITED`; no `Retry-After` header is set.
- Legacy trade-open limit: 30 requests per 60 seconds per user ID via `trade_open_rate_limits`; HTTP 429 `TRADE_RATE_LIMITED`. The helper computes `retryAfter` seconds, but the route does not return it in header or response body.
- No Worker-level rate limit was found for Dipay callback, public MOU signing, market reads, wallet/transaction reads, profile/notifications, or Admin wallet mutation.
- Dipay callback has HMAC verification and a 64 KiB raw-body cap; public MOU signing limits signature data to 600,000 characters and uses a conditional one-time status update. These are input/replay controls, not rate limits.

## Candidate Koin routes

- PR #38 Member round creation, Admin credit and Winrate policy writes have idempotency keys but no per-user/IP request-rate limiter.
- Member summary/history/round list/detail reads have no route-level rate limiter.
- Engine readiness is false, so round create/sweep are blocked; Admin credit/policy writes are still write-capable in candidate code if deployed with migration.

## Cloudflare edge rate limit

- Zone `biner.my.id`, ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- Current `http_ratelimit` entrypoint ruleset ID `58adace678ac44b5a4eec8137d0220f9`, last updated `2026-12-08T20:36:07.848007Z`.
- Only rule: enabled block for `cf.waf.credential_check.password_leaked`, threshold 5 requests per 10 seconds, characteristics `ip.src` and `cf.colo.id`, mitigation 10 seconds. No general API or webhook rate-limit rule exists.
- Legacy firewall-rules endpoint returned HTTP 410/deprecated; no further request to that endpoint was made. Rulesets API is the supported source used above.

## CORS and external consumers

- Current-main `CORS_HEADERS` contains security headers only; no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers` or credentials header.
- `OPTIONS` is not handled explicitly; unrecognized API method falls through to HTTP 404 `NOT_FOUND`. Cross-origin browser preflight is therefore not supported. Same-origin first-party client is the only source-proven browser consumer.
- External third-party consumers beyond Dipay server callback and public MOU capability links remain BELUM DIKETAHUI.

## Decision

Authentication and trade-open have narrow limits; Cloudflare edge has only leaked-credential protection. Retry-After is absent, Koin/public write endpoints have no general rate limiting, and CORS is same-origin only. **Rate-limit/CORS Gate 0: NO-GO.** No production traffic load, webhook replay, CORS change, code change or deployment was performed.
