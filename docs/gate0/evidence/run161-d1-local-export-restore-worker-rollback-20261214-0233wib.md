# Run 161 — D1 local export/restore and Worker rollback verification

**Captured:** 2026-12-14T02:33:52+07:00 (Asia/Jakarta).

## Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: PASS.
- MANIFEST: 64 entries; 64/64 byte-length and SHA-256 checks PASS.
- Root README, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist and QA acceptance were read. `99_ARSIP_NON_AKTIF` was excluded.

## Repository and branches

- Repository: `aryaandrayugabali01-hue/bin`.
- Production main: `109877939349191b5951fd765bf57c581642762e`.
- Gate 0 audit branch before this report append: `42dc947816494230e9aa4bc838a71e3b0baf1164`.
- QA branch: `qa/gate0-d1-restore-20261214`, commit `5dac3195da698dd02d563227856c48b5fd88007d`.
- PR #54: draft/open/unmerged; one test file added.

## D1 local export/restore test

- File: `tests/d1-export-restore-local.integration.test.mjs`.
- Test uses two separate temporary workspaces and local Wrangler D1 persistence roots.
- Source local D1 applies the repository migrations, then receives synthetic QA-only user, wallet and ledger rows.
- Wrangler `d1 export --local` writes a SQL backup; `d1 execute --local --file` restores it into a separate local D1.
- Assertions compare user/wallet/ledger values, applied migration count and trigger count. An attempted UPDATE against the restored ledger must fail with the immutable-ledger trigger; a subsequent SELECT confirms the original note remains.
- Every Wrangler D1 command requires `--local`, rejects `--remote`, clears Cloudflare API token variables, and temporary persistence roots are removed in `finally`.
- Exact-head Actions run #744 / `49153823034`: SUCCESS. `npm run source:pack` PASS; `npm run check` PASS; `npm test` 285/285 PASS, 0 failures. New restore test passed as test 49. Production deployment was not invoked.
- Scope: synthetic local data only. This does not import production user rows, run D1 Time Travel restore, or mutate any Cloudflare D1 database.

## Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`.
- 22 applied migrations; latest `0022_dipay_qris_invoices.sql`; 18 application tables plus migration ledger.
- Users 4; Owner 0; `owner_guard` 0; wallets 18; ledger 0; positions 0.
- D1 Studio metadata: rowsRead 131, rowsWritten 0. Query was SELECT-only; `changed_db=false`.
- Current Time Travel bookmark: `000002d1-00000000-00005140-fb9370a26a2b3c268433344adee1b388`. The bookmark was read only; restore was not invoked.

## Worker rollback evidence

- Current production Worker: `biner`, v71 `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic.
- Previous version: v70 `e351eadc-1f96-475b-b238-1576beef7673`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`.
- Cloudflare version metadata for v70/v71 confirms the same existing D1 binding ID. No traffic weights or versions were changed.
- PR #52 local rollback rehearsal run #3 / `49079013479`: SUCCESS. Exact v70 source checkout, 283 tests, local D1 migration rebuild, local Worker health/config, public route and retired API 410 checks all passed. Log marker: `V70_LOCAL_REHEARSAL_PASS`.
- This is local runtime rehearsal only. Production traffic rollback remains NOT RUN.

## PR #51 security review status

- PR #51 exact head: `62f1b6a941f764679d6855ad527d9e126e7e9c24`.
- Actions #743 / `49144908746`: `npm run check` PASS; `npm test` 323/323 PASS; production deployment SKIPPED.
- Explicit review request comment: `7677930827`.
- Response comment: `7678022343`, “Didn't find any major issues.” GitHub review submissions do not show a formal APPROVE state. Distributed-IP PBKDF2 workload remains a documented residual risk; PR remains open/unmerged/undeployed.

## Gate 0 decision and change boundary

**GATE 0 remains NO-GO.** Koin schema/API/ledger/outcome/Winrate, production Owner readiness, complete account isolation, exact Market Reference, full Member acceptance, D1-native restore, and production traffic rollback remain incomplete or unverified.

Public/auth pages, main, production Worker/version/traffic, production D1 schema/data, balances, ledger, positions, rounds, settlements, users, sessions and secrets were not changed. No production migration, provisioning, restore, deployment, or traffic mutation occurred.
