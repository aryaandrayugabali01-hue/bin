# Run 664 — Owner custody, D1 parity and exact-head CI runner recheck

**Timestamp:** 2026-12-31T16:27:24.705+07:00 (Asia/Jakarta)  
**Task:** `G0-664-OWNER-BOOTSTRAP-AND-RELEASE-REVIEW-PROOF-001`  
**Decision:** `GATE0_DECISION: NO-GO`

## Authority package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC: PASS; embedded manifest: 64/64 files and hashes PASS.
- Root `README.md` was re-read. Its 11 December payout value 0.89–0.95 is superseded only for that parameter by BOS's 19 December correction: profit component r=0.85–0.95 inclusive, step 0.01. PROBABILITY only, BATCH_QUOTA retired, 50.00% initial Global, 100.00–50,000.00 Koin stake, closed-loop non-cash and Top Up disabled remain active.

## GitHub state

- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; branch metadata: `protected=false`.
- Audit branch pre-run HEAD: `d7d6ce312f6174d32b011fb7fe4f4b7c4be365d7`; compare main...audit branch: 1,965 ahead, 0 behind, 300 changed paths. The branch remains audit-only and is not merge-ready as a whole.
- PR #170: Draft/open/unmerged, HEAD `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`, 199 commits and 62 changed files; formal reviews 0; requested reviewers 0.
- PR #127 is merged; its product reconciliation remains the current product contract source for the 15/19 December amendments.
- Candidate source: `src/index.js` blob `461a31dd3958583c60d337c687b30e8943085800`; candidate Owner preflight `scripts/check-owner-secrets.mjs` blob `210358f0c7b7a18b9ff24621b381e1ab3bcf141e`; candidate test `tests/owner-secret-preflight.test.mjs` blob `4fbda838b798fc3823a59a7d7c20ef0587ea8d9a`.
- Main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` contains Owner bootstrap references but no `auth_epoch` or `admin_user_assignments` references. Candidate migrations 0035 and 0039 are QA-only.

## Cloudflare and production D1

- Worker `biner` exists in the Primary Cloudflare account (ID `67d2069a9ae076d3ce63a9aca629ea8b`). The separate Zaindodi account connection did not expose a Worker named `biner`.
- Active Worker v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Binding metadata names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DB`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent. No secret values were read.
- D1 migration history: 28 rows, latest `0028_winrate_multiplier_contract.sql`. Owner=0, owner_guard=0, active Admin=0, inactive Admin=1, active Members=5, inactive Members=11. No `admin_user_assignments`, no `users.auth_epoch`, no `sessions.auth_epoch`. Koin accounts=0, Koin ledger rows=0, rounds=0, enabled Global policies=0, enabled BATCH_QUOTA policies=0, Global pause=0.
- D1 trigger inventory: 19 Koin triggers. Existing Global policy and new-round insert guards require PROBABILITY. Candidate migration 0040's batch-table insert/update retirement guards are not live; `koin_policy_batches` still has only its no-delete guard in production. Production stake guard remains 100,000.00 Koin; 50,000.00 cap is not live. Settlement trigger constraints use 85–95 profit and 1.85x–1.95x total multiplier, matching the 19 December correction.
- Candidate migration 0031 seeds Global 50.00% only when an ACTIVE Admin actor exists. Current ACTIVE Admin count is zero, so the migration alone would not seed the policy.
- D1 Studio SELECTs returned `rows_written=0`; direct Cloudflare D1 Query API SELECT returned `changed_db=false`, `rows_written=0`.

## Owner and release review

- Candidate preflight resolves the observed production bindings and singleton state to `OWNER_AUTH_MODE_NOT_CONFIGURED`. It accepts direct Owner credential pair or a bootstrap key for first claim; neither binding mode is present in v89.
- Candidate `deploy.yml` sets `environment: production` and checks for at least one `required_reviewers` entry plus `prevent_self_review=true` before production access. Actual Environment protection settings remain BELUM DIKETAHUI because the private Environment endpoint is not accessible through the current connector.
- The connected secondary GitHub identity has repository permission `none`; the primary identity authored PR #170. No eligible independent reviewer was found or requested.

## Exact-head CI and restore retries

- Re-ran failed jobs for Biner CI #52916636429, G0-537 #52916630320, and production snapshot restore #52916630321.
- Attempts 5 and 6 failed before runner allocation. Latest attempt 6 jobs show `runner_id=0`, empty runner name, `steps=[]`, and no log URL. Job-log retrieval returned 404 `BlobNotFound`. No tests, Owner acceptance, snapshot export, restore or rollback test ran.
- GitHub Status recorded a Dec 31 Actions run-start-delay incident resolved at 00:19 UTC. The attempt-6 failures occurred at 09:25 UTC, after the incident resolution; this public incident does not establish the cause of the later failures. Exact platform cause remains BELUM DIKETAHUI. Reference: https://www.githubstatus.com/history.

## Public baseline status

The accepted public baseline is **PASS** per Run 655: 48/48 route/viewport captures, 28/28 expected HTTP checks and 26/26 accepted visual pairs. Run 664's web-reader attempt could not open the origin and the domain had no search-index results; those tool retrieval limits do not invalidate the accepted Run 655 baseline. No public route was changed.

## Production change boundary

No public/auth page, Worker, D1 schema/data, binding, secret, domain, traffic, balance, ledger, round, settlement or user was changed. No migration, restore, provisioning or deployment occurred.

## Next exact task

`G0-665-RESTORE-ROLLBACK-AND-MARKET-REFERENCE-ACCEPTANCE-001` — preserve the accepted Run 655 public baseline; verify current D1 Time Travel/backup evidence and rollback compatibility; continue market provider-rights evidence; retry exact-head restore only when runner allocation is confirmed healthy.


## D1 Time Travel read-only check (2026-12-31T16:28:44.883+07:00)

- Database `biner-db` was created `2026-12-08T16:39:40.339Z`.
- Current Time Travel bookmark exists. A bookmark lookup at `2026-12-24T00:00:00Z` also succeeded. This confirms a 7-day historical bookmark is available.
- A lookup at `2026-12-01T00:00:00Z` failed with `Requested time is before this database existed`; this is not evidence of the retention boundary.
- No restore was invoked. Restore integrity and rollback remain unverified.
