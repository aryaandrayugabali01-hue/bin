Run 494 restore rehearsal trigger — 2026-12-25T10:36+07:00 Asia/Jakarta.
This push intentionally triggers the existing Gate 0 restore workflow on audit/gate0-v11. Expected execution: read-only export of existing production D1; restore only into isolated local D1; apply current main migrations; verify integrity, foreign keys, Global 50.00%, 50,000.00 Koin cap, PROBABILITY-only and canonical symbol contract; run source packing, npm run check and npm test; remove temporary snapshot files. No production D1 writes, migrations, Worker deployment, provisioning, balance/ledger/round/settlement changes, or public/auth changes are authorized by this trigger.

Run 502 exact audit-head security/restore verification trigger — 2026-12-25T16:02+07:00 Asia/Jakarta.
Audit branch pre-trigger HEAD: 2a132730b1ea05aa9723095db3f74dfb9900f38f
Changes included in this exact-head run:
- Biner CI push trigger enabled for audit/gate0-v11.
- Production deploy workflow uses a non-secret token-presence boolean at job scope; actual Cloudflare token is step-scoped to preflight, Worker deploy and D1 migration.
- Snapshot restore workflow has no job-level Cloudflare token; the actual token exists only in the read-only production snapshot export step.
- Regression tests assert dependency installation cannot inherit Cloudflare credentials in either workflow.
Required checks: exact audit branch npm run source:pack, npm run check, npm test; current-main read-only production D1 export; isolated local restore and migrations; integrity/foreign-key/policy verification; full source/regression suite.
Production boundary: no production Worker deploy, D1 writes/migrations, secrets changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth changes. QA evidence only.
