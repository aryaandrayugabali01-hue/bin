# Gate 0 Run 333 — PR #133 regression repair and live production recheck

**Timestamp:** 2026-12-19T14:31:57+07:00  
**Task:** G0-RUN333-PR133-TEST-REPAIR-LIVE-D1-RECHECK  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** 64/64 manifest entries verified (bytes + SHA-256); ZIP-level SHA-256 matches.

## Authority applied

- 15 December amendment: PROBABILITY only; BATCH_QUOTA retired; Global Winrate default 50.00%; new-round stake 100.00–50,000.00 Koin; closed-loop non-cash; initial Member Koin 0; manual Admin provisioning; Top Up disabled.
- 19 December BOS correction: winning profit component `r=0.85–0.95` inclusive, step 0.01; `N=M×r`; `H=M+N`; total return 1.85x–1.95x including stake. Admin Winrate 0–100% remains a separate MENANG/KALAH distribution setting.
- ZIP is immutable. These explicit amendments supersede only the exact decisions they cover. No IDR/Rupiah value or exchange rate.

## Repository and PR #133

- Current main head verified from GitHub commit search: `0585fea76ab3b957595946a0a293020cf2a555dc`.
- PR #133 branch: `security/owner-csrf-main-sync-20261219`.
- PR #133 base: `0585fea76ab3b957595946a0a293020cf2a555dc`.
- PR #133 exact head after this run's test-only corrections: `50b76fce38fc671536626c97af86f3f7caae3da6` (13 commits ahead, 0 behind).
- Prior exact-head CI run `50455665456` failed 2 of 423 tests:
  1. `tests/owner-admin-management.test.mjs:71` asserted the old direct `audit()` path, while the current Admin disable implementation uses `auditStatement()` inside the same D1 batch. The regression now asserts the batch audit statement and its `WHERE changes()=1` guard.
  2. `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:740` expected the remaining Admin to retain a session, but the fixture had only re-seeded a session for the first Admin after the earlier freeze test revoked the second Admin's old session. The concurrent-disable fixture now seeds a fresh session for both Admins and selects the token belonging to the Admin left active.
- Test-only commits:
  - `c118a8f5cb352c478c8e95d8884c7bbe4b5659d7`
  - `50b76fce38fc671536626c97af86f3f7caae3da6`
- New exact-head CI run `50460443687` / run #2125 was IN_PROGRESS at capture. Do not treat it as PASS until completed. Production deployment job is not authorized for this PR.
- Codex review thread on the prior head identified the audit assertion mismatch. The corrected test is on the latest head; independent security review and final exact-head CI remain open.

## Live Cloudflare identity and deployment

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, created 2026-12-15T04:30:16.168586Z.
- Domain: `biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, 24 tables, 438272 bytes.
- Production D1 latest applied migration: `0028_winrate_multiplier_contract.sql` (migration id 28).
- Current Worker version metadata does not expose a source commit annotation; exact production-source-to-main commit mapping remains BELUM DIKETAHUI.

## Production D1 read-only evidence

Cloudflare D1 API queries used only SELECT statements against `sqlite_master`, `d1_migrations`, and aggregate counts. Every query reported `rows_written=0` and `changed_db=false`.

- Users: 1 ACTIVE Admin, 4 ACTIVE Member, 0 Owner.
- `owner_guard=0`.
- `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`.
- Legacy `wallets=18`; `deposit_requests=0`; `withdrawal_requests=0`.
- Production policy trigger `koin_policy_config_only_winrate` rejects new GLOBAL policies unless `distribution_mode='PROBABILITY'`; Per User requires null distribution mode.
- Production round trigger `koin_round_probability_only` rejects non-PROBABILITY, non-null batch id/position and requires the payout snapshot to declare RANDOM_PER_WIN with total multiplier bounds 1.85x–1.95x.
- Production still has only `koin_policy_batches_no_delete`; no batch-table INSERT/UPDATE retirement triggers are present. The legacy table remains writable directly, so migration 0033 parity is not achieved.
- Production stake trigger still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 range. Migration 0032 is not live.
- Production payout validation accepts profit component 85–95 and total multiplier 18,500–19,500 basis points; this matches the 19 December BOS correction.
- Global 50.00% policy seed is not live; migration 0031 is not applied.

## Worker secret-name inventory

Cloudflare lists only these Worker secret bindings: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential secret or `TWELVE_DATA_API_KEY` binding is present in the deployed version. Secret values were not requested or exposed. Production Owner bootstrap/credential custody is not ready.

## Market Reference rights

Official Twelve Data terms distinguish internal-use plans from external display. Venture/Enterprise permit commercial display to app users subject to exchange licensing; redistribution requires separate rights. The Business Pricing page states non-US market data requires additional approval. Actual subscription tier, exchange licenses and regional approval remain BELUM DIKETAHUI. Current deployed Worker has no Twelve Data API key binding. Market Reference remains NO-GO for Member-facing live data.

Sources:
- https://twelvedata.com/terms
- https://twelvedata.com/pricing-business
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://support.twelvedata.com/en/articles/12647398-attribution-rules

## Public baseline and rollback

- Existing Run 332 evidence remains the latest baseline: canonical public routes were visually reviewed at 390×844; wider 40-route and 12-view evidence is recorded in prior audit files.
- This run's direct web retrieval of `https://biner.my.id/`, login/register query routes, privacy and terms was unavailable in the web reader. No new HTTP or screenshot evidence is claimed; current visual comparison and pixel/SSIM remain incomplete.
- Worker rollback rehearsal was not performed because it changes active traffic. Cloudflare documents that rollback creates a deployment routing 100% traffic to the selected version and does not revert connected storage resources. D1 restore and Worker rollback therefore remain separate acceptance items.
- D1 Time Travel bookmark currently returned by the control plane: `00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784`. Bookmark existence is not restore proof.

