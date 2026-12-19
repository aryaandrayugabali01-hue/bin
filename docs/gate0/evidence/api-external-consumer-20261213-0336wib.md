# Gate 0 Evidence — External Consumers and Uncovered API Routes

**Task:** `G0-API-EXTERNAL-CONSUMER-100`  
**Captured:** 2026-12-13 03:36 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Candidate PR #40:** current head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, OPEN / DRAFT / UNMERGED.

## 1. Rate-limit candidate close-out (Task 099)

- CI #596 / run `49022898441` passed on candidate head `9c8734c23fcd564cbcadb93e448011a144718b6e`.
- `npm run check`: PASS.
- `npm test`: 419/419 PASS, 0 failures, 0 skipped.
- Isolated local D1 migration, export and restore: PASS; 19 tables, 22 migrations, 0 foreign-key violations.
- Deploy job: SKIPPED.
- Task 099 is closed at candidate CI level only; PR #40 remains unmerged and production main/Worker unchanged.

## 2. Dipay callback identity and protocol mismatch

Current-main `src/index.js`, blob `3404333204784e93bfa5aaba4bcc00dd12041dae`:

- Hard-coded API base: `https://www.dipayuk.com/api`.
- Callback URL: `https://biner.my.id/api/dipay/callback`.
- Callback signature header: `X-Dipay-Signature`; code computes HMAC-SHA256 over the raw body using the mode-specific API key.
- Callback is dispatched before the common pause/auth route.
- The current source's raw-body size check occurs after `request.text()`; candidate PR #42 separately streams/cancels over-limit bodies and passed CI #592, but remains unmerged.
- Public Dipay documentation currently indexed at `https://docs.dipay.id/` describes QRIS notification headers such as `X-PARTNER-ID`, `X-TIMESTAMP`, `X-SIGNATURE`, `CHANNEL-ID`, and `X-EXTERNAL-ID`. This does not match the current `dipayuk.com` base URL, `X-Dipay-Signature` header, or HMAC/API-key scheme. These may be different products or protocol generations; no equivalence is assumed.
- Public search did not establish an authoritative documentation or provider-account record for `www.dipayuk.com`. Dipay provider account ownership, callback registration, retry/backoff policy, expected success response, and current sandbox/live configuration remain **BELUM DIKETAHUI**.
- No live provider request or callback was sent.

Official documentation references:
- Dipay QRIS notify: https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-notify
- Dipay API overview: https://docs.dipay.id/

## 3. Google OAuth external callback

Current-main `src/index.js`:

- Default redirect URI: `https://biner.my.id/api/auth/google/callback`.
- Start flow creates random state, nonce and PKCE verifier; sends S256 challenge and stores state/nonce/verifier in HttpOnly, Secure, SameSite=Lax cookies.
- Callback checks returned state against the cookie before provider exchange; ID-token validation checks RS256 signature, issuer, audience, expiry, verified email and nonce.
- The Google Cloud Console authorized redirect URI list and actual OAuth client configuration are not accessible from repository/Worker architecture evidence; exact provider-side registration remains **BELUM DIKETAHUI**.
- No application-level rate limiter is called on OAuth start/callback.
- Candidate PR #40 adds a regression test proving mismatched state redirects with `google_error=state` before any D1 call. Test commit: `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; CI for this new head is **PENDING**.
- Google documentation requires exact redirect URI matching and recommends validating `state` to mitigate CSRF.

Official reference: https://developers.google.com/identity/protocols/oauth2/web-server

## 4. Other unprotected routes and external callers

- `POST /api/public/mous/:id/sign` is unauthenticated and writes the MOU signature/document plus audit metadata. It stores signer name/contact/address and legacy investment amount. No application rate-limit call is present. It is a separate legacy public workflow; no changes made.
- `GET /api/health`, `GET /api/config`, and `GET /api/market` have no application-level rate-limit call.
- Worker architecture API discovery reports no named incoming service binding or queue caller; arbitrary HTTP clients and third-party integrations are not observable through that graph.
- Cloudflare zone has one enabled rate-limit rule for leaked credentials only; no general API path rule.
- External callers of public MOU signing and the actual client origins for public market/config reads remain **BELUM DIKETAHUI**.

## 5. Gate 0 decision and safety

- Task 099 auth/trade limiter candidate: PASS in CI #596, candidate-only.
- Task 100 Dipay provider identity/retry registration: BELUM DIKETAHUI.
- Google provider-side client/redirect registration: BELUM DIKETAHUI; code-level state/nonce/PKCE controls present.
- Public MOU abuse/rate-limit policy and external callers: PARTIAL / BELUM DIKETAHUI.
- General API rate limiting: absent in current application and Cloudflare zone configuration.
- Overall API external-consumer/security acceptance: PARTIAL / NO-GO. Overall Gate 0 remains **NO-GO**.
- Production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, roles, sessions, secrets, public pages: unchanged. No deployment or production mutation.

## 6. CI #597 close-out and additional deployed-configuration evidence

- Candidate PR #40 exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 / run `49023168432`: SUCCESS.
- `npm run check`: PASS; `npm test`: 420/420 PASS, 0 failures, 0 skipped. New test 130, Google OAuth state mismatch before D1/provider exchange, passed.
- Local D1 migration/export/restore steps passed; deployment job SKIPPED.
- Cloudflare Worker secret binding names only (values not retrieved): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `DIPAY_API_KEY`, `DIPAY_SANDBOX_API_KEY`, `BINER_BOOTSTRAP_KEY` or `OWNER_*` names appear in the secret binding list. Worker plain-text variable values were not inspected; therefore overall Dipay runtime readiness remains BELUM DIKETAHUI.
- The public MOU page is a known first-party caller: `/mou/:id` embeds `MOU_TEMPLATE_CLIENT_SCRIPT`, which POSTs to `/api/public/mous/:id/sign`. `tests/mou-workflow.test.mjs` verifies this contract. Unknown third-party callers remain unverified.
- PR #40 remains OPEN/DRAFT/UNMERGED; candidate code/tests are not in main or production.
