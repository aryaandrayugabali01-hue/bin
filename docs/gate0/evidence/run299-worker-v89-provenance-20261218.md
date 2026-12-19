# Run 299 follow-up — active Worker v89 deployment provenance

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Cloudflare Worker version GET for `biner` version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` returned:
  - version number 89;
  - `metadata.created_on=2026-12-15T04:30:15.055542Z`;
  - `metadata.source=wrangler`;
  - annotation `workers/triggered_by=version_upload`;
  - no Git commit SHA, repository URL, build run ID, or immutable source hash in the returned version metadata.
- Active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` was created 2026-12-15T04:30:16.168586Z and routes 100% traffic to version 89.
- GitHub Actions run `49463356231` (main push, created 2026-12-15T04:28:52Z) contains only the `validate` job; no Worker deploy job. No `workflow_dispatch` run was found in the 04:20–04:40Z window. Current `.github/workflows/deploy.yml` was later changed in PR #101 merged 2026-12-15T05:51:19Z, after the v89 upload.
- Result: the deployed Worker was uploaded through Wrangler, but its exact source commit/build provenance cannot be tied to a GitHub commit or CI run from the available metadata. Author metadata is intentionally omitted from this report.
- Decision: baseline identity (Worker version/traffic) PASS; deployed Worker source-to-commit provenance **BELUM DIKETAHUI** and remains a Gate 0 release-control blocker.
- Production boundary: no Worker upload/deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets changed.
