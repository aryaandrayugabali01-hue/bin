# Run 213 — shared IP rate-limit preservation and live Gate 0 recheck

**Timestamp:** 2026-12-15T18:35:43+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.  
**Archive:** `unzip -t` PASS; embedded manifest 64/64 entries verified.

## Concrete security finding and remediation

Static review of PR #102 found that successful Member, Admin, or Owner login deleted both rate-limit buckets. The IP bucket is shared across identifiers; clearing it after one valid login allowed a valid account to erase prior failed attempts from the same IP and weaken the IP-wide brute-force limit.

**Fix on the existing PR branch** `security/owner-guard-final-mainline-20261215`:
- `src/index.js`: successful login now clears only `limiterKeys[1]` (the identifier-specific bucket); the shared IP bucket remains intact.
- Admin control-login regression asserts only the Admin identity bucket is cleared.
- Member runtime regression seeds both buckets, performs a valid login, and asserts the IP attempt counter remains while only the identifier bucket is removed.
- This is a security review finding and remediation, not an independent human approval.

Commits:
- Source correction: `a95a0eaa215ec694a21952a1beb9665d5f5be04c`
- Admin control-login test: `8b7f67e6207aecd241016534e84ec4ad2cc71eb8`
- Member runtime regression: `734ee0256f134cdea32a0919d3916565b64e064c`
- Source formatting follow-up: `21e8a649d37ff44c8a130a6d104739f89ad30783` (current PR head)

## Exact-head validation

- PR #102 remains OPEN, mergeable, unmerged, base `main`.
- Current PR head: `21e8a649d37ff44c8a130a6d104739f89ad30783`.
- Actions #1307 / run `49530790698` is IN_PROGRESS at capture. Source packing, dependency install and full migration history on isolated local D1 completed successfully; the source/regression test step is still running. **No pass is claimed for this head.**
- Previous Actions #1305 passed 359/359, but it predates the Run 213 fix and does not validate the current head.
- Review submissions: 0. Requested reviewers/teams: none. Independent human security review remains open.

## Live Cloudflare and D1 evidence

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Worker domain `biner.my.id`: enabled, production environment.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 read timestamp: 2026-12-15T18:34:34.704+07:00.
- Applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`.
- Owner rows 0; `owner_guard` rows 0; Koin accounts, ledger, rounds, policy versions, policy batches and Admin operations all 0; legacy wallets 18.
- Worker secret **names only**: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- D1 query was SELECT-only; `rows_written=0`; `changed_db=false`.

## Gate 0 decision

**NO-GO.** The PR's exact-head CI and independent security review remain pending. Production Owner readiness, public pixel comparison, full market-reference acceptance, external API consumer mapping, and production Worker rollback proof remain incomplete.

No main merge, production deployment, D1 migration/write, Owner provisioning, secret change, public/auth source change, balance/ledger/round/settlement/user/session mutation occurred in this run.
undefined

## Run 213 exact-head result — 2026-12-15T18:50:18+07:00

- PR #102 current head: `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`.
- Actions #1310 / run `49532743885` passed `npm run check`, full local D1 migrations, and `npm test` 360/360. Owner local-D1 shared-IP-throttle regression passed; deployment skipped.
- #1309 failed only because the new test generated malformed seed SQL; this was corrected in the test file and #1310 passed.
- Runtime fix: successful login clears only identifier bucket; shared IP failure counter remains.
- PR #102 open/unmerged, no independent human review. No production deployment, D1 write, secret change, Owner provisioning or user/session mutation.
