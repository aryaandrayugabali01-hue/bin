# Run 183 — Owner bootstrap route reachability

Timestamp: 2026-12-14T19:23:11+07:00 (Asia/Jakarta)

## Source identity
- Package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Current main: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`
- Candidate: PR #62, branch `fix/gate0-owner-guard-main-20261214`, latest candidate commit `b96d7c42419a3975569198c456294c876671ea30`.

## Finding and remediation
Current main selects `biner_owner_session` for all `/api/owner/*` paths, including `POST /api/owner/bootstrap`. The handler expects a non-Owner authenticated user; a first-time Member only has `biner_session`, so the bootstrap flow is unreachable.

PR #62 now contains a route-specific session exception for that POST. Other Owner routes remain Owner-session protected. The bootstrap handler validates the secret with constant-time comparison, restricts the eligible role, checks singleton ownership, performs guarded role promotion in a D1 batch, issues an Owner-only cookie, and supports guarded session recovery. The first promotion's session insertion and current Member-session consumption are gated by `changes()=1` so a stale concurrent request cannot invalidate the first successful Owner session.

## Verification
- Runtime tests added for successful bootstrap, Owner-session validation, recovery after re-authentication, invalid key, existing Owner conflict, Admin-cookie rejection, and separate Owner credentials.
- Source regression checks the route-specific Member-session selection and the race guards.
- Actions #913 / `49287065468`: PASS; `npm run check` PASS; `npm test` 296/296 PASS; source pack PASS; production deployment SKIPPED.
- Actions #914 / `49287353078`: pending at capture.
- Isolated SQLite SQL smoke: PASS for first promotion, duplicate stale attempt, and recovery. This is not evidence of the live D1 schema or production state.

## Production and Gate 0 boundary
No production Worker, D1, user, session, secret, balance, ledger, round, settlement, public page, or auth page was changed. Cloudflare D1 Studio returned an interactive-input requirement; no production SQL was sent. Live Worker version/traffic and live D1 schema remain BELUM DIKETAHUI. Overall Gate 0 remains NO-GO.


## Exact-head CI closeout

- Latest candidate commit: `b96d7c42419a3975569198c456294c876671ea30`.
- Actions #914 / `49287353078`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 297/297 PASS, 0 failed, 0 skipped; production deployment SKIPPED.
- PR #62 remains draft/open/unmerged. Current main remains unchanged. This is a verified non-production candidate only; Gate 0 remains NO-GO.


## Run 183 public reachability and audit CI follow-up (2026-12-14T19:23:11+07:00)

- Public root probe: web open reported the URL inaccessible to the browser tool; runtime DNS lookup returned no address; `curl -I --max-time 12 https://biner.my.id/` failed with `Could not resolve host`. No HTTP status, route response, screenshot, or screenshot SHA-256 was obtained. This is a resolver/runtime reachability failure, not proof that production is down. Public route HTTP status remains BELUM DIKETAHUI.
- Audit branch exact head `5ea6db135db77927f2fce87049c88da312ed143f`: Actions #916 / `49287906427` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime path classifier false; production deployment SKIPPED.
- PR #62 candidate exact head `b96d7c42419a3975569198c456294c876671ea30`: Actions #914 / `49287353078` SUCCESS; source pack PASS; check PASS; `npm test` **297/297 PASS**; production deployment SKIPPED. PR remains draft/open/unmerged.
- Cloudflare D1 Studio still requires interactive authorization; no live SQL was sent. Worker active version/traffic and D1 schema remain BELUM DIKETAHUI.
- Gate 0 remains NO-GO: public route status/screenshots, live Worker/D1, Owner secret provenance/review, and other critical matrix items are not all evidenced.


## Owner bootstrap rate-limit closeout

- Candidate now uses existing `authBlocked` / `rateLimitAuth` helpers keyed by Member ID and source IP; 8 invalid keys in a 15-minute window return HTTP 429. Successful validation clears the limiter.
- Regression test verifies 8 invalid attempts do not promote the Member or create an Owner guard and that the next attempt is blocked.
- Exact-head Actions #918 / `49288500537`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 298/298 PASS; production deployment SKIPPED.
- Candidate remains draft/open/unmerged. Production and Gate 0 status remain unchanged: NO-GO.


### Run 183 audit-branch exact-head CI closeout (2026-12-14T19:23:11+07:00)

- Audit branch `audit/gate0-v11` exact head `dc68f3120b650b1d729c724f7d3edfbc87cf561e`; PR #60 remains draft/open and audit-only.
- Actions #919 / `49288845341`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime classifier false; production Worker deployment SKIPPED.
- PR #62 candidate exact head `3fd8d5275361e299313c15735b8e8a6bfef069f1`; Actions #918 / `49288500537`: SUCCESS; source pack PASS; check PASS; `npm test` **298/298 PASS**; production deployment SKIPPED.
- Both CI results validate non-production branches only. Current main remains unchanged and Gate 0 remains NO-GO.
