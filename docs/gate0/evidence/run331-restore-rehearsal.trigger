Run 494 restore rehearsal trigger — 2026-12-25T10:36+07:00 Asia/Jakarta.
This push intentionally triggers the existing Gate 0 restore workflow on audit/gate0-v11. Expected execution: read-only export of existing production D1; restore only into isolated local D1; apply current main migrations; verify integrity, foreign keys, Global 50.00%, 50,000.00 Koin cap, PROBABILITY-only and canonical symbol contract; run source packing, npm run check, and npm test; remove temporary snapshot files. No production D1 writes, migrations, Worker deployment, provisioning, balance/ledger/round/settlement changes, or public/auth changes are authorized by this trigger.

Run 502 exact audit-head security/restore verification trigger — 2026-12-25T16:02+07:00 Asia/Jakarta.
Audit branch pre-trigger HEAD: 2a132730b1ea05aa9723095db3f74dfb9900f38f
Changes included in this exact-head run:
- Biner CI push trigger enabled for audit/gate0-v11.
- Production deploy workflow uses a non-secret token-presence boolean at job scope; actual Cloudflare token is step-scoped to preflight, Worker deploy and D1 migration.
- Snapshot restore workflow has no job-level Cloudflare token; the actual token exists only in the read-only production snapshot export step.
- Regression tests assert dependency installation cannot inherit Cloudflare credentials in either workflow.
Required checks: exact audit branch npm run source:pack, npm run check, npm test; current-main read-only production D1 export; isolated local restore and migrations; integrity/foreign-key/policy verification; full source/regression suite.
Production boundary: no production Worker deploy, D1 writes/migrations, secrets changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth changes. QA evidence only.

Run 592 restore rehearsal trigger — 2026-12-29T02:30+07:00 Asia/Jakarta.
Audit branch HEAD before trigger: 467754531bc786e36bd81279c7d9d9f65cbd1e42.
Current main: 242fe22363af465aa926dbb27acfd1e89f68d711.
Production D1 preflight: biner-db / 25ca82bc-ff0a-48ef-8a53-71cfa9832485, latest applied migration 0028. The existing workflow must export production D1 read-only, restore only into isolated local D1, apply current main migrations, verify integrity/foreign keys/Global 50.00%/50,000.00 Koin/PROBABILITY-only/canonical symbols, run source packing, npm run check and npm test, and delete ephemeral snapshot files.
No production Worker deployment, D1 writes or migrations, secrets changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth changes are authorized.

## Run 657 restore rehearsal trigger — 2026-12-31T09:29:37+07:00 Asia/Jakarta

Audit branch pre-trigger HEAD: d97a367824fb63865d3e14f1a93c4c63b75a0cb5.
This update intentionally triggers the existing BINER Gate 0 Production Snapshot Restore workflow through its configured push path on audit/gate0-v11. Required execution: read-only export of production biner-db; verify migration 0028 snapshot; restore and apply current candidate migrations only in isolated local D1; verify integrity, foreign keys, Global 50.00% Koin cap, PROBABILITY-only and canonical symbols; run source packing, npm run check and npm test; remove ephemeral snapshot files. No production D1 writes/migrations, Worker deployment, secret changes, provisioning, balance/ledger/round/settlement mutation or public/auth source change is authorized by this trigger.

Run 671/672 exact main-restore retry — 2026-12-31T23:39:19+07:00 Asia/Jakarta.
This push intentionally triggers the existing workflow from main at .github/workflows/biner-gate0-production-restore.yml. It checks out current main ebcc6e2c430c268e30fb44556391907f58cd8e6b, exports production D1 read-only, restores only into isolated local D1, applies current main migrations through 0033, verifies integrity/foreign keys and the 50,000.00 Koin/Global 50.00%/PROBABILITY/canonical-symbol contract, then runs source packing, npm run check and npm test. The Cloudflare token is step-scoped to read-only export; local restore steps receive empty token variables. No production D1 writes, migrations, Worker deployment, provisioning, balance/ledger/round/settlement changes, or public/auth changes are authorized by this trigger.


## Run G0-R696 restore rehearsal trigger — 2027-01-02T00:38+07:00 Asia/Jakarta

Audit branch pre-trigger HEAD: c2cb205b47a0502f54241e1ebb905f3e243705a3
Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab

This push intentionally triggers the existing `BINER Gate 0 Production Snapshot Restore` workflow on `audit/gate0-v11`. Expected execution: read-only export of production `biner-db`; restore only into isolated local D1; apply current-main migrations through 0033; verify SQLite integrity, foreign keys, Global Winrate seed semantics, 50,000.00 Koin cap, PROBABILITY-only and canonical symbols; run source packing, `npm run check`, and `npm test`; remove ephemeral snapshot files.

Production D1 is read-only. No production migration/write, Worker deployment, secret/binding change, provisioning, balance/ledger/round/settlement mutation, or public/auth change is authorized by this trigger.

## G0-R700 — production snapshot export and isolated restore rehearsal
Timestamp: 2027-01-02T04:30:20+07:00 Asia/Jakarta
Audit branch pre-trigger HEAD: c979c582c47375a7e20e17add35c5181704e88ea
Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab
Production D1: biner-db / 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028; current Time Travel bookmark 000003e6-00000002-00005153-d7e304b92767bc07bab53d411598f2a3.
Cloudflare API export completed read-only at the current bookmark. Download to the execution container was blocked by DNS resolution, so local restore is not yet verified. This trigger reruns the existing GitHub Actions workflow, which exports production D1 read-only using the repository's existing Cloudflare token, restores only into ephemeral local D1, applies current main migrations, verifies integrity/foreign keys/Global 50.00%/50,000.00 Koin/PROBABILITY/canonical symbols, runs source packing/check/tests, and deletes ephemeral snapshot files.
No production D1 writes/migrations, Worker deployment, secret/binding changes, provisioning, balance/ledger/round/settlement mutations, or public/auth changes are authorized.
