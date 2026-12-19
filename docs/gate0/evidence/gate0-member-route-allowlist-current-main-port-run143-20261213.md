# Gate 0 — Current-main Member route allowlist port (Run 143)

**Task:** `G0-MEMBER-NONCASH-BOUNDARY-PORT-151`  
**Timestamp:** 2026-12-13T10:42:38+07:00 (Asia/Jakarta)  
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.  
**Base main:** `109877939349191b5951fd765bf57c581642762e`.  
**Candidate branch:** `fix/gate0-member-noncash-boundary-current-main`.  
**PR:** #53 — `https://github.com/aryaandrayugabali01-hue/bin/pull/53`.  
**Head at evidence capture:** `6bf3c0200b902d0fcd93aace511694538e47069c`.

## Current-main code change

Only `src/ui.js` is changed in the runtime source; `src/index.js` is byte-identical to current main.

- `src/ui.js` blob `a422b6ef3521c2eafd623388ecf7de030d217f88`.
- `KOIN_MEMBER_ALLOWED_ROUTES` at line 4329: exactly `home, results, arena, contracts, profit, sim-wallet, profile, messages, help`.
- `memberNavigate()` at line 4332: maps `trade` to Arena and `account-settings` to Profile; rejects all other Member routes.
- `memberBack()` at line 4345: sanitizes back-stack targets against the same allowlist and falls back to Profile.
- `render()` at line 4497: redirects any Member page outside the allowlist to Profile.
- Existing Member drawer `globalMenu()` at line 3491 already contains exactly the nine game-mode destinations. Existing bottom navigation remains four primary tabs.
- Current `refresh()` at line 3616 remains Member identity + notifications only; it does not fetch legacy wallet/transactions/positions/market feeds.

## Existing backend behavior

- Current main `src/index.js` blob remains `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- `isLegacyFinancialApiRoute()` at lines 414-438 already returns HTTP 410 `LEGACY_FEATURE_DISABLED` before route handlers for wallet, transactions, positions, deposit, withdrawal, Dipay invoice/status, exchange and trading endpoints. The external Dipay callback and admin/owner legacy endpoints are also retired by the existing global guard.
- The first PR #53 CI attempt added a redundant Member-only guard after this earlier global guard. CI correctly exposed the unreachable code path; the redundant API code was removed. Tests now assert the existing global 410 boundary and D1 non-mutation instead of expecting an unreachable `KOIN_NON_CASH_SCOPE` code.
- No backend API behavior was changed by this port.

## Preservation verification

- Current main and candidate `publicLandingView()` bodies are byte-identical.
- Current main and candidate `authView()` bodies are byte-identical.
- Current main and candidate auth API route block are byte-identical.
- No public/auth route, CSS, logo, or shared public renderer was modified.

## Tests and CI

- Added `tests/gate0-member-noncash-boundary.test.mjs` for legacy API 410 responses, route allowlist, safe back-stack and Member refresh.
- Added `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs`; it uses `wrangler d1 migrations apply biner-db --local`, `wrangler d1 execute biner-db --local`, and `wrangler dev --local`; no `--remote) flag exists.
- Updated existing route assertions in `member-koin-ui.test.mjs`, `owner-scope.test.mjs`, `stage1-visual-first.test.mjs`, and `user-flow-parity.test.mjs`.
- Initial PR #53 run #676 failed because the redundant guard was unreachable and existing tests asserted the old route fallback. Both causes were corrected.
- Latest exact-head run #679 / run ID `49062885372` was pending at capture. Validation result not yet known. Deploy job is expected to remain skipped for PR validation; no deployment was requested.

## Decision

- Current-main Member route boundary: candidate source PASS, pending exact-head CI.
- Existing backend global legacy API 410 boundary: mapped and retained.
- Public/auth preservation: PASS by exact function/block comparison.
- Production deployment/merge: not performed.
- Gate 0 overall: **NO-GO** until exact-head CI and remaining critical checklist items are complete.

No production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets, domain, or public/auth pages changed.

## Exact-head CI result

- PR #53 head: `05a78c5be38ffd3102f4c1628130567c51991abd`.
- GitHub Actions Run #681 / run ID `49063105469`; validation job SUCCESS.
- `npm run check`: PASS.
- `npm test`: 289/289 PASS, 0 failures.
- Local-D1 integration subtest `Member non-cash guard blocks every legacy money and asset route on local D1`: PASS. It applies migrations and runs `wrangler d1 execute ... --local`; no remote D1 flag.
- Deploy job is absent/skipped for pull_request event. No deployment or production change.
- PR #53 is open, mergeable=true, not merged. Fresh Codex review requested; response pending.