Official rollback documentation:
- https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/
- https://developers.cloudflare.com/d1/reference/time-travel/

## Production change declaration

No public pages, auth pages, production Worker, D1, balances, wallets, Koin accounts, ledger, rounds, settlements, users, Owner credentials or traffic allocation were changed. All production database access in this run was SELECT-only.

**Gate 0 decision: NO-GO.**

## Next exact task

`G0-RUN334-PR133-EXACT-HEAD-CI-AND-INDEPENDENT-SECURITY-REVIEW`

After exact-head CI and review, continue Owner credential custody/bootstrap QA, D1 migration parity review (0031–0033), market display entitlement proof, public baseline residuals, and Worker rollback rehearsal plan. Production release remains blocked until the full Gate 0 decision matrix is GO.


## Active Member UI contract check — Run 333

- In the current-main-based PR #133 source, `render()` maps authenticated Member pages to the Koin-specific view functions: `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, and `memberKoinHelpView`.
- Static inspection of these active view function bodies found no `DATA CONTOH`, `IDR`, `Rp`, or Rupiah labels. The old prototype functions containing sample IDR / DATA CONTOH markup remain defined in `src/ui.js`, but the Member render map overrides those function references; they are not the active Member view implementations. Runtime screenshot confirmation remains pending with the public baseline/browser evidence.
- The active Koin Log view exposes Top Up only as a disabled `Segera Hadir` button. Its `data-koin-log-tab` handler changes the selected view only; it does not call an API or mutate the ledger. The obsolete `koin-topup-detail` route is absent from the current PR branch UI.
- No frontend source was modified in Run 333; this is static source-map evidence only.


## PR #133 exact-head CI closeout

- Latest head `50b76fce38fc671536626c97af86f3f7caae3da6`; Actions run #2125 / `50460443687`: SUCCESS.
- `npm run source:pack`: PASS; full local D1 migrations: PASS; `npm run check`: PASS; `npm test`: 423/423 PASS, 0 failures, 0 skipped.
- Production deploy job: SKIPPED. PR remains open/unmerged pending independent security review.
- P1 review thread on the obsolete audit assertion was replied to and resolved after the exact-head test pass. Fresh Codex re-review requested; no new review result yet.


## Worker rollback target inventory — Run 333

- Current deployment v89: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Previous deployment v88: `e24e7101-f494-4947-844a-e8c5a5b2721d`, 100% at deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`.
- v88 and v89 both bind the same D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, use compatibility date `2026-11-16`, and list the same secret names. The exact source commit for either deployed version remains BELUM DIKETAHUI.
- Worker subdomain settings: `enabled=true`, `previews_enabled=false`. Version URLs cannot be used for a no-traffic-change smoke test without changing Worker settings. No such setting change was made.
- Cloudflare rollback to v88 would create a new deployment routing 100% traffic to v88; D1 and other connected resources remain unchanged. Because migrations 0031–0033 are not yet live, the compatibility of v88 against that future schema remains untested and must be rehearsed on restored local D1 before release.
- No rollback or traffic change was executed.
- Official Cloudflare docs: Rollbacks (updated 2026-11-19) https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ ; Version URLs (updated 2026-12-16) https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/ ; D1 Time Travel (updated 2026-12-08) https://developers.cloudflare.com/d1/reference/time-travel/ .


## Additional product-authority audit — sampling distribution

- Main docs inspection found stale product wording: `docs/KOIN_WINRATE_MULTIPLIER_RULES.md` said the profit component is selected uniformly; `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` called the 11 values equally likely.
- BOS's 19 December clarification locks only the allowed profit component values 0.85–0.95 inclusive, step 0.01. Sampling distribution, seed/entropy, generator mechanism and factor-lock timing remain BELUM DIKETAHUI at product level. Current main source's `secureRandomInt()` rejection sampling is a code fact, not an approved product requirement; Worker v89 parity remains BELUM DIKETAHUI.
- PR #134 opened on branch `docs/payout-sampling-authority-20261219`, base `0585fea76ab3b957595946a0a293020cf2a555dc`, head `099694e44a6a264c396e0dc252968adde31199e8`; exact-head CI #2126 queued/in progress at capture. Historical 15 December amendment file was not edited.


## D1 Time Travel capability refresh — Run 333

- Cloudflare D1 metadata confirms `biner-db` version `production`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, file size 438272 bytes.
- Current Time Travel bookmark: `00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784`.
- Cloudflare documentation (updated 2026-12-08) says Time Travel is always on and supports point-in-time restore within 7 days on Workers Free or 30 days on Workers Paid. Actual account plan/retention entitlement remains BELUM DIKETAHUI. Bookmark existence does not prove a restore was performed.
- Run 332 local restore rehearsal remains the latest local restore evidence; no production restore was executed.


## Owner bootstrap secret contract — source verification

- PR #133 source and `scripts/check-owner-secrets.mjs` require the exact Owner secret names: `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`.
- When no Owner exists, the preflight accepts either the direct credential pair or a bootstrap key. Once an Owner exists, direct `OWNER_USERNAME` + `OWNER_PASSWORD` are required for subsequent login/recovery; the bootstrap key alone is not a recovery credential.
- Current deployed Worker secret inventory contains none of those three names. Production Owner count and owner_guard remain zero. The preflight script reads secret names/types only and runs a fixed SELECT for singleton counts; secret values are never accessed.
