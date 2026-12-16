# Dipay Raw-Body Streaming Limit — Run 98

- **Task:** G0-API-RAW-WEBHOOK-BODY-LIMIT-098
- **Run timestamp:** 2026-12-13T02:29:24+07:00 (Asia/Jakarta)
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match; archive integrity PASS in this run.
- **Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Candidate:** PR #42, branch `fix/gate0-public-mou-body-limit`, head `f9c065038756ace71c4b71d3b4d5e5c99d49f685`, OPEN/DRAFT/UNMERGED.
- **Worker production:** `biner` v65 / active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`.
- **D1 production:** `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; no query or write was needed for this pre-DB request guard.

## Source finding and fix

- Before this candidate change, `dipayCallback` called `await request.text()` and checked `rawBody.length > 65536` only after the entire request body had been buffered.
- This was the only direct raw-body reader found in `src/index.js`; JSON routes use `readJson`.
- Candidate commit `b4ca82d557a7674858517b7e99153b66a824a2af` adds `readBoundedText(request, 65536)`:
  - rejects numeric `Content-Length` above 65,536 before reading and cancels the body;
  - streams chunks and cancels immediately once cumulative bytes exceed 65,536;
  - decodes UTF-8 only after the byte ceiling is satisfied;
  - preserves the callback's existing HTTP 400 / `DIPAY_INVALID_CALLBACK` contract.
- Candidate test commit `f9c065038756ace71c4b71d3b4d5e5c99d49f685` adds `tests/dipay-callback-body-limit.test.mjs`:
  - declared oversize cancels before read;
  - streamed 65,537-byte body cancels as soon as it crosses 64 KiB;
  - in-limit `event=test` still returns 200 without touching D1.
- Follow-up source scan at candidate head finds no remaining direct `request.text()`, `request.arrayBuffer()` or `request.formData()` body reads. The only `request.json()` occurrence is the defensive `readJson` fallback for an invalid/nonpositive limit; all actual call sites use positive constants or the valid 2.5 MiB default.

## CI evidence

- GitHub Actions #592 / run `49016353100`, exact head `f9c065038756ace71c4b71d3b4d5e5c99d49f685`: **SUCCESS**.
- `npm run check` PASS; `npm test` 383/383 PASS, 0 failures, 0 cancelled, 0 skipped.
- New tests passed: test 82 declared overflow, test 83 streamed overflow/cancellation, test 84 in-limit dashboard test event.
- Existing 2.5 MiB JSON, 8 KiB auth, 700 KiB public-MOU body-limit tests also passed in the same suite.
- Deploy job SKIPPED. This PR workflow ran source/unit regressions; the new callback tests deliberately use a D1 stub that throws if touched because rejection must occur before any database access. No local D1 migration step was needed for this pre-DB guard.

## Gate 0 result

- Raw Dipay webhook buffering gap is fixed and regression-tested on the candidate branch.
- Current main and production Worker are unchanged; PR #42 remains draft/unmerged.
- Provider dashboard registration, live callback configuration and any live settlement behavior remain **BELUM DIKETAHUI**; no live callback was sent.
- No production Worker, D1, balance, ledger, round, settlement, user, role, session, secret, public page or auth page was changed.
- Overall Gate 0: **NO-GO**.
- Next task: `G0-API-RATE-LIMIT-RETRY-099` — verify exact auth/trade rate-limit thresholds, reset/lockout behavior, response codes/headers and uncovered endpoints on synthetic/local QA; no production stress or brute-force probes.
