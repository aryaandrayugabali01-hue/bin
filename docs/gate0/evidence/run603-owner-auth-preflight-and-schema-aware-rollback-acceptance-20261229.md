# Run 603 — Owner Auth Preflight and Schema-Aware Rollback Acceptance

**Timestamp:** 2026-12-29T14:26:39.498+07:00 Asia/Jakarta  
**Mode:** Production inspection read-only; candidate validation on isolated QA only.

## 1. Authority and repository identity

- Authoritative Library package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: PASS; 65 archive entries; 64/64 manifest entries verified.
- GitHub repository: `aryaandrayugabali01-hue/bin` (private; connected account has admin/push permission).
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch HEAD at start of this run: `28307b642f6a0eb37c7db161faaa3670f3b4a68d`.
- PR #170: OPEN, DRAFT, UNMERGED; head `53d836b6ba83bbe3d2448acc247f0fab680fc382`; base main `242fe22363af465aa926dbb27acfd1e89f68d711`.

## 2. Cloudflare deployed identity

Read-only Cloudflare API and Worker architecture inspection:

- Worker: `biner`.
- Active version: 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Version inventory: 89 versions; deployment inventory: 90 deployments. Latest version 89 was created `2026-12-15T04:30:15.055542Z`; no candidate version corresponding to PR #170 head exists in the current version inventory.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron: `* * * * *`.
- D1 Time Travel bookmark GET succeeded. No production restore was executed.
- Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not requested or read.

## 3. Fresh production D1 findings

D1 Studio read-only inspection at approximately `2026-12-29T14:26:39+07:00`:

- 24 application tables visible.
- Latest applied migration: 0028 `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- User aggregates: Admin/CLOSED=1; Member/ACTIVE=4; Member/CLOSED=11; Owner=0.
- `owner_guard` table exists and contains 0 rows.
- `admin_user_assignments` table is absent; `koin_admin_operations` exists with 0 rows.
- `users` has no `auth_epoch`; `sessions` has only `token_hash`, `user_id`, `expires_at`, `created_at` and no `auth_epoch` or `revoked_at`.
- Koin accounts=0; Koin admin operations=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0; legacy policy batches=0.
- `koin_policy_control` has one singleton row with `is_paused=0`; `system_control` also has one legacy row.
- The live stake trigger still permits 10,000,000 cents (100,000.00 Koin); candidate migration 0032 changes the ceiling to 5,000,000 cents (50,000.00 Koin).
- The legacy batch table currently has only `koin_policy_batches_no_delete`; it has no INSERT or UPDATE retirement trigger.
- Existing 0028 triggers already enforce PROBABILITY on new policy and round inserts. The batch policy/round legacy columns and CHECK constraints remain. Main `src/koin-engine.js` has no active `BATCH_QUOTA` implementation; policy resolution returns `PROBABILITY`, and `GET /api/admin/koin/batches` returns HTTP 410. Candidate 0040 adds policy/round UPDATE guards, batch INSERT/UPDATE/DELETE retirement, and legacy batch immutability.

All D1 statements were SELECT/PRAGMA only. D1 Studio reported `rowsWritten=0` for every query.

## 4. Owner authentication preflight

Candidate `scripts/check-owner-secrets.mjs` requires either:

1. `OWNER_USERNAME` + `OWNER_PASSWORD` direct credentials; or
2. `BINER_BOOTSTRAP_KEY` for first Owner claim while no Owner exists.

Production metadata has none of those three Owner secret names. Production Owner count is 0 and `owner_guard` count is 0. Therefore the exact candidate resolver state is `OWNER_AUTH_MODE_NOT_CONFIGURED`; release Owner preflight fails closed.

No secret values were read, generated, added, changed, or logged. No Owner or Admin was provisioned.

A non-functional comment in the candidate script says D1 0028 predates `owner_guard`; fresh production schema shows the table already exists at migration 0028. The code itself probes `sqlite_master` before querying the table, so the stale comment does not alter current behavior.

## 5. Candidate CI, restore and review status

All three exact-head candidate workflows completed SUCCESS on PR #170 head `53d836b6ba83bbe3d2448acc247f0fab680fc382`:

- Biner CI #4835 / run `52442047686`: SUCCESS.
- Production snapshot restore #957 / run `52442043939`: SUCCESS.
- G0-537 Owner/Admin/Global 50 QA #34 / run `52442043940`: SUCCESS.

Audit branch CI #4866 / run `52465222587` completed SUCCESS on exact audit HEAD `28307b642f6a0eb37c7db161faaa3670f3b4a68d`.

PR #170 has 0 formal review submissions and 0 requested reviewers. It remains Draft and unmerged. QA success does not constitute independent security approval or production acceptance.

## 6. Rollback change-control

Candidate `.github/workflows/deploy.yml`:

- Requires explicit workflow-dispatch approval fields and exact Gate 0 GO/evidence.
- Runs Owner authentication preflight before release work.
- Deploys the schema-aware Worker before applying remote D1 migrations.
- Contains no explicit `wrangler rollback` command and no post-deployment smoke-test step.
- Candidate Worker has not been uploaded as a Cloudflare version; production remains v89.

Cloudflare's current documentation says Worker rollback creates a new 100%-traffic deployment but does not revert connected D1 resources; older Worker code can fail against a changed schema. This confirms v89 is not a safe rollback target after migrations 0035/0039/0040. The intended rollback target must be a schema-aware Worker that has passed the exact post-migration compatibility rehearsal.

Sources:
- https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (last updated 2026-11-19)
- https://developers.cloudflare.com/workers/versions-and-deployments/ (last updated 2026-11-28)
- https://developers.cloudflare.com/d1/reference/migrations/ (last updated 2026-12-08)

## 7. Gate 0 decision and production impact

**GATE0_DECISION: NO-GO.**

Critical open items:

- Owner auth mode is not configured in production; Owner count and Owner guard are empty.
- No active Admin exists, so migration 0031 cannot create the Admin-attributed Global 50.00% seed.
- Production D1 remains at 0028; cap 50,000, auth generation, Admin–Member assignment and complete batch retirement are not live.
- Schema-aware candidate Worker is not present in Cloudflare version history; no production rollback target or post-deployment smoke evidence exists.
- PR #170 has no independent formal review and remains Draft/unmerged.
- Market, public baseline refresh and remaining live acceptance evidence remain open.

Production impact: no public/auth page, Worker version/deployment/traffic, D1 schema/data, secrets, bindings, user, balance, ledger, round or settlement was changed. No migration, provisioning, backup restore or production deployment was performed.
