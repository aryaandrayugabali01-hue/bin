# Run 602 — Candidate migration chain and rollback change-control audit

**Timestamp:** 2026-12-29T13:27:31+07:00 (Asia/Jakarta)  
**Task ID:** `G0-602-CANDIDATE-MIGRATION-CHAIN-AND-ROLLBACK-CHANGE-CONTROL-AUDIT-001`  
**Mode:** GitHub/Cloudflare read-only inspection; D1 SELECT-only; QA evidence read-only.

## 1. Authority and repository identity

- Reopened Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: PASS; 65 entries; MANIFEST covers 64 files.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `8885a290417e85fba9ff8075afa559a709c1e68f`.
- PR #170 current metadata: OPEN / DRAFT / UNMERGED; base SHA `242fe22363af465aa926dbb27acfd1e89f68d711`; exact head SHA `53d836b6ba83bbe3d2448acc247f0fab680fc382`. PR body contains historical candidate SHA text; current PR metadata is used for this run.
- Formal PR review submissions: 0. Requested reviewers: none.

## 2. Fresh production identity and D1 snapshot

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Cloudflare versions API: 89 total versions; latest is v89, created `2026-12-15T04:30:15.055542Z`.
- Deployments API: 90 total deployments; latest deployment is v89 at 100%, created `2026-12-15T04:30:16.168586Z`.
- No candidate Worker version for PR #170 head `53d836b6...` is present in the current Worker version history. A schema-aware candidate rollback version has not yet been published to production.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- `d1_migrations`: 28 applied rows; latest `0028_winrate_multiplier_contract.sql`. Pending repository migrations begin at 0029.
- User aggregate: admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0.
- `owner_guard` table exists with 0 rows. `admin_user_assignments` table absent. `users.auth_epoch` and `sessions.auth_epoch` absent.
- Global policy rows=0; Koin accounts=0; Admin operations=0; Koin ledger=0; Koin rounds=0; Koin policy audit=0; legacy policy batches=0.
- Production stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- Production batch-retirement insert/update/delete trigger count=0.
- D1 Time Travel bookmark GET succeeds. No production restore was performed.

## 3. Candidate migration chain — exact repository files

The ordered repository migration set after production migration 0028 is:

1. `0029_global_winrate_requires_explicit_admin_configuration.sql`
2. `0030_koin_canonical_market_reference_symbols.sql`
3. `0031_seed_global_winrate_50.sql`
4. `0032_koin_max_stake_50000.sql`
5. `0033_retire_batch_policy_writes.sql`
6. `0035_auth_session_generation.sql`
7. `0039_admin_user_assignments.sql`
8. `0040_retire_batch_quota_write_paths.sql`

There are no migration files numbered 0034 or 0036–0038 in the current main/PR #170 migration directory. The restore verifier compares the full sorted migration file set to `d1_migrations` and explicitly requires 0031, 0032, 0033, 0035, 0039 and 0040.

### Migration effects

- 0031: seeds an audited Global 50.00% PROBABILITY policy only when an ACTIVE Admin exists and no Global policy exists. Main's current 0031 allows Admin or Owner as actor; PR #170 candidate changes the actor selector to active Admin only. Candidate behavior matches the Admin-controlled Winrate contract.
- 0032: replaces the new-round stake-bound trigger with 100.00–50,000.00 Koin (10,000–5,000,000 cents); historical rounds are not rewritten.
- 0033: adds policy distribution and batch INSERT/UPDATE retirement guards.
- 0035: adds `auth_epoch` to users and sessions.
- 0039: creates exclusive Admin–Member assignments, claim/release constraints, and assignment enforcement on Admin Koin operations and Per User policy changes.
- 0040: completes BATCH_QUOTA retirement for policy/round INSERT and UPDATE and batch INSERT/UPDATE/DELETE; legacy batch rows and old BATCH_QUOTA policy rows are retained as immutable history.

### Global seed ordering

The current production snapshot has no active Admin. Therefore migration 0031 can be recorded without inserting the Global policy. Candidate `src/index.js` contains an idempotent seed retry in the Owner → first Admin provisioning path (around lines 1198–1205). `scripts/run-g0-537-qa-acceptance.mjs` verifies Owner direct login, manual Admin creation, exactly one Global policy at 50.00% PROBABILITY, Admin as actor, and one immutable audit event (around lines 217–285). Exact G0-537 QA run #34 passed on disposable local D1. This is QA evidence only; production Owner/Admin provisioning remains absent.

