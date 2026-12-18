# Contributing to BINER

## Before changing code

1. Read AGENTS.md, docs/EXECUTION_WORKFLOW.md, docs/BINER_EXECUTION_STATE.md, and docs/BASELINE_MANIFEST.md.
2. Confirm the current branch, commit, and working-tree state. Resume from the execution checkpoint.
3. Treat the active BINER v1.1 reference package and later explicit, dated BOS amendments as the product authority. Do not restore superseded rules from historical package material.

## Local validation

Use Node.js 20 or newer.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run source:pack
npm run check
npm test
```

Use unique local-only credentials in .dev.vars. Never commit .dev.vars, .env, API tokens, passwords, or production data.

## Pull requests

- Keep changes narrowly scoped and add regression tests for changed invariants.
- Preserve the existing Worker, D1 database, binding, domain, identity model, public pages, and historical data.
- Include the exact tests run, results, affected paths, migration impact, and remaining risks in the PR description.
- Never change an already-applied migration. Add a new migration only after local D1 validation and a documented recovery plan.
- Do not use CI success as proof of production acceptance. Production release requires the explicit Gate 0 decision and approved release workflow.
- Do not perform remote migrations, production data mutations, secret changes, Owner provisioning, or Worker deployment outside the approved release process.
