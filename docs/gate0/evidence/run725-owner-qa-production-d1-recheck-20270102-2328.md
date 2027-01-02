# G0-R725 — Exact-head Owner QA and production D1 recheck

- Timestamp: 2027-01-02T23:28:10+07:00 (Asia/Jakarta).
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification this run: archive SHA matched; `ZipFile.testzip()` PASS; 65 ZIP entries; 64/64 manifest file byte counts and SHA-256 values verified; root README is 548 lines.
- Product authority: BOS 19 December overrides only the exact conflicting ZIP decisions. Koin remains non-cash, Top Up disabled, PROBABILITY only, no IDR value, Global initial 50.00%, stake 100.00–50,000.00 Koin, winning profit component 0.85–0.95 in 0.01 steps.

## Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Current main SHA: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch: `audit/gate0-v11`; pre-run HEAD `dedbcc701b3a738a948a34d41e576db00a31076d`.
- PR #170: open, Draft, unmerged; exact head `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`; base main.
- PR #176: open, Draft, unmerged; head `ab64edd4a1dd74fbb324be38129eb543f55e02be`; candidate contains Top Up/Dipay and migration 0041 and is not a releasable candidate under the current BOS authority.
- No PR was merged and no production release was requested.

## Exact-head QA results

### Biner CI #53318332171

- Exact PR #170 head: `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`.
- Validate job #165121060367: SUCCESS.
- Command from runner log: `npm run check && npm test`.
- Full D1 migration history was applied to an isolated local database before validation.
- Test summary: 555 tests, 554 passed, 0 failed, 1 skipped.
- Deploy job #165124298001: SKIPPED.
- The one skipped test is environment-gated restored-D1 integration; therefore this CI run is not production snapshot restore acceptance.

### G0-537 Owner / Admin / Global 50 QA #53318327783

- Exact PR #170 head: `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`.
- Job #165120949711: SUCCESS.
- Runner command: `node scripts/run-g0-537-qa-acceptance.mjs`.
- QA target: disposable isolated local D1, migrated through `0040_retire_batch_quota_write_paths.sql` (36 migrations).
- Direct Owner credential login: PASS; bootstrap key was not used.
- Owner singleton guard: PASS.
- Owner-created Admin: PASS.
- Admin direct login and role boundary: PASS.
- Initial Global Winrate: 50.00% (5000 bp), PROBABILITY, enabled.
- Global policy audit: PASS.
- Deployment boundary explicitly local Worker + local D1 only; no Cloudflare API, remote D1 or deployment.
- Synthetic Owner/Admin/Global fixtures were disposable and removed at job exit.

These results close the exact-head local Owner/Admin/Global-50 QA execution blocker for this candidate. They do not establish production Owner custody, production schema parity, production account isolation, or release approval.

## Current production Cloudflare identity

