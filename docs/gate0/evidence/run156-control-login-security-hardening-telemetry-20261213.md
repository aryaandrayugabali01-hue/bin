# Run 156 — Owner/Admin control-login hardening and Gate 0 refresh

- Captured: 2026-12-13T15:41:35.814Z (2026-12-13 22:41:35 +07:00, Asia/Jakarta).
- Authoritative package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP manifest: 64/64 files verified.
- Repository: `aryaandrayugabali01-hue/bin`; main `109877939349191b5951fd765bf57c581642762e`; audit branch `audit/gate0-v11` tip before this report `c2513e8f88b75ec913265a634a3dcc0de31f5fab`.
- Audit-branch comparison: `main...audit/gate0-v11` is DIVERGED (1499 ahead / 13 behind; merge base `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`). Keep this branch audit-only; do not merge/deploy it.
- PR #51 candidate branch: `fix/gate0-owner-bootstrap-main-20261213-current`; exact current head `0a1b3712ce7e60fb6059c452447a2a17febe4124`, based on current main; PR remains OPEN, unmerged and undeployed.

## Security finding and candidate fix

A source-level walkthrough of PR #51 found a concrete concurrent brute-force throttling race in `controlLogin`: the previous implementation read `auth_attempts.blocked_until` before password verification and wrote the failed-attempt counter afterward. Concurrent guesses could all observe an unblocked row before any counter update committed.

Candidate fix:
- Commit `87186bf76c5c124a86e23e226ec4317e83000661`: atomic D1 `INSERT ... ON CONFLICT ... WHERE ... RETURNING key` admission for Owner/Admin control login. Admission/counting occurs before password verification; a successful login clears its counter.
- Commit `e2cb68729074e74170c976a9a14040f766915975`: runtime regression for 16 concurrent wrong Owner passwords; expected 8×401 and 8×429, with no Owner/session creation.
- Commit `b0857ba13499dd2d560ee3a0cf56917f051e0d62`: isolated local-D1 regression for 24 concurrent wrong Owner passwords; expected 8×401 and 16×429, with owner_guard, Owner count, session count and audit count unchanged.
- Test-harness compatibility corrections: `f81fd3289399f09e5768ac29fecab5d694f2a941` and `0a1b3712ce7e60fb6059c452447a2a17febe4124`.

Exact-head GitHub Actions run #49129034629 / workflow run #710:
- `npm run check`: PASS.
- `npm test`: 315/315 PASS, 0 failures, 0 skipped.
- Both isolated local-D1 integration tests PASS, including the new 24-request control-login burst.
- Existing Worker deployment job: SKIPPED.
- An earlier intermediate run #49128810609 failed because two test harnesses did not model the new D1 `RETURNING` query. Those harnesses were corrected; the latest exact-head run is green.

This patch is limited to Owner/Admin control login. Member login and registration still use their separate existing read-before-write throttling paths and remain a separate auth-review item.

Explicit security review request was posted for exact head `0a1b3712ce7e60fb6059c452447a2a17febe4124`, comment `7675203367`. No explicit security-review result has been returned yet. A general Codex review is not a security sign-off.

## Current production identity and read-only snapshot

