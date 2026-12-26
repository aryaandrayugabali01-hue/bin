BINER Gate 0 exact-head restored-D1 and rollback rehearsal trigger — Run 542, 2026-12-27T05:29:00+07:00 Asia/Jakarta.
Task: G0-542-EXACT-HEAD-RESTORE-AND-WORKFLOW-SECRET-ISOLATION-001.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
Candidate HEAD before trigger: 8bb41058913f17ca8e635017a09bb23423840a98.

Reason: Biner CI #52011778494 completed SUCCESS on the exact candidate HEAD. The candidate workflow now scopes CLOUDFLARE_API_TOKEN only to the read-only production snapshot export step. tests/production-backup-restore-workflow.test.mjs asserts no Cloudflare credential assignment at job scope, no credential inheritance by dependency installation, and token availability only in the export step.

Required proof:
1. Export production D1 through the read-only Cloudflare export API.
2. Verify the exported snapshot is exactly migration 0028 before any local migration.
3. Restore only into ephemeral local D1; apply exact candidate migrations locally.
4. Verify SQLite integrity, foreign keys, migration history, Global 50.00% seed contract, Owner bootstrap, Admin–Member assignment isolation, auth_epoch/session generation, batch INSERT/UPDATE retirement and v89 rollback incompatibility.
5. Run source:pack, npm run check, npm test, and restored-D1 HTTP integration against the exact triggering commit.
6. Confirm snapshot export token is absent from install, verifier, local restore, and test steps; ephemeral SQL and Wrangler state are removed.

Production boundary: read-only snapshot export only. No production D1 writes/migrations, Worker deployment, traffic shift, secrets/bindings changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth source changes. All migrations, fixtures and HTTP tests run only against isolated local D1.