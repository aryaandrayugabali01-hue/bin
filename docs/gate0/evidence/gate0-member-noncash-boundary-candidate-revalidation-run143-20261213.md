# Gate 0 — Member non-cash boundary candidate revalidation (Run 143)

**Task:** `G0-MEMBER-NONCASH-BOUNDARY-REVALIDATION-150`  
**Timestamp:** 2026-12-13T10:40:00+07:00 (Asia/Jakarta)  
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## Current production main

- Main SHA: `109877939349191b5951fd765bf57c581642762e`.
- Current `src/ui.js` blob: `bd414ee9187e4690a13b92da92634bc5d75a82a8`.
- Current `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Member `render()` line 4490 still allows `account-settings` and maps legacy `accountSettingsView`; `memberNavigate()` line 4329 accepts the requested route without a Koin-only allowlist. The Profile screen links to `account-settings`; this legacy page exposes IDR/Rp wallet and Deposit/Withdraw/Trading controls.
- Current main has no Member-specific `KOIN_NON_CASH_SCOPE` guard before legacy wallet/payment/exchange/trading API handlers.

## Existing candidate PR #41

- PR: #41, branch `fix/gate0-member-noncash-boundary`.
- Head: `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`; base recorded by PR: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Candidate `src/ui.js` blob: `f5f25e9843bfed64a2651d98633de5e366e2d4a4`.
- Candidate `src/index.js` blob: `580d2dc456610222ea60c92e15d5649f6c39896d`.
- Candidate adds `KOIN_MEMBER_ALLOWED_ROUTES`, aliases `account-settings` to Profile, rejects disallowed Member navigation, sanitizes back-stack and enforces a render-time route guard.
- Candidate adds HTTP 410 `KOIN_NON_CASH_SCOPE` for legacy Member wallet, transaction, position, deposit, withdrawal, Dipay invoice/status, exchange and trading open/close endpoints. Admin/Owner control routes and external Dipay callback are kept outside this Member-role guard.
- Candidate refresh is Member-scoped to auth identity and notifications; legacy wallet/transaction/position/market reads are not fetched by Member bootstrap.
- GitHub Actions #602 / run ID `49025176121` for exact head `8556284...`: validation SUCCESS, `npm run check` PASS, `npm test` 353/353 PASS, 0 failures. The local-D1 integration subtest “Member non-cash guard blocks every legacy money and asset route on local D1” passed. Deploy job SKIPPED.
- Current main and candidate `publicLandingView()` are byte-identical (7,788 chars); `authView()` are byte-identical (6,184 chars). No public/auth renderer changes are present in the candidate relative to current main.

## Staleness / merge blocker

- PR #41 reports `mergeable=false`; base SHA is behind current main.
- Candidate `src/index.js` still contains legacy wallet seeding in the registration batch (`for (const asset of ASSETS) INSERT INTO wallets...`), while current main no longer has this seeding. This would reintroduce old wallet rows if the stale candidate were merged without rebasing/porting.
- Candidate must be rebased/ported onto current main and retested. Existing CI success is valid for the candidate head only, not for the current-main merge result.
- No merge, deployment, production API change, user/session change, or D1 mutation occurred.

## Decision

- Current production Member non-cash API/UI boundary: **NO-GO**.
- Candidate PR #41: source-level route/API boundary and local-D1 tests PASS; candidate is stale and mergeability is false.
- Do not treat candidate CI as production acceptance. Next step is to port the minimal boundary fix onto current main source in a non-production branch, remove stale legacy wallet seeding, rerun CI and fresh review.
