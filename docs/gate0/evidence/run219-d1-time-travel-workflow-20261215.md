# Run 219 — D1 Time Travel bookmark and restore workflow

**Captured:** 2026-12-15T22:07:31+07:00 (Asia/Jakarta).  
**Mode:** metadata GET only; no export, restore, DDL, DML or production change.

## D1 Time Travel

- Production database `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`.
- Cloudflare Time Travel GET bookmark succeeded. Current bookmark: `00000376-00000000-00005142-c016e60f32a86c144ff5565877e7061e`.
- Official Cloudflare docs (updated Dec 8, 2026) state Time Travel is always enabled; retention is 7 days on Workers Free / 30 days on Workers Paid. Restore overwrites the database in place and cancels in-flight queries/transactions.
- Bookmark retrieval proves a restore point is available; it does not prove a restore operation or local recovery.

## Existing GitHub restore workflow

File: `.github/workflows/biner-gate0-production-restore.yml` on main.

- Trigger: `workflow_dispatch` only; workflow has no input parameters.
- Uses secret names `CLOUDFLARE_API_TOKEN`, fallback `CF_API_TOKEN` / `CLOUDFLARE_TOKEN`; values were not read.
- Exports remote production D1 to ephemeral runner storage with `wrangler d1 export biner-db --remote`.
- Imports that SQL dump into isolated local D1, applies current main migrations, exports the local clone, runs `scripts/verify-restored-production-d1.mjs`, `npm run source:pack`, `npm run check`, `npm test`, then removes the dump files.
- It does not restore over production; the only restore target is local D1.

## Execution boundary

- The connected GitHub app exposes GET/read actions but no workflow-dispatch action. The workflow was not dispatched.
- Cloudflare's official export documentation says an in-progress D1 export blocks other database requests until the export completes or cancels. The workflow therefore has a production availability impact even though its export is read-only.
- No production export, D1 lock, local restore, or migration execution occurred in this run.

**Gate 0 recovery status: PARTIAL / NO-GO.** The Time Travel bookmark and local-only restore workflow exist, but an actual isolated restore acceptance run remains unverified.
