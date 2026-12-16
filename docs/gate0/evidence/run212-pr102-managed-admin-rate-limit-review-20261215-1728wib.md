# Run 212 — PR #102 source review and managed-admin rate-limit correction

**Timestamp:** 2026-12-15T17:28:39+07:00  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Verification:** `sha256sum` exact match; `unzip -t` PASS; manifest declares 64 files excluding itself (archive has 65 entries including MANIFEST.json).

## 1. Repository and review state

- `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- `audit/gate0-v11` before this evidence update: `f0496f901ef4135334e19805a4f92319dfd482a9`.
- PR #102 base: `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`.
- PR #102 new head after this run's correction: `5f9aaaaf22adec60075f07b66679c25ed610ae69`.
- PR #102 remains OPEN and unmerged. Review submissions: 0; requested reviewers: none.
- Current compare `main...audit/gate0-v11`: status `diverged`, ahead_by 2406, behind_by 33, merge base `38c5998dcdb11eb49f3b150d4f19836ef637239c`. Do not rebase or merge this audit branch as part of this run; retain it as the existing audit-document branch.
- GitHub repository rulesets endpoint returned an empty array. The classic branch-protection endpoint returned HTTP 403 `Resource not accessible by integration`; classic protection is therefore **BELUM DIKETAHUI**. Earlier audit wording that treated `main.protected=false` as confirmed must not be relied on without an accessible branch-protection response.

## 2. Source review finding and correction

Reviewed PR #102 source at the exact candidate branch, including `src/index.js`, `tests/gate0-owner-guard-source.test.mjs`, and `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`.

**Finding:** In pre-correction candidate `bd86316673fb420629022487aae18af4dcb0a8ae`, the managed Admin path ran `verifyPassword()` (PBKDF2-SHA256, 100,000 iterations; `src/index.js` function at line 54) before `admitDualRateLimitAttempt()`. This meant already-blocked guesses still incurred the expensive password derivation. The base `main` implementation had an IP block check before credential verification, so this ordering regressed the intended pre-verification throttle.

**Correction committed to the existing PR #102 branch:**
- `src/index.js` commit `523569819ba87d31e72bef84ddfe992ebd44c562`: resolve the managed-admin row cheaply, perform atomic IP + username limiter admission, then run PBKDF2 only for an admitted attempt. The resulting function begins at line 427; admission is at line 458; managed PBKDF2 is at line 464.
- `tests/gate0-owner-guard-source.test.mjs` commit `5f9aaaaf22adec60075f07b66679c25ed610ae69`: regression assertion at line 33 enforces that limiter admission precedes managed-admin PBKDF2.
- No production or main-branch source was changed.

## 3. Owner / CSRF test coverage inspected

Existing candidate integration test file `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`:
- Owner bootstrap with real Wrangler Worker + isolated local D1 starts at line 214.
- Cross-site Origin rejection: line 384.
- Same-site sibling Origin rejection: line 396.
- Cookie-authenticated mutation without Origin/Fetch-Metadata context: line 413.
- Same-origin Fetch Metadata-only path: line 440.
- Owner login concurrency/rate-limit test: line 611.

These are source-level and test-suite evidence only until exact-head CI completes. They do not establish production Owner provisioning or independent approval.

## 4. Exact-head CI

- Prior candidate `bd863166...`: Actions run #1303 passed 358/358; deployment job skipped.
- Corrected head `5f9aaaaf...`: Actions run #1304, run ID `49519556244`, was IN_PROGRESS when checked. Source packing passed; dependency installation was running; full local D1 migration and test steps were still pending. Do not claim the corrected head passed until the run completes.
- Production deployment is not part of this PR validation.

## 5. Review conclusion and remaining blockers

The source review identified and corrected one rate-limit ordering regression. No additional critical defect was established in the inspected Owner guard, bootstrap transaction, session selection, and CSRF paths during this pass. This review is **not an independent human security review** and does not satisfy the required reviewer gate.

Gate 0 remains **NO-GO** because:
1. PR #102 still lacks an independent human security review.
2. Production Owner/bootstrap readiness remains unproven; Run 211's latest live snapshot showed no Owner/owner_guard row and no Owner/bootstrap secret names. This run did not re-read production secrets or D1.
3. Corrected-head CI #1304 is pending.
4. Public pixel comparison, current Worker/D1 revalidation, and release rollback evidence remain incomplete.

## 6. Production impact

No public/auth page, `main`, production Worker, D1 schema/data, account, session, balance, ledger, round, settlement, user, or Cloudflare secret was changed. No deployment was requested. All source changes are confined to the existing PR #102 branch; all audit evidence is confined to `audit/gate0-v11`.

**Next exact task:** Recheck Actions #1304 to completion; if green, preserve PR #102 for independent human review. In parallel, revalidate current production Worker/D1 read-only and continue public pixel/SSIM baseline work. Do not merge or deploy from this evidence alone.
