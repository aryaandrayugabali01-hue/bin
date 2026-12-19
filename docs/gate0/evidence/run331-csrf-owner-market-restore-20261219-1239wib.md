# BINER Gate 0 Run 331 — CSRF, Owner, Market, and restore rehearsal

- Timestamp: 2026-12-19T12:39:52+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: `unzip -t` PASS; manifest 64/64 files match byte length and SHA-256.
- Authority overlay: the ZIP is immutable. BOS's 15 Dec amendment and direct 19 Dec correction supersede only the exact covered decisions: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; stake 100.00–50,000.00 Koin; non-cash closed-loop; initial Member Koin 0; Admin manual provisioning; Top Up disabled; profit component 0.85–0.95 inclusive by 0.01, N=M×r, H=M+N. Admin Winrate 0–100% is separate and never the payout factor. No IDR value/conversion.

## Identity and production snapshot

- Repository: `aryaandrayugabali01-hue/bin`; current `main` HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Audit branch: `audit/gate0-v11`; pre-report head `1ebc50db5eab570732630a0339836e62209881ba`.
- Domain: `https://biner.my.id`.
- Worker: `biner`, active version 89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 25 application tables; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Worker settings secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap secret names and no `TWELVE_DATA_API_KEY` binding were present. Secret values were not read.
- Live role aggregates: 1 active Admin, 4 active Members, 0 Owner. `owner_guard=0`. Koin accounts, Admin Koin operations, ledger, rounds, policy versions, policy audit and policy batches all have 0 rows. System and Koin pause flags are both 0.
- Live D1 trigger parity: payout accepts profit 85–95 and total 1.85x–1.95x; new-round stake trigger still permits 100–100,000 Koin; policy and round insert triggers reject BATCH_QUOTA; batch table has a no-delete trigger but lacks the 0033 insert/update retirement guards. Migrations 0031, 0032 and 0033 are not live.
- All D1 queries in this run were SELECT-only. D1 query metadata: `rows_written=0`; `changed_db=false`.

## Work completed

1. Reopened and verified the exact authoritative ZIP and manifest. The manifest's 0.89–0.95 payout text is immutable historical package content; the direct BOS 19 Dec 0.85–0.95 correction remains the active override.
2. Reviewed PR #128 source and local-D1 integration coverage. The candidate binds each session cookie namespace to its expected database role, rejects same-site sibling and missing-context unsafe requests, and preserves same-origin requests. Added explicit Admin and Owner cookie CSRF cases to the existing integration test on branch `security/csrf-cookie-context-main-20261219`, commit `d3e8e6b3851ab07870d5c301d2adb86dcb5be7fc`.
3. PR #128 exact-head Actions run `50449615835` completed SUCCESS: 412 tests, 412 pass, 0 fail, 0 skipped; production deploy job SKIPPED. PR #128 remains OPEN/DRAFT and has no review submissions or review threads. This is candidate evidence, not a merge or production acceptance.
4. Re-read live Cloudflare D1 schema, migration head, aggregate role counts, pause controls and trigger definitions. No production SQL write was issued.
5. Started a read-only D1 SQL export through the existing Cloudflare D1 export endpoint. Export completed at bookmark `0000038f-00000000-00005145-311ce6929fa5e4b64bd0628fe2c6523d`. The temporary signed export URL could not be downloaded from this execution environment; therefore no local snapshot restore has yet been claimed.
6. Inspected the existing `.github/workflows/biner-gate0-production-restore.yml`: it exports remote D1 read-only, restores and migrates only local D1, verifies integrity/acceptance, removes snapshot files, and does not execute remote SQL writes or deploy a Worker. The workflow is manual-only on main. A push trigger added only on the non-default audit branch did not produce a workflow run. Opened PR #129 to add a one-time sentinel trigger restricted to `audit/gate0-v11` and the exact Run 331 sentinel path. PR #129 Actions run `50449968619` was still in progress at capture time.
7. Reviewed PR #124 Market Reference. Candidate CI #1941 reports 438/438 PASS and production deploy SKIPPED. The candidate uses Twelve Data and remains unmerged. Official Twelve Data guidance distinguishes internal use from external display; Basic/internal-only entitlement is insufficient for customer-facing charts. Business display rights, exchange/region licensing, account entitlement, and exact BTC/USDT + ETH/USDT exchange mapping remain unverified. The Worker has no `TWELVE_DATA_API_KEY` binding.
8. PR #127 product reconciliation remains the active product-contract candidate; its exact-head CI reports 419/419 PASS and production deploy SKIPPED. It is not merged. It corrects the package description and active docs while preserving the 19 Dec authority.

## Gate 0 decision

**NO-GO.** Critical blockers remain: production Owner/guard and bootstrap credentials are absent; Worker v89 has not been proven in parity with current main; production stake cap is still 100,000 Koin; migration 0031/0032/0033 are not applied; public live HTTP/same-version screenshots and visual comparison remain incomplete; Market Reference external-display entitlement and exact pair mapping are unknown; the production snapshot export has not yet been restored locally; and rollback compatibility after future D1 migrations has not been rehearsed.

## Change statement

- Public pages/routes/assets: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged; read-only export only.
- Balances, provisioning, ledger, rounds, outcomes, settlements and users: unchanged.
- Production migrations/deployment: none.
- Auth pages and authentication settings: unchanged.

## Next task

`G0-RUN332-RESTORE-REHEARSAL-AND-PRODUCTION-PARITY`: finish PR #129 CI; if its checks pass and deployment remains skipped, enable the one-time default-branch workflow trigger, re-trigger the audit sentinel, complete the isolated local D1 restore/migration verification, then continue Owner bootstrap and public/market acceptance evidence.

## Official references

- Cloudflare D1 Time Travel and destructive restore semantics: https://developers.cloudflare.com/d1/reference/time-travel/
- Cloudflare D1 SQL export/import: https://developers.cloudflare.com/d1/best-practices/import-export-data/
- Cloudflare Worker versions/deployments: https://developers.cloudflare.com/workers/versions-and-deployments/
- Cloudflare Worker rollback: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- Twelve Data attribution: https://support.twelvedata.com/en/articles/12647398-attribution-rules
- Twelve Data data-use rights: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Twelve Data business pricing: https://twelvedata.com/pricing-business
