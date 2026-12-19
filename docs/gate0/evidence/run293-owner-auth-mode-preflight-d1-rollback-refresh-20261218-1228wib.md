# Run 293 — Owner auth mode, production custody and D1 rollback refresh

**Timestamp:** 2026-12-18T12:31:22+07:00 (Asia/Jakarta)  
**Active authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**Expected / verified SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH. ZIP CRC PASS; all 64 manifest payload files match declared byte lengths and SHA-256.

## Repository and release-preflight fix

- Current `main`: `f4dd425da17290e15822a8aac1d9f18f1018cbde`.
- Existing audit branch at run start: `audit/gate0-v11`, `f7ae1d0752671c4b67ea4519c6d21f3461abb554`.
- PR #114 was marked ready and squash-merged as `f4dd425da17290e15822a8aac1d9f18f1018cbde`: [PR #114](https://github.com/aryaandrayugabali01-hue/bin/pull/114).
- The merged change is limited to `scripts/check-owner-secrets.mjs` and `tests/owner-secret-preflight.test.mjs`. It now accepts either runtime-supported Owner mode (direct username/password pair OR bootstrap key), rejects a partial direct-credential pair, preserves direct-login precedence when both modes exist, and never reads or logs secret values.
- Exact-head Actions run #1725 (`50210292224`) passed: source pack, full isolated local D1 migration history, `npm run check`, and `npm test`; **378/378 tests, 0 failed, 0 skipped**. Production deploy job was SKIPPED.
- Post-merge main Actions #1736 (`50232627422`) was IN_PROGRESS at capture. Full local migration step had completed; source/regression validation was still running. This was a push event, not a release workflow dispatch. No production deployment was triggered.

## Owner runtime and production custody

- Current-main `src/index.js` implements two mutually exclusive Owner authentication modes:
  1. Direct Owner login requires both `OWNER_USERNAME` and `OWNER_PASSWORD`.
  2. First-time bootstrap requires both direct credentials absent, a valid 256-bit hexadecimal `BINER_BOOTSTRAP_KEY`, an authenticated Member session, constant-time key comparison, dual IP/user rate limiting, and singleton `owner_guard` checks.
- If both direct credentials are configured, the runtime disables bootstrap and requires the separate Owner login. A partial direct-credential pair is rejected.
- Live Worker secret-name inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or read.
- Production D1 SELECT counts: Owner users = 0; `owner_guard` rows = 0. No Owner identity, approver, primary/recovery custodian, credential delivery/reset authority, or bootstrap-key custodian is evidenced. Those custody details remain **BELUM DIKETAHUI**.
- The source/preflight mismatch is fixed on main, but the production configuration/custody blocker remains. No secret, Owner account, session, or production user was created or changed.

## Worker and D1 rollback compatibility

- Existing Worker `biner`: version 89 at 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Version 88 remains present as `e24e7101-f494-4947-844a-e8c5a5b2721d`, uploaded at `2026-12-15T03:48:03.657513Z`. Its source commit is still **BELUM DIKETAHUI**.
- Production D1 migration 0028 was applied at `2026-12-15 04:30:11`; v89 was uploaded at `04:30:15Z` and deployed at `04:30:16Z`. Therefore v88 predates migration 0028. Its compatibility with the current D1 schema is not certified. No rollback was attempted.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 application tables, 438272 bytes. Latest applied migration remains `0028_winrate_multiplier_contract.sql`.
- Production counts: Owner = 0; owner_guard = 0; Koin accounts/ledger/rounds/policy versions/batches/policy audit/Admin operations = 0; legacy wallet rows = 18; legacy ledger rows = 0. No personal rows were selected.
- Migration timestamps confirm 0026 at `2026-12-15 02:24:06`, 0027 at `02:45:12`, and 0028 at `04:30:11`. This establishes that v88 was uploaded after 0027 but before 0028.
- Current and approximately 7-day Time Travel bookmarks are available. The approximately 30-day bookmark request returned HTTP 500 / Cloudflare error 7500. Account plan and effective retention remain **BELUM DIKETAHUI**; the failed request does not prove the plan tier.
- Official Cloudflare D1 documentation (updated 2026-12-08) specifies 7-day retention on Workers Free and 30-day retention on Workers Paid, and states that restore overwrites the database in place: https://developers.cloudflare.com/d1/reference/time-travel/.
- Official Workers rollback documentation (updated 2026-11-19) states rollback creates a new deployment but does not roll back connected D1 resources; older code may fail against a changed schema: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- No export, restore, production snapshot rehearsal, or Worker rollback was run.

## Public baseline recheck

- Current-main source route dispatch includes `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg` (redirect), and bundled brand/static assets. `/mou/{uuid}` is retired with HTTP 410.
- `src/legal-pages.js` still contains legacy wallet/deposit/withdrawal/IDR wording. These are existing public pages and remain frozen; no public/auth source was changed.
- Direct web retrieval for root, privacy, terms, robots.txt and sitemap.xml returned “URL is not accessible” from the retrieval layer. No HTTP status is claimed from these attempts. Existing Cloudflare Browser Rendering route/screenshot evidence remains the last successful baseline; numeric pixel-diff/SSIM remains incomplete.

## Safety and decision

- D1 operations in this run were SELECT-only: `rows_written=0`, `changed_db=false`.
- No public/auth pages, production Worker version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. No production migration, deployment, provisioning, export, restore, or rollback occurred.
- **GATE0_DECISION: NO-GO.** Critical blockers remain: missing Owner auth mode and undocumented credential custody; BATCH_QUOTA and payout contract mismatch; production restore/retention evidence; v88 source lineage and post-0028 compatibility; public visual SSIM; complete Member route/API/market acceptance.

**Next exact task:** `G0-RUN294-ISOLATED-LOCAL-RESTORE-AND-ROLLBACK-COMPATIBILITY-REPRO; INSPECT-V88-SOURCE-LINEAGE; CONTINUE-PUBLIC-VISUAL-SSIM`.


## Run 293 final CI and public smoke checkpoint — 2026-12-18T12:34+07:00

- Main post-merge Actions #1736 (`50232627422`) completed SUCCESS on `f4dd425da17290e15822a8aac1d9f18f1018cbde`. Full local D1 migration history PASS; source pack PASS; `npm run check` PASS; `npm test` **378/378 passed, 0 failed, 0 skipped**. The Worker deploy job completed SKIPPED.
- Cloudflare Browser Rendering content API was rate-limited (HTTP 429 / code 2001) after the first request. The single successful fresh mobile root request returned HTTP 200, title `Biner | BINER`, viewport 390×844, DPR 1. The next `/index.html` request returned HTTP 429 from the Browser Rendering API; this is not an origin status. The remaining routes were not rechecked in this attempt.
- Last complete public route smoke remains Run 289: 19 paths, 16×200, 2×404, 1×410. Screenshot provenance and prior hashes remain in `PUBLIC_BASELINE.md`; numeric pixel-diff/SSIM remains pending.
- No production deployment or resource mutation occurred. D1 reads remained SELECT-only: `rows_written=0`, `changed_db=false`.
