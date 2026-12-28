# Run 530 — Owner recovery credential mode and bootstrap regression

**Timestamp:** 2026-12-26T18:30:23+07:00 (Asia/Jakarta)  
**Task ID:** G0-530-OWNER-RECOVERY-CREDENTIAL-MODE-AND-BOOTSTRAP-REGRESSION-001  
**Mode:** read-only production inspection + isolated candidate QA; no production mutation.

## Authority package

- Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS; no corrupt entries.
- Active README and controlling 00_PANDUAN documents reopened. The 15 and 19 December BOS amendments remain authoritative for their exact scopes.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch before this run: `bc8d435f5bad193a3144acdf937e0d78c420b47e`
- Candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`
- Candidate HEAD before this run: `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`
- Candidate commit created this run: `4b7f0de006789090d0c7df4cf54442cda3c1254f`
- PR #170: OPEN, Draft, unmerged; formal review count 0.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Owner recovery and bootstrap source audit

Candidate source reviewed on `qa/gate0-owner-auth-clean-main-20261224-run468`:

- `scripts/check-owner-secrets.mjs`
- `src/index.js` Owner login/bootstrap/session code
- `src/admin-member-assignment.js`
- `migrations/0035_auth_session_generation.sql`
- `migrations/0039_admin_user_assignments.sql`
- `migrations/0040_retire_batch_quota_write_paths.sql`
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`
- `tests/owner-control-login-d1.integration.test.mjs`
- `tests/google-owner-recovery.test.mjs`
- `tests/owner-session-generation-race.test.mjs`
- `tests/owner-secret-preflight.test.mjs`

Verified behavior:

1. Direct Owner login uses the paired Worker secrets `OWNER_USERNAME` and `OWNER_PASSWORD`; first direct login can create/adopt exactly one guarded Owner. Owner sessions use the role-specific `biner_owner_session` cookie, Strict SameSite and a four-hour lifetime.
2. Bootstrap-key mode is first-claim only. The Member first-claim route requires a Member session, a 256-bit hexadecimal key and dual IP/user rate limits. Promotion changes the role to Owner, increments `auth_epoch`, issues an Owner session and consumes the former Member session.
3. An already authenticated Owner can reissue an Owner session through the bootstrap endpoint while the existing Owner session is still valid. The bootstrap key alone is not accepted as recovery after the Owner singleton exists.
4. After first claim, direct Owner credentials are required for future direct login/recovery. Google recovery is a separate path only when the active singleton Owner already has a guarded Google identity.
5. Candidate tests already cover concurrent first claim, singleton guard, rollback on audit failure, former Member session revocation, Owner session reissue, direct credential logout/re-login, D1 0028 fail-closed behavior, and guarded Google recovery.
6. The release preflight already rejected bootstrap-key-only mode after an Owner existed, but did not warn during the initial bootstrap-only mode that direct credentials must be configured before the four-hour Owner session expires. This was an operational lockout risk, not a reason to weaken the first-claim-only rule.

## Candidate change made

Commit `4b7f0de006789090d0c7df4cf54442cda3c1254f` on PR #170:

- `scripts/check-owner-secrets.mjs`: added `ownerAuthModeNotice()`; when preflight selects `BOOTSTRAP_KEY`, it emits a non-secret warning that `OWNER_USERNAME` and `OWNER_PASSWORD` must be configured before the four-hour Owner session expires. Direct-credential mode emits no warning.
- `tests/owner-secret-preflight.test.mjs`: added a regression asserting the warning, the two required secret names, the four-hour setup window, no warning in direct-credential mode, and no 64-character bootstrap-key value in the notice.
- `docs/gate0/evidence/run468-restore-rehearsal.trigger`: requests exact-head Biner CI and restored-production-D1 QA for the new candidate.

No runtime Owner login, bootstrap authorization, cookie, session, public page or auth page code was changed. Secret values were never read or printed.

## Exact-head QA status at evidence capture

- Biner CI #3676, run ID `51941338508`: IN_PROGRESS. Source packing PASS; dependency installation PASS; isolated local migration step IN_PROGRESS; source/regression tests not yet started.
- Production-snapshot restore #589, run ID `51941333244`: IN_PROGRESS. Read-only production D1 export PASS; exact migration-0028 snapshot verification PASS; restore and candidate migrations are running only in isolated local D1.
- No PASS is claimed for the new exact candidate HEAD until both workflows complete.

## Fresh production D1 read-only evidence

The Cloudflare D1 Studio inspection and SELECT/PRAGMA results:

- 24 application tables.
- Latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch`.
- `owner_guard` exists with zero rows; `admin_user_assignments` does not exist.
- User aggregate: 0 Owner, 0 owner_guard rows, 1 ACTIVE Admin, 11 ACTIVE Members.
- `koin_policy_batches` has only the no-delete trigger; INSERT/UPDATE retirement triggers are absent.
- `koin_round_validate_stake_bounds` permits up to 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions` and `koin_policy_audit`: zero rows each.
- Legacy `wallets`: 18 rows.
- Worker secret-binding names present: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Values were not accessed.
- Successful D1 queries report `rows_written=0`; no DDL/DML/PRAGMA writes were issued.

## Gate 0 decision

**NO-GO.** Candidate QA is improving, but production still lacks the Owner credentials and Owner singleton, `auth_epoch`, Admin–Member assignment schema, 50,000 Koin stake cap, complete batch-write retirement and Global policy seed. Public screenshot/visual coverage, approved Market Reference, independent security review, rollback and live acceptance remain incomplete.

Production boundary:
- Public/auth source: NO CHANGE.
- Worker version/traffic: NO CHANGE.
- Production D1 schema/data: NO CHANGE.
- Owner/Admin/Member records and sessions: NO CHANGE.
- Balances, ledger, rounds and settlements: NO CHANGE.
- Secrets, bindings, domain and routes: NO CHANGE.
- No production DDL, DML, migration, provisioning or deployment.

## Next exact action

Poll Biner CI #3676 and restored-D1 workflow #589 for exact candidate HEAD `4b7f0de006789090d0c7df4cf54442cda3c1254f`. If either fails, inspect its exact failed step and make the smallest regression correction on the existing PR branch. If both pass, record exact-head acceptance and continue Gate 0 with the remaining public screenshot, Market Reference, independent review and rollback evidence.