## 4. Exact-head QA and restore evidence

- PR #170 Biner CI run #4835 / GitHub run ID `52442047686`: SUCCESS on exact candidate head `53d836b6...`; source and regression validation passed.
- Production snapshot restore run #957 / GitHub run ID `52442043939`: SUCCESS on the same exact candidate head. Production export was read-only; snapshot verified as migration 0028; restore, candidate migrations, integrity/foreign-key/migration/Global-policy checks and tests ran on isolated local D1; ephemeral snapshot files were removed.
- G0-537 Owner/Admin/Global 50 QA run #34 / GitHub run ID `52442043940`: SUCCESS on disposable local D1.
- The restored-D1 verifier checks the exact current migration set, schema, 50,000 cap, batch retirement and Global policy state. If an ACTIVE Admin exists, it requires the approved Global seed and audit; if no active Admin exists, it reports no active Admin actor and leaves Global unconfigured until Admin provisioning.
- No QA workflow deployed the Worker or mutated production D1.

## 5. Worker compatibility and rollback change control

- Candidate rollback compatibility test exercises schema stages 0035, 0039 and 0040. It expects Admin/Koin APIs fail closed at 0035; Admin authorization becomes available after 0039 while Koin remains closed; full Koin contract becomes available after 0040.
- The same test documents that Worker v89 is not a safe rollback target after 0035/0039 because it lacks auth-generation and Admin–Member assignment enforcement. The schema-aware candidate Worker is the intended application rollback target.
- Current Cloudflare version history contains v89 as the latest deployed version and no PR #170 candidate version. The candidate rollback target therefore does not yet have a production version ID.
- Candidate `.github/workflows/deploy.yml` gates production release on explicit workflow-dispatch approvals, exact audit HEAD, Gate 0 GO, backup/restore evidence and worker rollback evidence. Its order is Owner preflight → dependency install → schema-aware Worker deploy → remote D1 migrations. The workflow has no explicit `wrangler rollback` step and no post-deployment smoke-test step.
- The separate production-snapshot restore workflow is read-only against production and restores only into isolated local D1; it is not a production rollback rehearsal.
- Cloudflare's current documentation states that D1 migration apply captures a backup and rolls back a failed migration while retaining earlier successful migrations: https://developers.cloudflare.com/d1/cli-commands/ (last updated 2026-12-08).
- Cloudflare Worker rollback creates a new deployment at 100% traffic but does not roll back connected D1 resources; old code can fail against a changed schema: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (last updated 2026-11-19).
- Worker versions are retained among the 100 most recent; versions older than 30 days may be deleted: https://developers.cloudflare.com/workers/versions-and-deployments/ (last updated 2026-11-28).

## 6. Owner authentication preflight — names only

Cloudflare Worker secret metadata returned these names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No secret values were retrieved.

Candidate `scripts/check-owner-secrets.mjs` requires one of:
- direct credentials: `OWNER_USERNAME` + `OWNER_PASSWORD`; or
- first-claim bootstrap: `BINER_BOOTSTRAP_KEY` while no Owner exists.

All three Owner secret names are absent. Production Owner count=0 and owner_guard rows=0. The preflight would return `OWNER_AUTH_MODE_NOT_CONFIGURED` and fail release readiness. This is a concrete production blocker; no secrets were added or changed.

## 7. Gate 0 disposition and production impact

**Gate 0: NO-GO.**

Critical unresolved items:
- Owner auth mode not configured in production; Owner/Admin provisioning and assignment state absent.
- D1 remains at 0028; stake cap, Global seed, canonical market symbols, auth generation, assignments and complete batch retirement are not live.
- Candidate schema-aware Worker has not been published as a Cloudflare version; actual production rollback target and post-deployment smoke/rollback evidence are not yet available.
- PR #170 remains Draft/unmerged with zero formal reviews; independent security review is outstanding.
- Public baseline, market and remaining Gate 0 evidence still require final acceptance.

All production D1 inspection was SELECT-only. `rows_written=0`; `changed_db=false`. No public/auth page, Worker, D1, secret, binding, user, balance, ledger, round, settlement, domain or traffic was changed.

**Next exact task:** `G0-603-OWNER-AUTH-PREFLIGHT-AND-SCHEMA-AWARE-ROLLBACK-ACCEPTANCE-001`.