- Worker: `biner`, active version number 95, 100% traffic.
- Active version ID: `64964be0-4b03-451b-a4ab-f89bad948723`.
- Active deployment ID: `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Worker settings annotation: source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176.
- D1 binding name: `DB`; database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names are present. No secret values were read.

## Production D1 read-only findings

- `d1_migrations`: 28 applied migrations; latest ID 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Direct `sqlite_master` enumeration: 24 application tables, 34 triggers, 31 explicit indexes. The D1 database-list metadata endpoint reported `num_tables=0`; this conflicts with the direct SQLite enumeration, so the direct read-only SQL result is used for the schema count.
- User role/status aggregate: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0.
- `owner_guard`=0; `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Empty tables: `koin_accounts`=0, `koin_admin_operations`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0, `koin_policy_audit`=0, `koin_policy_batches`=0.
- Legacy `wallets`=0, `ledger`=0, and `deposit_requests`=0.
- `koin_policy_versions` schema still permits `BATCH_QUOTA` in its CHECK constraint; `koin_rounds` schema still permits `BATCH_QUOTA` and batch linkage; `koin_policy_batches` remains in the schema.
- Existing `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject new non-PROBABILITY policy/round writes. The batch table has only `koin_policy_batches_no_delete`; production INSERT/UPDATE retirement guards from migration 0040 are not live.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 5,000,000-cent (50,000.00 Koin) maximum.
- Settlement trigger schema still enforces profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the BOS 19 December correction.
- Applied migration history has no migrations after 0028. Candidate 0031 Global seed, 0032 stake cap, 0035 auth_epoch, 0039 Admin assignment and 0040 batch-write retirement are not live.

All successful D1 SQL operations in this run were SELECT-only. Query metadata consistently reported `rows_written=0` and `changed_db=false`. One oversized UNION count query was rejected by D1 as too many compound SELECT terms; it was replaced with individual read-only COUNT queries, all of which succeeded.

## Gate 0 decision and unresolved items

**GATE0_DECISION: NO-GO.**

Closed this run:
- Exact-head Biner CI and local migration validation: PASS.
- Exact-head G0-537 direct Owner credential, Owner singleton, Admin role boundary and Global 50.00% policy/audit QA: PASS.

Still open / critical:
1. Production Owner custody and first-Owner provisioning: Owner=0, owner_guard=0, and no Owner secret/bootstrap binding names in active Worker settings.
2. Production parity: migration 0028 only; assignment/auth_epoch absent; 50,000 Koin cap and batch-table write retirement not live.
3. Production account isolation and populated Koin lifecycle acceptance: production Koin accounts, ledger, rounds and policies remain empty.
4. Production restore and Worker rollback rehearsal: BELUM DIKETAHUI / not verified in this run.
5. Market Reference exact four-symbol × five-timeframe coverage and account-specific commercial/display rights: BELUM DIKETAHUI.
6. Fresh public baseline capture and protected release control/independent reviewer evidence: not performed/closed in this run.

## Change boundary

- Public pages and auth pages: unchanged.
- Production Worker, deployment, traffic, bindings and secrets: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- No migration, DML, export, restore, provisioning or production deployment was performed.
- Only the existing audit branch documentation is updated by this evidence commit.

## Next exact task

Continue Gate 0 by verifying production Owner credential custody and production parity prerequisites against the active Worker/D1, then obtain non-destructive restore/rollback evidence and close Market Reference rights/coverage. Keep functional round/ledger/schema changes blocked until the decision matrix is fully GO.


## Additional non-destructive backup bookmark check (2027-01-02T23:28+07:00)

- Current D1 Time Travel bookmark returned: `000003ea-00000000-00005154-2f37e61f2215c0b262735f79a0d97492`.
- Bookmark at/before 2026-12-26T16:28:00Z returned: `000003b5-00000002-0000514d-2b6dcd4c6b6684fab5e11b3dee8510cd`.
- This confirms bookmark availability at the two queried points only. No restore POST was sent; restored-clone integrity and production Worker rollback remain unverified.


## Exact Owner credential binding requirement verified against active source annotation

- Active Worker v95 settings point to source commit `f7d53334da560831c409a8425130416a13dce748` (PR #176 lineage). Read-only GitHub source inspection of that exact commit's `src/index.js` confirms direct Owner login reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`; when either is absent, Owner control login returns `503 CONTROL_LOGIN_NOT_CONFIGURED`.
- The same source's first-Owner bootstrap fallback requires `env.BINER_BOOTSTRAP_KEY` when the direct Owner credential pair is not configured. Production Worker secret metadata contains none of `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`.
- Therefore the production Owner login/bootstrap configuration is not present in the active Worker binding set. Local G0-537 QA used disposable local Owner credentials and does not resolve this production blocker.


## Current official Market Reference licensing evidence (2027-01-02)

- Twelve Data Terms of Use, last updated 2026-11-28: external display/redistribution must be expressly permitted by the subscription tier, add-on or separate written agreement; third-party datasets may require direct agreements and exchange fees: https://twelvedata.com/terms
- Current Twelve Data support guidance classifies app/client-portal charts and prices as external display, allowed for Venture or Enterprise; Enterprise+ is for redistribution into another company's system: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- External display attribution must appear next to the chart/table/widget as “Data provided by Twelve Data”: https://support.twelvedata.com/en/articles/12647398-attribution-rules
- BINER's actual subscription tier, dataset entitlements, exchange rights and exact pair/timeframe runtime coverage remain BELUM DIKETAHUI. Visual-only use is still display to Member users and does not remove these requirements.


## G0-R725 — review and release-control metadata check

- PR #170 review list returned empty; requested reviewers returned empty users/teams. No independent formal review is evidenced.
- Repository rulesets endpoint with `includes_parents=true` returned an empty list. Main branch-protection endpoint returned HTTP 403 from the connected GitHub integration; actual branch protection remains BELUM DIKETAHUI.
- Release-control acceptance therefore remains NO-GO pending independent review evidence and verifiable branch/environment protection.
