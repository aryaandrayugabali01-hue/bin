# Run 300 — Owner bootstrap production readiness

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Owner authentication preflight
- scripts/check-owner-secrets.mjs blob 1bacdec90e9d001280298ab44965fdb04f8ed52e defines the only accepted secret names: OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY. It reads Worker secret metadata only (name/type), never secret values.
- The D1 state query is a fixed SELECT for owner_count, owner_guard_count, active_owner_count and guard_match_count. The script requires exactly one result row and rows_written===0, then validates singleton consistency.
- Auth mode rules: paired OWNER_USERNAME+OWNER_PASSWORD is valid both before and after initialization; BINER_BOOTSTRAP_KEY is valid only when owner_count=0; once an Owner exists, direct credentials are required for future login/recovery. Partial pairs, invalid secret_text types, disabled Owner or inconsistent guard state fail closed.
- Current production binding names do not include any of the three Owner names; current D1 Owner/guard/active/match counts are all zero. The preflight would therefore fail with OWNER_AUTH_MODE_NOT_CONFIGURED.

## Bootstrap route
- src/index.js blob 703d651298f3c33f82819ee94c4afff0263de876 lines 820–915: bootstrap requires OWNER_USERNAME and OWNER_PASSWORD to be either both configured or both absent; otherwise 503.
- If direct credentials exist, the route rejects bootstrap and requires the separate Owner login. Without them, BINER_BOOTSTRAP_KEY must be 32 random bytes represented by 64 hexadecimal characters, checked constant-time against the supplied body key.
- First claim is allowed only to the authenticated Member session while no Owner exists. A single DB batch inserts owner_guard, promotes that same active user to Owner, creates the Owner session, writes audit, and deletes the Member session. Once an Owner exists, only the guard-matched Owner can recover a session; no second Owner can be created.
- Bootstrap also applies dual IP/user rate limits and fails closed on singleton drift.

## Production release gate
- .github/workflows/deploy.yml blob c9a38807d3f474a11d7d1ed832dda6cced61f0e8: production release is workflow_dispatch-only with required release_authorized=YES, approve_d1_migrations=YES and approve_worker_deploy=YES inputs.
- Before migration/deploy, the workflow verifies the exact audit/gate0-v11 HEAD, GATE0_DECISION: GO, BACKUP_RESTORE_VERIFIED: PASS and WORKER_ROLLBACK_VERIFIED: PASS, then runs scripts/check-owner-secrets.mjs. Pending migrations and Worker deploy run only when a supported Cloudflare API token is present; otherwise both are skipped.
- Existing biner-gate0-production-restore.yml is also workflow_dispatch-only and restores a read-only production export into isolated local D1. It has not been dispatched; the schema-only export attempted in this run could not be downloaded for local restore.

## Decision
- Owner bootstrap code and release preflight ordering are source/test verified, but production Owner readiness is **NO-GO** because all three Owner secret bindings are absent and no Owner/guard exists in production.
- No secret was created/changed; no Owner was provisioned; no session/user/D1/Worker/public page was changed. No production migration or deployment occurred.