# Run 185 — Same-site cross-origin API mutation reproduction and candidate guard

- Timestamp: 2026-12-14T21:28–21:38+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64.
- Production main: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Candidate PR #62 branch: `fix/gate0-owner-guard-main-20261214`.

## Source finding and QA reproduction

- Current source's shared `readJson(request)` calls `request.json()` without requiring `Content-Type: application/json`.
- The shared `routeApi()` had no `Origin` or `Sec-Fetch-Site` validation before state-changing API handlers.
- Synthetic test used an authenticated QA Member session and sent:
  - target: `PATCH https://biner.my.id/api/profile`
  - Origin: `https://evil.my.id` (same-site sibling origin)
  - `Sec-Fetch-Site: same-site`
  - `Content-Type: text/plain` with a JSON body.
- Candidate reproduction commit `819dd3ee0c73d8e44097326aaa1322f4c01335ee`, Actions #936 / `49310917030`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 301/301 PASS. Test 35 observed HTTP 200 and the QA Member display name changed. This is a synthetic source/runtime harness reproduction, not a live production request.
- Risk: a browser page on an untrusted sibling subdomain can be same-site with the app; SameSite=Lax alone does not prevent this cross-origin unsafe request. A simple `text/plain` body avoids a JSON preflight, and the Worker parser accepts JSON text regardless of media type.

## Candidate correction

- Candidate commit `1dd062c0424cd7faf74e853ae9a758beae2a2d37` adds a centralized guard in `routeApi()` for POST/PUT/PATCH/DELETE:
  - reject a present `Origin` that differs from the request URL origin;
  - reject `Sec-Fetch-Site: cross-site`;
  - return HTTP 403 / `CROSS_ORIGIN_FORBIDDEN`.
- Test commit `01298650ce4b76c588e371c784f7c2c8c5803be0` updates the reproduction to assert rejection and unchanged profile data, and asserts same-origin browser requests plus no-Origin server-to-server requests remain accepted.
- Follow-up test commit `915a40375536edc4f01b49903d8b3c497cceebfa` adds explicit `Sec-Fetch-Site: cross-site` rejection coverage.
- Latest exact candidate head: `915a40375536edc4f01b49903d8b3c497cceebfa`; Actions #938 / `49311252550` was in progress at evidence capture. No pass is claimed yet.
- Candidate PR #62 remains draft/open/unmerged with zero independent reviews.

## Boundary and remaining risks

- No production Worker, D1, secret, session, user, balance, ledger, round, settlement, public page or auth page changed.
- The fix is candidate-only. External API consumers that send a mismatched Origin are intentionally rejected; no-Origin server-to-server callers remain permitted. Actual external consumer inventory remains incomplete.
- Cloudflare live Worker/D1 and public HTTP/screenshot evidence remain BELUM DIKETAHUI. Gate 0 remains NO-GO.


## Exact-head CI closeout — 2026-12-14T21:40+07:00

- Candidate PR #62 exact head `915a40375536edc4f01b49903d8b3c497cceebfa`.
- GitHub Actions run #938 / `49311252550`: SUCCESS. Job `validate`: source pack PASS; `npm run check` PASS; `npm test` 301/301 PASS, 0 failed, 0 skipped.
- Runtime path classifier `runtime_changed=false`; existing Worker deployment job SKIPPED.
- This confirms the non-production candidate's Origin/Fetch Metadata guard and its regression suite. It does not establish live production behavior or authorize merge/deployment.
