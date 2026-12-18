# Run 288 — fresh Gate 0 evidence

**Timestamp:** 2026-12-18T07:28:24+07:00 Asia/Jakarta  
**Task ID:** `G0-RUN288-VERIFY-PR113-CI-TRACE-V88-AND-REFRESH-LIVE-CONTRACT`  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Verified SHA-256:** exact match. ZIP integrity: PASS. Manifest: 64/64 file byte lengths and SHA-256 hashes match; 26 mockup artboards declared (9 Member + 14 states + 3 Admin).

## Repository and deployed identity

- Existing repository: `aryaandrayugabali01-hue/bin`.
- Current `main` HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Audit branch before this run: `audit/gate0-v11` at `b9abd96d4f207bc50c94ab075dea10d46fe7d452`.
- Current main commit adds `scripts/check-owner-secrets.mjs` and invokes its read-only secret-name check before production migrations.
- Worker `biner`: version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Previous Worker v88: `e24e7101-f494-4947-844a-e8c5a5b2721d`, created `2026-12-15T03:48:03.657513Z`.
- Existing D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, file size 438272 bytes.

## Exact-head PR #113 validation

- PR #113 remains draft/open, base `main`, head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`.
- GitHub Actions run #50183500595 / run number 1694: SUCCESS.
- Validate job: PASS. Source pack, dependency installation, complete migration history on isolated local D1, `npm run check`, and `npm test` all completed.
- Test result recorded by PR evidence: 377/377, 0 failures; first-Global slider regression included.
- Deploy-existing-Worker job: SKIPPED. No production deployment occurred.
- PR remains unmerged and draft. This validates the candidate, not Gate 0.

## Worker v88 source-to-deployment trace

- Cloudflare metadata for v88 has source `wrangler`, author identity and creation time, and annotation `workers/triggered_by=version_upload`; it has no `workers/commit_sha` annotation.
- The preceding v87 version is `ef5783cc-b298-446b-8ca7-211a37d29ec0`, created `2026-12-15T03:46:52.463618Z`.
- GitHub Actions Biner CI workflow run #1210, head `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec`, completed its deploy job successfully. The job log says `Current Version ID: ef5783cc-b298-446b-8ca7-211a37d29ec0` at `2026-12-15T03:46:54Z`. This maps v87 to commit `ab8c9fb`.
- The v88 upload occurred at `03:48:03Z`, after the v87 workflow completed. A fresh GitHub Actions run search for `03:47:00Z–03:49:00Z` returned no workflow runs. Therefore v88 is not the version deployed by run #1210; the exact v88 source commit remains **BELUM DIKETAHUI**. The nearest preceding workflow commit must not be substituted as proof.
- v88 rollback remains NOT CERTIFIED. Existing local SQLite reproduction still shows the pre-v89 settlement update shape is rejected by migration 0028's immutable snapshot trigger.

## Owner readiness

A read-only Cloudflare GET of Worker secret names returned only:
- `ADMIN_PASSWORD`
- `ADMIN_USERNAME`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active Worker. No secret values were requested or returned. Production D1 SELECT counts: active Owner 0, active Admin 1, `owner_guard` 0. Owner bootstrap remains NO-GO.

## Live production D1 — read-only SELECT evidence

Migration ledger:
- `d1_migrations` contains migration 0028 `0028_winrate_multiplier_contract.sql` as the latest applied migration (id 28, applied `2026-12-15 04:30:11`).
- Migrations 0029 and 0030 are not applied in production.

Read-only count query returned:
- active Owner 0; active Admin 1; `owner_guard` 0;
- legacy `wallets` 18;
- `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0;
- `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0.

Live trigger definitions:
- `koin_policy_config_only_winrate` accepts only `PROBABILITY` for GLOBAL and rejects batch configuration.
- `koin_round_probability_only` rejects `BATCH_QUOTA`, non-null batch IDs/positions, and payout snapshot bounds other than 18500–19500 basis points.
- `koin_round_validate_settlement` requires winning profit percent between 85 and 95 and total multiplier 18500–19500.
- The active ZIP requires both `PROBABILITY` and `BATCH_QUOTA`, with win-profit factor 89–95% (total multiplier 1.89x–1.95x). This is a critical source/deployed-schema contract mismatch.

Fresh current-main source checks:
- `src/koin-engine.js` lines 136–138 resolve only `PROBABILITY` and null batch size.
- Lines 173, 187–190 select 85–95% win-profit and 1.85x–1.95x total payout.
- `migrations/0030_koin_canonical_market_reference_symbols.sql` lines 100–104 reinstalls a PROBABILITY-only trigger; lines 171–174 retain 85–95% payout enforcement.
- The migration 0030 table CHECK mentions BATCH_QUOTA at lines 23 and 44–45, but the trigger blocks it. Applying 0030 alone would not satisfy the active ZIP.

All D1 statements in this run were SELECT-only. Cloudflare query metadata reported `rows_written=0` and `changed_db=false`.

## Time Travel lookup

- Current D1 bookmark GET succeeded.
- Timestamp lookup for `2026-12-10T00:00:00Z` returned a bookmark (at least this historical point is currently addressable).
- Timestamp lookup for `2026-11-28T00:00:00Z` returned HTTP 500, Cloudflare error 7500.
- Effective plan retention and 20-day lookup remain **BELUM DIKETAHUI**. No export or restore was attempted.
- Official Cloudflare docs updated 8 Dec 2026 state retention of 7 days on Workers Free and 30 days on Workers Paid; restore overwrites the database in place and is destructive. See [Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/) and [D1 restore API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/).

## Production boundary

No public/auth pages, Worker deployment/traffic, D1 schema/data, balances, legacy wallets, Koin accounts, ledger, rounds, settlements, users, sessions or secrets were changed. No migration, provisioning, backup export or restore was run. All production D1 reads were SELECT-only (`rows_written=0`, `changed_db=false`).

**Decision: GATE 0 NO-GO.** Critical Owner readiness, BATCH_QUOTA/payout contract, v88 rollback mapping, restore rehearsal, and full public visual comparison remain unresolved.
