# Run 562 CI validation — 440/440 tests passed

**Timestamp:** 2026-12-27T23:30:23+07:00 (Asia/Jakarta)  
**Workflow:** Biner CI run #4425  
**Run ID:** 52137628544  
**Commit:** `790ec5ae5b940e847770f13ce6d39fa9405e0a30`  
**Branch:** `audit/gate0-v11`  
**Workflow URL:** https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52137628544  
**Job ID:** `161218918357`

## Result

- `npm run source:pack`: PASS.
- `npm install --no-audit --no-fund`: PASS.
- `npm run db:local`: PASS; full migration history applied to the isolated CI-local D1 database.
- `npm run check`: PASS.
- `npm test`: PASS; 440 tests, 440 passed, 0 failed, 0 skipped; duration 118,234 ms.
- Validation job: SUCCESS.
- Production deploy job: SKIPPED. Workflow deploy condition requires `workflow_dispatch`, `refs/heads/main`, and all explicit release/D1/Worker approvals set to YES. This run was a push to `audit/gate0-v11`, so no production deployment path ran.

## Safety

The workflow used the isolated local D1 migration database. Production Worker, production D1, bindings, secrets, domain, balances, ledger, rounds, settlements and users were not changed. This CI success validates the current audit-branch source/tests; it does not close production parity, Owner/bootstrap, public baseline, market freshness, backup/restore or live acceptance blockers.
