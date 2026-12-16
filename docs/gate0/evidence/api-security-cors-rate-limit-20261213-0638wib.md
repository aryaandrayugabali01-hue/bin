# Run 133 — API CORS, rate-limit and transport-security audit

**Timestamp:** 2026-12-13T06:38:05+07:00 (Asia/Jakarta)  
**Production main:** `431a01a8738d7545fa4ba40d4486e43927562db0`  
**Worker:** `biner`; domain `biner.my.id`.

## Worker response headers and CSP

- `src/index.js:14-19` constant `CORS_HEADERS` contains only `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. Despite its name, it has no `Access-Control-Allow-Origin` or other CORS headers.
- `src/index.js:22-28`: all Worker responses receive those headers; JSON responses are `Cache-Control: no-store`.
- No `OPTIONS` handler or CORS preflight response exists. Browser API use is same-origin only. Server-to-server callbacks are not governed by browser CORS.
- Legal pages use restrictive CSP; app shell CSP permits same-origin scripts plus inline scripts/styles and same-origin connect. Both deny framing.

## Rate limits and retry

- `authBlocked` / `rateLimitAuth`: 8 failed attempts within a 900-second window; blocked for 900 seconds; successful login clears the key.
- Applied to Admin/Owner control login, Member registration and Member password login.
- Keys: control login uses role + IP; registration uses IP; Member login uses IP + email/phone.
- 429 responses use code `RATE_LIMITED`, but no `Retry-After` header is emitted.
- No general API rate limiter was found for profile, notifications, Admin/Owner control APIs, or public market snapshot. Provider market calls have timeout/fallback, not explicit 429 backoff.

## Cloudflare zone transport settings (read-only)

Zone `biner.my.id`, id `14bdf0d7d8a1d0a4cc70618c347eb0d6`:
- `security_header.strict_transport_security.enabled=false`, max_age 0, include_subdomains false, preload false.
- `always_use_https=off`.
- `ssl=full`.
- `automatic_https_rewrites=on`.

HSTS and HTTP-to-HTTPS redirect are disabled at the zone. This is a critical transport-security release blocker. The settings were read only; no change was made.

## Decision

- CORS: same-origin only; external browser integrations are unsupported unless explicitly allow-listed later.
- Auth throttling: PASS for login/register, but global API rate limiting and Retry-After behavior remain incomplete.
- Transport security: **NO-GO** until HTTPS redirect and HSTS are enabled under approved change control.
- No production zone setting, Worker, D1, secret, account or data was changed.
