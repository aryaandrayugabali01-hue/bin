# Run 300 follow-up — Worker provenance reconciliation and schema-only export

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Worker v89 source provenance — resolved
- Current Cloudflare identity was re-read: Worker biner version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. These identifiers match the deployed source-map captures recorded in Run 265 and Run 270.
- Existing direct source-map evidence is retained in docs/gate0/evidence/run265-public-baseline-and-worker-source-provenance-20261217-0837wib.md and docs/gate0/evidence/run270-production-snapshot-and-worker-source-provenance-20261217-1327wib.md. Both record an exact 9/9 deployed sourcesContent match to Git commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f.
- GitHub compare API from source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f to current main 3999a6df6d46c9ea416d26fcd1eb48c75354ba73 returns status ahead, ahead_by=30, behind_by=0, merge base exactly 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f.
- Therefore the previous Run 299/Run 300 statement that deployed source provenance was unknown is superseded: **Worker v89 source provenance is PASS at commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f**. Current main is 30 commits ahead; production parity is still NO-GO.
- A fresh content/v2 request in this run exceeded the connector's 32 MiB response limit. That limits re-fetching now but does not invalidate the existing 9/9 source-map/hash evidence for the unchanged v89 version/deployment.
- Deployed v89 has older src/ui.js and src/koin-engine.js than current main; the source-map evidence confirms those deployed files are from the provenance commit, not the current main tree.

## Read-only schema export — completed; local restore blocked
- Existing workflow .github/workflows/biner-gate0-production-restore.yml is workflow_dispatch-only. The connected GitHub tool surface has no workflow-dispatch action.
- To advance independently, Cloudflare D1 export API was invoked with compatibility=d1 and no_data=true. Polling returned status=complete and the existing Time Travel bookmark 0000038b-00000000-00005145-68fcff3610a365dba7d85306005f6125. This was a schema-only export; no production row data/PII was exported.
- The export returned a one-hour signed R2 URL. Web open returned an inaccessible-URL error; container download requires a URL successfully opened by web and failed; the Cloudflare connector can call only the Cloudflare API and rejected the external R2 host. No SQL file was downloaded.
- No local restore, integrity check or foreign-key check can be claimed from this export. No D1 import/restore endpoint was called. Restore rehearsal remains PARTIAL.

## Safety boundary
- Export was read-only. No production D1 schema/data, Worker, traffic, balances, ledger, rounds, settlements, users, sessions or secrets changed. No secret values or PII were read or recorded.
- Evidence for this follow-up: Run 265/270 source-map reports, GitHub compare result, current Worker version/deployment identity and the Run 300 export API result.