- Worker: `biner`; latest deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- Compatibility date `2026-11-16`; `nodejs_compat`; standard usage model.
- Bindings: D1 `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap secret names; no tail consumers or service bindings in the returned Worker settings. No secret values were read.
- D1 catalog: 18 application tables, 15 triggers, plus platform/system tables.
- Read-only D1 counts: 22 applied migrations; active Owner 0; owner_guard 0; legacy wallets 18; ledger 0; sessions 3. The SELECT returned 47 rows read and 0 rows written; `changed_db=false` by read-only execution.

## External API consumer recheck

- GitHub code search across connected default branches for `biner.my.id`, `api.biner.my.id` and `biner.my.id/api/` returned zero indexed matches.
- Seven-day Cloudflare Observability queries were run in dry mode, filtered to Worker `biner`. The origin-only aggregation and the exact-origin/cross-site follow-up did not reconcile; a high-dimensional legacy endpoint grouping returned only two same-origin `POST /api/dipay/invoices` rows with HTTP 503. This is not an exhaustive consumer inventory.
- No verified external HTTP/server-to-server consumer was identified. External consumer ownership remains **BELUM DIKETAHUI**; no zero-consumer claim is made. The inconsistent origin-only aggregate is retained as unclassified telemetry, not attributed to an external application.

## Gate 0 decision and production impact

- Auth/Owner: PARTIAL. Candidate concurrency fix passes exact-head CI and local-D1 integration; explicit security review pending; production Owner and owner_guard remain absent.
- API/external consumers: PARTIAL; external consumer inventory remains BELUM DIKETAHUI.
- DB/Koin/round/outcome: NO-GO; production schema still has no Koin policy/round/reservation engine.
- Public baseline: historical approved-reference provenance and numeric pixel comparison remain unresolved.
- Backup/restore and production rollback verification remain incomplete.
- Overall Gate 0: **NO-GO**.

Production impact: none. No public/auth page, main branch, production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets or deployment was changed. Application code/test changes are isolated to PR #51; audit documentation is isolated to `audit/gate0-v11`.



## Run 156 continuation — final dual-key candidate (2026-12-13T15:47:10.850Z, 2026-12-13 22:47:10 +07:00)

This continuation supersedes the earlier Run 156 single-key summary above. The single-key control-login change was extended before merge to use the existing atomic two-key D1 admission pattern for both IP and account identity.

### Final PR #51 candidate
- Exact current head: `403af36f0c7585ae3f658208a212b40f5d7d38a6`; branch `fix/gate0-owner-bootstrap-main-20261213-current`; PR remains OPEN, unmerged and undeployed.
- Source commit `6c9676a0b1d43d4d8e7471249c79560cacac0c0f`: `controlLogin` now derives two keys, `control-login:ip:<role>:<ip>` and `control-login:user:<role>:<normalized-username>`, then calls `admitDualRateLimitAttempt`. Both dimensions are admitted or rejected by one D1 statement. A blocked account key rejects a request from an alternate IP without creating/incrementing that IP key. Successful login clears both counters.
- Runtime and local-D1 regression coverage updated in commits `608ce8a3f96298eabb4b7feaf5d310b5324d76d6`, `62bdc78868be1d4d4c25cb5564a110c1b788e3d8`, `0f619d69b53f0d0bf2974c0d61295d4401348320`, `4d15997773d503b2b6a35d145d09cf99ba7dd219`, `2a2641eb90ebb1d7d5282141740422f5e038f8f9`, `3f52164c6e9b0315e81c45ef4ca68122197ede7d`, and `403af36f0c7585ae3f658208a212b40f5d7d38a6`.
- Exact-head Actions run #49129635359 / workflow run #714: `npm run check` PASS; `npm test` 315/315 PASS, 0 failed, 0 skipped; both isolated local-D1 integration tests PASS; Worker deployment job SKIPPED.
- Local-D1 test asserts 24 simultaneous invalid Owner attempts from one IP/account yield 8×401 and 16×429; both limiter rows reach eight and block; an alternate IP for the same Owner account receives 429 without a new IP counter; Owner count, owner_guard, session count and audit count remain unchanged.
- Runtime test asserts 16 simultaneous invalid Owner attempts yield 8×401 and 8×429, with no Owner/session creation. Successful login clears both keys.
- The previous intermediate test-harness failures were corrected; run #714 is green on the final dual-key head.

### Current domain and alternate Worker entrypoint
- Cloudflare zone `biner.my.id` is ACTIVE. Worker Custom Domain `biner.my.id` maps to service `biner`, environment `production`, domain ID `85cc90f0dbe7ecd9e6dbc8a6c86e87d91f981c8b`. Zone Worker Routes list is empty because the host is configured through Worker Custom Domains.
- Worker `workers.dev` subdomain is enabled and previews are disabled. Account subdomain is `premiumdigital-id`, so the alternate script hostname is `biner.premiumdigital-id.workers.dev`.
- GitHub connected-repository code search for the exact hostname returned zero matches. Search for the account-level suffix `premiumdigital-id.workers.dev` returned 15 matches for other scripts/projects; none matched the exact `biner.` hostname. No external consumer is verified; the alternate hostname remains a potential public entrypoint and consumer ownership remains **BELUM DIKETAHUI**.
- External API inventory remains partial: Cloudflare telemetry attribution was incomplete/inconsistent; no zero-consumer conclusion is made.

### Security-review status and decision
- Explicit security-focused review request for exact head `403af36f0c7585ae3f658208a212b40f5d7d38a6` was posted in PR comment `7675299021`. No response has been returned at capture time. The earlier request for head `0a1b3712ce7e60fb6059c452447a2a17febe4124` is superseded.
- Member login and registration still use separate read-before-write throttling paths and require their own review. The dual-key change covers Owner/Admin control login and the existing Owner bootstrap path.
- Overall Gate 0 remains **NO-GO**. Candidate code is not merged or deployed. Production Worker, D1, public/auth pages, balances, ledger, rounds, settlements, users and secrets remain unchanged.
