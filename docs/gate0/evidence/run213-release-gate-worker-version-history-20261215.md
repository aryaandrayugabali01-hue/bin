# Run 213 — production release gate and Worker rollback inventory

**Timestamp:** 2026-12-15T18:45:28+07:00  
**Main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.  
**Worker:** `biner`, active v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.

## Release workflow evidence

`.github/workflows/deploy.yml` on main:
- CI validates source packing, dependency install, full local D1 migrations, `npm run check`, and `npm test`.
- Production deployment is only a `workflow_dispatch` on `main`, with explicit inputs `release_authorized=YES`, `approve_d1_migrations=YES`, and `approve_worker_deploy=YES`.
- The deploy job checks the exact current `audit/gate0-v11` commit and requires `GATE0_DECISION: GO`, a backup/restore evidence file containing `BACKUP_RESTORE_VERIFIED: PASS`, a Worker rollback evidence file containing `WORKER_ROLLBACK_VERIFIED: PASS`, and a non-empty change reference.
- Only after these checks does it run `npm run db:remote` and `npm run deploy`. The PR CI deploy job is skipped.
- Workflow uses secret names `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN`; values were not read.

## Cloudflare version/deployment history

Read-only Cloudflare API inspection:
- 90 deployments and 89 retained versions are listed for Worker `biner`.
- Active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` routes 100% to v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Previous version v88 `e24e7101-f494-4947-844a-e8c5a5b2721d` and earlier versions are retained.

## Rollback conclusion

- A prior version target is available in Cloudflare's retained version history.
- No repository rollback workflow/script or completed rollback rehearsal was found in the current main code search.
- Retained versions alone do not prove that rollback has been rehearsed or that D1 schema rollback is safe. `WORKER_ROLLBACK_VERIFIED: PASS` remains absent; D1 backup/restore verification also remains outstanding.
- **Release readiness: NO-GO.** No deployment, version change, D1 write/migration, backup restore or rollback action was performed.
