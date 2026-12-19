# Run 164 — Atomic account admission before password verification

- **Task:** `BINER-G0-RUN164-AUTH-ATOMIC-ADMISSION`
- **Timestamp:** 2026-12-14T05:01:16+07:00 (Asia/Jakarta); UTC `2026-12-13T22:01:16.078Z`.
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity PASS; `MANIFEST.json` verified 64/64 entries, 0 missing/mismatched files. Root README and active priority documents were reopened; `99_ARSIP_NON_AKTIF` was excluded.
- **Repository identity:** production `main` `109877939349191b5951fd765bf57c581642762e`; PR #51 branch `fix/gate0-owner-bootstrap-main-20261213-current` exact head `624b8c35dc19f3d73dcc16d884e289a371b11364`; audit branch pre-run `audit/gate0-v11` at `f1cab56a3ece8a9a7b6f988b76aaf4839a06f0d3`. PR #51 remains OPEN, unmerged and undeployed.
- Audit branch comparison against `main`: 1,616 commits ahead / 13 behind; every changed path is under `docs/gate0/` (zero application-source paths).
- **Production identity:** domain `https://biner.my.id`; Worker `biner`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic (last confirmed deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`); D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Production inspection was read-only.
- **Fresh D1 SELECT snapshot:** 22 applied migrations; Owner accounts 0; `owner_guard` rows 0; wallets 18; legacy ledger rows 0; positions 0; notifications 0; unexpired sessions 2. The database exposes 18 application tables plus `d1_migrations`. Query metadata: rowsRead=46, rowsWritten=0; `changed_db=false`. No schema/data mutation occurred.

## P1: reserve account budget before PBKDF2

The exact-head remediation is on the existing PR branch only:

- `src/index.js:449-453`: ordinary control login atomically admits both source-IP and stable account keys using `admitDualRateLimitAttempt(env, [ipLimiterKey, accountLimiterKey])` before managed-Admin PBKDF2.
- `src/index.js:598-600`: one-time proof consumption reserves the blocked account slot in the D1 batch, setting attempts=8 and `blocked_until=now+900`, before the single verifier call.
- `src/index.js:755-762`: ordinary Member login atomically admits both source-IP and account keys before `verifyPassword`.
- The post-verification `recordAccountPasswordFailure` path was removed. Successful credentials clear account, source-IP and challenge-issuance counters, preserving recovery.
- Candidate `src/ui.js` carries the login challenge response/auto-solve helper (`solveLoginChallenge`/`loginWithStepUp`) from the earlier security hardening step. This changes the login interaction only; no public route or public-page layout is changed. All candidate changes remain on the unmerged PR branch.

## Regression and CI evidence

- `tests/auth-runtime.test.mjs`: Member and managed Admin each start at attempt 7 and receive 24 concurrent requests from distinct source IPs; exactly one is admitted to the verifier and the account budget reaches 8.
- `tests/control-login-configuration.test.mjs`: source contract now expects one atomic dual-key admission.
- `tests/owner-control-login-singleton-runtime.test.mjs`: fake D1 challenge-consumption fixture matches the new reservation semantics.
- `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs`: real isolated local-D1/SQLite case reproduces the 24-IP threshold-boundary burst.
- `tests/source.test.mjs`: asserts pre-verification dual-key admission and absence of post-verification account counter writes.
- Exact-head GitHub Actions [#760 / 49169426259](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49169426259): SUCCESS; `npm run check` PASS; `npm test` 333/333 PASS, 0 failures, 0 skipped. The existing Worker deployment job was SKIPPED.
- Earlier exact-head run #758 / 49169108652 failed 5 of 333 due to three stale control-login expectations, a local-D1 helper-scope typo, and a source assertion expecting the removed post-hash function. These were corrected in commits `2b00f6ea4d3af9643015165e059eb64d4929ac85`, `5b97f1a1ed3b7689174e8adc109364cc213c6995`, and `624b8c35dc19f3d73dcc16d884e289a371b11364`. Run #759 was cancelled when the final commit superseded it. The exact final head is #760 and passes.

## Independent review and residual risk

- Codex P1 finding `4906417387` requested atomic account admission before PBKDF2. Remediation is present on the exact head; explicit re-review was requested against `624b8c35dc19f3d73dcc16d884e289a371b11364` in PR comment [7681218233](https://github.com/aryaandrayugabali01-hue/bin/pull/51#issuecomment-7681218233). No sign-off is claimed while the review is pending.
- P2 finding `4906417395` remains unresolved: the public 20-bit proof-of-work is automatically computed by the client and is compute friction, not MFA or proof of human/account-holder identity. No Turnstile, OTP or MFA factor is evidenced. Production Owner=0 and `owner_guard`=0.
- The proof-of-work challenge is not represented as an identity factor. The review must explicitly decide whether this remains a P2 for privileged Admin/Owner retries.

## Public baseline and production boundary

- Fresh web-reader opens for `/`, `/privacy`, `/terms`, `/api/health`, `/api/config` and `/manifest.webmanifest` returned “not accessible via this tool”; no origin HTTP status is inferred. Last full controlled evidence remains Run 141: 38 URLs, 37×200 and one expected retired-MOU 410; 22/22 static assets 200. Run 155 screenshots remain current captures; historical approval provenance and numeric same-viewport pixel diff/SSIM remain BELUM DIKETAHUI.
- No public page, public/auth production source, Worker deployment, D1 schema/data, balance, ledger, position, round, settlement, user, session or secret was changed. No migration, DDL, DML or production restore was executed. Candidate code/tests remain unmerged and undeployed.

## Gate 0 decision

**NO-GO.** The P1 auth regression now has exact-head passing CI, but independent security re-review and the privileged human/identity factor decision remain open. Production Owner readiness, complete Koin API/schema/ledger/outcome, Koin resource isolation, exact Market Reference, historical public visual approval/diff, and production-safe D1 restore/Worker traffic rollback remain incomplete.
