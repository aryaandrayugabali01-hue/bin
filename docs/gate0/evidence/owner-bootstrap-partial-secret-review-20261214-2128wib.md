# Run 185 — Owner bootstrap candidate review and partial-secret configuration fix

- Timestamp: 2026-12-14T21:28:28+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; manifest entries 64/64 match the extracted package files. Root `README.md`, `00_MASTER_PLAN.md`, final product decisions, 11 December revision notes and Admin Winrate specification were reopened.
- Repository: `aryaandrayugabali01-hue/bin`; production `main` remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Candidate PR #62: `fix/gate0-owner-guard-main-20261214`; new exact head `60790d598c5c154e7ca364fd9724a5529512113a`; PR remains draft/open/unmerged. The previous exact head `40bc7149fd54b194cb7d73aced6553d337744bf5` had Actions run #923 / `49297603440` SUCCESS with `npm run check` PASS and `npm test` 299/299 PASS. New-head workflow run was not yet returned at capture.
- Independent review check: GitHub PR review submissions returned an empty list (0 submitted reviews). No independent security approval is claimed.

## New defect found and candidate correction

- Static review found a partial Owner-secret configuration dead-end in the candidate before this run's patch:
  - `controlLogin()` filtered credentials only when both `OWNER_USERNAME` and `OWNER_PASSWORD` were present, otherwise returning `CONTROL_LOGIN_NOT_CONFIGURED`.
  - `POST /api/owner/bootstrap` rejected bootstrap whenever either variable was present, returning `OWNER_LOGIN_SEPARATE`.
  - Therefore a deployment with exactly one of the two Owner secrets set had neither a usable separate login nor a usable bootstrap path.
- Candidate branch now checks the paired-secret invariant in both paths. Exactly one configured value returns HTTP 503 / `OWNER_CREDENTIAL_CONFIGURATION_INVALID`; both values select separate Owner login; neither value leaves bootstrap eligible subject to the bootstrap key and all existing guard checks.
- Regression added to `tests/auth-runtime.test.mjs` for both permutations (username-only and password-only). It asserts bootstrap and Owner login both fail closed with the explicit configuration error and do not promote the Member or create `owner_guard`.
- Candidate files changed: `src/index.js`, `tests/auth-runtime.test.mjs`. Commits: `c52d29cb11b733b22226505afffe7bdf2e0929e1`, `60790d598c5c154e7ca364fd9724a5529512113a`.

## Additional candidate review and isolated verification

- Reconfirmed source-level Owner session guard, route-specific Member-cookie exception only for `POST /api/owner/bootstrap`, constant-time bootstrap-key comparison, dual IP/Member atomic rate limiter, and D1 batch `changes()=1` gates for promotion/session issuance.
- Executed the candidate's exact dual-key upsert SQL in an isolated local SQLite database using a synthetic `auth_attempts` schema with the same four referenced columns:
  - 24 concurrent attempts: 8 admitted, 16 denied.
  - A blocked shared-IP attempt did not increment the second Member's key.
  - The 15-minute window reset returned both keys to attempt 1.
- This is local SQLite SQL verification only, not a live D1 query, Worker test, or production restore test.
- The 256-bit hex format check is syntactic/heuristic only; it cannot establish secret entropy or provenance. Production secret generation, binding name and deployment readiness remain BELUM DIKETAHUI.

## Live infrastructure and release boundary

- Cloudflare Worker architecture/D1 Studio calls returned `User input required` in this non-interactive run; no live SQL was dispatched and no Cloudflare mutation was attempted.
- Web retrieval of `https://biner.my.id/` was inaccessible. Prior resolver probes returned DNS failure before HTTP; no status or screenshot is inferred from that failure.
- Current live Worker version/traffic, live D1 schema/migrations, Owner secret provenance, public HTTP route status and screenshot baseline remain BELUM DIKETAHUI.
- Production impact: public/auth pages NO; Worker NO; D1 NO; balances/ledger/rounds/settlements/users/sessions/secrets NO; deployment NO; `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO. The new candidate correction is not merged, reviewed or deployed.

## Next exact work

1. Close GitHub Actions for PR #62 exact head `60790d598c5c154e7ca364fd9724a5529512113a`; record exact result.
2. Obtain a genuinely independent security review of PR #62 before considering merge.
3. Retry read-only Cloudflare Worker/D1 evidence when non-interactive authorization is available; continue public route/screenshot baseline through a reachable resolver/browser.


## Exact-head CI correction — 2026-12-14T21:33:01+07:00

- GitHub Actions run #932 / `49310101278` completed SUCCESS for exact candidate head `60790d598c5c154e7ca364fd9724a5529512113a`.
- Job `validate`: PASS. `npm run source:pack` PASS; `npm run check && npm test` PASS; test summary 300/300 passed, 0 failed, 0 skipped.
- Runtime path classifier: `runtime_changed=false`; existing BINER Worker deployment job SKIPPED.
- This validates the non-production candidate commit only. It does not validate production secret provenance, live Worker/D1, production bootstrap, or release readiness.
