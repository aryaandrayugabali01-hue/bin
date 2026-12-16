# Gate 0 — Owner bootstrap security hardening, Run 146

- Timestamp UTC: 2026-12-13T05:33:50.846Z
- Timestamp Asia/Jakarta: 2026-12-13, 12:33:50 WIB
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Package integrity: PASS; archive reopened; 64/64 manifest payload hashes verified.
- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `109877939349191b5951fd765bf57c581642762e`
- Candidate PR: #51, branch `fix/gate0-owner-bootstrap-main-20261213-current`
- Candidate head: `8a77e0e793abb974735a36895faab6e60f8a84e2`
- Audit branch: `audit/gate0-v11`
- Mode: source/CI review, Cloudflare metadata read, D1 SELECT-only.

## 1. Findings addressed

Fresh Codex review on the preceding candidate identified two P2 defects:

1. Owner bootstrap had no route-specific auth attempt throttling. An authenticated Member could reuse a session for unlimited bootstrap-key guesses.
2. The global pause gate rejected `POST /api/owner/bootstrap` before the same-Owner lost-cookie recovery path, preventing recovery while the system was paused.

## 2. Candidate source changes

### Bootstrap-key throttling

- Added persistent throttling keys scoped by Cloudflare `CF-Connecting-IP` and authenticated `user.id`.
- Check existing block state with `authBlocked` before parsing the request body.
- Record each attempt with `rateLimitAuth(..., false)` before comparing the key, so malformed and failed guesses also count.
- Eight attempts use the existing 15-minute auth block.
- Successful key validation clears the two attempt counters.
- Replaced direct string comparison with existing `constantTimeEqual`.
- Secret values are never logged or copied to audit artifacts.

### Pause semantics

- Added `/api/owner/bootstrap` to the pause-gate exemptions so the recovery handler can run while paused.
- The handler explicitly rejects first-time Member promotion when `system_control.is_paused=1`.
- A paused request can proceed only for an authenticated `owner` role; the existing matching `owner_guard.singleton_id=1` ownership check and configured bootstrap-key requirement remain mandatory.
- Recovery still issues a replacement Owner cookie and appends `OWNER_BOOTSTRAP_SESSION_RECOVERED` through the existing D1 batch.
- No Owner role or guard ownership is changed during recovery.

## 3. Regression and CI evidence

Changed candidate files:
- `src/index.js` — commit `4069b8a145bd9535673a3ff7cf564dd8cb4ec45e`
- `tests/owner-bootstrap-runtime.test.mjs` — commit `32d3d0789d4efa8d4cc0388b71177df83259f4f4`
- `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs` — final candidate head `8a77e0e793abb974735a36895faab6e60f8a84e2`

GitHub Actions:
- Run ID: `49072063376`
- Validation job ID: `150947739387`
- `npm run check`: PASS (`node --check src/index.js`, `node --check src/ui.js`)
- `npm test`: PASS, 300/300; failures 0; skipped 0.
- Local-D1 integration test: PASS; verifies paused initial promotion rejection, lost-response recovery, same-Owner recovery while paused, different-Member rejection, eight failed key guesses followed by 429, and final session/audit/guard invariants.
- Existing Worker deployment job: SKIPPED.
- PR remains open, mergeable, unmerged and undeployed.

Codex review:
- Fresh review was requested against exact head `8a77e0e793abb974735a36895faab6e60f8a84e2` in PR comment `7666767196`.
- At capture time, the review summary still reported Code Review RUNNING; Security Review result had not yet been published.
- Both P2 review threads for rate limiting and paused recovery were marked resolved after the fixes and exact-head CI passed.

## 4. Fresh production identity and read-only checks

Cloudflare Worker `biner`:
- Deployment: `d8e65006-b952-4e01-b5fa-4ec8c6176d65`
- Active version: `86341029-5724-49d2-8f1d-5a91d4e4109b`
- Traffic: 100%.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Production D1 SELECT-only checks:
- 19 tables including `d1_migrations`; 22 applied migrations.
- `auth_attempts` columns match the existing `rateLimitAuth` implementation: key, attempts, window_started_at, blocked_until.
- `system_control` contains singleton_id/is_paused; current pause flag is 0.
- Active Owner count: 0.
- `owner_guard` row count: 0.
- Every D1 read reports `rowsWritten=0`; `changed_db=false`.

Worker secret binding names only (values not requested or emitted):
- `ADMIN_PASSWORD`
- `ADMIN_USERNAME`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` secret binding is present in the current Worker secret list. This independently confirms that production Owner bootstrap is not configured.

## 5. Decision and unresolved blockers

- Owner bootstrap candidate security hardening: SOURCE + CI PASS; independent Codex review pending.
- Production Owner readiness: NO-GO; no active Owner, no singleton guard row, and no Owner/bootstrap secret bindings.
- No production Owner account or secret was provisioned.
- Production D1 export retrieval/restore remains blocked by the previously evidenced signed-URL/R2 access limitation.
- Koin schema/API, round lifecycle, reservation, ledger, policy snapshots, Admin Winrate and outcome engine remain absent on current main.
- Market Reference parity and complete Member functional acceptance remain NO-GO.

**Overall Gate 0: NO-GO.**

## 6. Production impact

No changes to public pages, auth pages, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, DNS, traffic, or deployment. Candidate code and tests are isolated to PR #51. Audit documentation is written only to `audit/gate0-v11`.
