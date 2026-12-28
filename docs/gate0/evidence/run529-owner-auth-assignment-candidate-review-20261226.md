# Run 529 — Owner/Auth Generation and Admin–Member Assignment Candidate Review

**Timestamp:** 2026-12-26T17:28:36+07:00 (Asia/Jakarta)  
**Task ID:** G0-529-OWNER-AUTH-GENERATION-AND-ADMIN-ASSIGNMENT-CANDIDATE-REVIEW-001  
**Mode:** Read-only production inspection + isolated QA evidence review

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity: `unzip -t` PASS; no corrupt entries.
- Active README and required 00_PANDUAN documents were reopened. BOS amendments dated 15 and 19 December remain controlling only for their explicit scope.

## Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Existing audit branch: `audit/gate0-v11`
- Audit branch HEAD before this run: `87ca4a84b17c2202d5c8b719fbaaea8ddc241767`
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 version: `production`; 24 application tables; latest applied migration ID 28, `0028_winrate_multiplier_contract.sql`.

## PR #170 candidate and QA evidence

- PR: [#170](https://github.com/aryaandrayugabali01-hue/bin/pull/170)
- Candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`
- Exact HEAD: `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`; base main SHA `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Status: OPEN, Draft, unmerged; 47 changed files, 75 commits, 4,556 additions, 344 deletions.
- Formal review submissions: 0; requested reviewers: 0.

Exact-head validation:
- Biner CI run #3471, run ID `51903312911`: SUCCESS.
- `npm run check && npm test`: 485 total, 484 passed, 0 failed, 1 skipped.
- Full migration history applied to isolated local D1; source packing and validation passed.
- Worker deployment job: SKIPPED.

Restored-production-snapshot QA:
- Restore run #518, run ID `51903304765`: SUCCESS.
- Exported production D1 read-only and verified source snapshot at migration 0028.
- Snapshot restoration, candidate migrations, restored-clone integrity/policy checks and exact candidate tests ran on isolated local D1.
- Tests: 485 passed, 0 failed, 0 skipped.
- Temporary snapshot files and local D1 state were removed by workflow cleanup.
- No production migration or Worker deployment occurred.

The current audit branch HEAD before this run also has Biner CI #3662, run ID `51932016493`, SUCCESS: `npm run check && npm test`, 435 passed, 0 failed, 0 skipped; deploy job SKIPPED.

## Targeted candidate source review

Candidate source references:
- `src/index.js`, blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f`.
- `src/admin-member-assignment.js`, blob `e4f017634ef3ab02636830cec68c31334ea61197`.
- `migrations/0035_auth_session_generation.sql`, blob `061cfff83ca13d0d7cd4a6cffd419debf5dc4afc`.
- `migrations/0039_admin_user_assignments.sql`, blob `ceb71b2ae8fe001f963004f9e98388ff211d12a2`.
- `scripts/check-owner-secrets.mjs`, blob `60a4f9e37a17ab48a0c64ba835717b39640646e4`.
- `tests/admin-assignment-restored-d1-http.integration.test.mjs`, blob `505fc2dc3af796fb14e25bca0de54ad035607dc7`.

Observed controls:
1. Session resolver selects role-specific cookies and requires session `auth_epoch` to match `users.auth_epoch`; Owner resolution additionally requires the singleton `owner_guard` relation and exactly one Owner.
2. Owner first-claim bootstrap is gated by a 256-bit hexadecimal bootstrap key, dual IP/user rate limiting, Member/Owner session context and atomic singleton guard/role/session/audit writes. Owner login/recovery after first claim requires the direct `OWNER_USERNAME` + `OWNER_PASSWORD` pair; bootstrap key alone is not a continuing recovery credential.
3. Admin list/claim/status handlers derive the acting Admin from the server session. Claim SQL checks the active Admin and session generation; assignment is exclusive per Member. Status operations require an active assignment and increment Member `auth_epoch` before session revocation.
4. Owner Admin lifecycle checks the current guarded Owner actor and session generation. Permanent Admin disable releases assignments and records audit events; assignment history is protected by migration triggers.
5. The restored-D1 HTTP test covers anonymous/Member-cookie rejection on Admin routes, Admin A/B assignment isolation, idempotent claim, foreign `user_id` tampering, invalid/unassigned status rejection, freeze/reactivate session revocation and a single assignment audit row.
6. Targeted source inspection found no direct bypass in the inspected paths. This is a bounded technical review, not the required independent security review.

## Fresh production D1 read-only snapshot

Cloudflare D1 queries were SELECT-only. Each successful query returned `rows_written=0`, `changed_db=false`, and `changes=0`.

- Applied migrations end at ID 28.
- User aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `owner_guard` table exists but has 0 rows.
- `admin_user_assignments` table is absent.
- `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_policy_audit` each have 0 rows.
- Legacy `wallets` has 18 rows; legacy `ledger` has 0 rows.
- `koin_policy_control` exists with `is_paused=0`; Global policy-version and Global policy-audit counts are both 0.
- Live `koin_round_validate_stake_bounds` permits up to 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- Production table CHECK constraints still include `BATCH_QUOTA` compatibility in `koin_policy_versions` and `koin_rounds`; the active round insert trigger rejects non-PROBABILITY rounds, but the historical batch table is not fully retired.
- Production `koin_rounds.symbol` CHECK still contains six legacy `.vxc` symbols; this does not establish the required visual-only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD Market Reference mapping.

Cloudflare Worker secret-binding names only:
- Present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Missing: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- Secret values were not requested or read.

## Gate 0 conclusion

**NO-GO remains.** PR #170 is useful isolated QA evidence, but its production-facing changes are not merged or deployed and it has no independent formal security review. Production D1/Worker parity, Owner bootstrap configuration, Admin–Member assignment, the 50,000 Koin cap, full BATCH_QUOTA write retirement, approved Market Reference, complete public screenshot/visual baseline, safe rollback and live acceptance remain unresolved.

Production boundary for this run:
- Public/auth source: NO CHANGE.
- Production Worker/version/traffic: NO CHANGE.
- Production D1/schema/data: NO CHANGE.
- Balances, ledger, rounds, settlements, users and Owner records: NO CHANGE.
- Secrets, bindings, domain and routes: NO CHANGE.
- No DDL, DML, migration, provisioning or deployment.
