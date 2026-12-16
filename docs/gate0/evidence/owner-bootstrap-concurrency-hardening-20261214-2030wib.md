# Owner bootstrap concurrency hardening — Gate 0 evidence

- Captured: 2026-12-14T20:31:52.439+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Repository: `aryaandrayugabali01-hue/bin`.
- Production main: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660` (unchanged).
- Candidate PR #62 branch: `fix/gate0-owner-guard-main-20261214`, based on current main; latest candidate head `40bc7149fd54b194cb7d73aced6553d337744bf5`; compare reports 14 commits ahead, 0 behind. PR remains draft/open/unmerged.
- Candidate commit sequence in this run:
  - `596ee61649ed437b9a405bf49b196140d91fde9f`: atomic dual-key Owner bootstrap rate limiting and 256-bit key format validation.
  - `c224b7032b806f3ec14aa0db9da50ee6efba7540`: concurrent burst and per-Member/per-IP regression.
  - `2c109827730628d95d0943376f562f2f2f5b49dc`: corrected FakeD1 SQL placeholder matcher.
  - `40bc7149fd54b194cb7d73aced6553d337744bf5`: malformed configured-key regression.
- Independent GitHub PR reviews and inline review threads on PR #62: 0 at capture.

## Finding reproduced from the candidate source

The previous candidate limiter performed a separate `authBlocked()` SELECT followed by `rateLimitAuth()` increment. It used one composite Member+IP key. Concurrent requests could all pass the pre-check before increments were committed, and changing IP could create a fresh key for the same Member. The existing `auth_attempts` schema already supports a single atomic upsert.

## Candidate remediation

- Validate the configured bootstrap secret as a 32-byte / 64-hex-character value with basic structure checks; malformed configuration returns `503 BOOTSTRAP_KEY_CONFIGURATION_INVALID`.
- Use independent limiter keys for source IP and authenticated Member ID.
- Admit both keys in one SQLite/D1 `INSERT … SELECT … WHERE NOT EXISTS … ON CONFLICT … RETURNING` statement. If either key is blocked, neither counter is advanced.
- Permit at most eight guesses in the 15-minute window; the next request is rejected with `429 RATE_LIMITED`.
- Clear both keys only after successful constant-time key comparison.
- Keep singleton guard, role promotion, Owner-session creation and Member-session consumption in their existing D1 batch; this run changes only the candidate source/tests.

## Verification

- GitHub Actions run #923 / `49297603440`, exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`: SUCCESS.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: **299/299 PASS**, 0 failed, 0 skipped.
- Runtime path classifier: `runtime_changed=false`; production Worker deploy job SKIPPED.
- Isolated SQLite execution of the exact dual-key upsert: 24 concurrent-style admissions yielded exactly 8 admitted and 16 denied; attempts remained 8 for both IP and Member keys. A new IP for the same Member and a new Member sharing the blocked IP were both denied without incrementing the other key. This was an in-memory local SQLite check, not a production D1 query or restore test.

## Boundary and decision

- No production Worker deployment, traffic shift, D1 query/write, migration, restore, provisioning, Owner creation, secret change, balance/ledger/round/settlement/user/session change, or public/auth page change occurred.
- Production D1 metadata for this run: `rows_written=0`; `changed_db=false` (no D1 statement was dispatched).
- The candidate remains unmerged and has no independent review. The current production main still contains the pre-candidate bootstrap implementation. Live Cloudflare Worker/D1 state and Owner secret provenance remain BELUM DIKETAHUI in this non-interactive run.
- Gate 0 remains **NO-GO**. This closes candidate-only rate-limit hardening and CI validation, not production Owner readiness.
- Next exact task: obtain independent review of PR #62 and fresh read-only Cloudflare Worker/D1 evidence; continue public baseline status/screenshot evidence without changing public routes.
