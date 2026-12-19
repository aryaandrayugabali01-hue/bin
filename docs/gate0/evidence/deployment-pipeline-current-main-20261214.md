# BINER Deployment Pipeline Evidence — 2026-12-14

**Timestamp checked:** 2026-12-14T22:37:18+07:00 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main:** `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`  
**Worker target:** `biner` (source configuration in `wrangler.jsonc`)  
**Domain:** `https://biner.my.id`

## Current main workflow

- Main commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660` was created at `2026-12-14T07:48:22Z`.
- GitHub Actions run #886 / `49238363888` completed SUCCESS at `2026-12-14T07:48:25Z`.
- Validation job passed: source pack, `npm run check`, `npm test` 292/292 PASS.
- The path classifier resolved `runtime_changed=false`; the `Deploy existing BINER Worker` job was SKIPPED. Therefore this main commit did not upload a Worker version through this workflow.
- The commit changed `.github/workflows/deploy.yml` and a deploy-path-filter test; it was a workflow/test-only change.

## Historical upload visible in the latest main workflow history

- Main workflow run #667 / `49041397913`, commit `109877939349191b5951fd765bf57c581642762e`, completed with validation and deployment jobs SUCCESS.
- Wrangler output: `Uploaded biner`; Worker target URL `https://biner.premiumdigital-id.workers.dev`; version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`.
- Upload log timestamp: `2026-12-12T23:40:42Z`.
- This is historical GitHub pipeline evidence, not a fresh Cloudflare active-version or traffic query.

## Configuration evidence

- Main `wrangler.jsonc`: Worker name `biner`; D1 binding `DB` → `biner-db`; database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; account ID `67d2069a9ae076d3ce63a9aca629ea8b`.
- `workers_dev=true`; no `routes` entry is declared in this file. Custom-domain routing for `biner.my.id` therefore remains a Cloudflare control-plane fact, not proven by this source config.

## Limits and decision

- Cloudflare MCP Worker/D1 reads returned `User input required but current turn is running in a non-interactive mode`. No live Worker, traffic, route, D1 schema or secret query completed.
- A previous audit snapshot recorded Worker v74 at 100% traffic, but that snapshot was not refreshed in this run. Current active version/traffic remains **BELUM DIKETAHUI**.
- Public HTTP status and screenshots remain unavailable because the browser tool cannot open the domain and the runtime resolver cannot resolve it.
- No production Worker, D1, route, secret, data, user/session, balance, ledger, round, settlement or deployment changed in this run.
- `rows_written=0`; `changed_db=false`; Gate 0 remains **NO-GO**.
