# G0-R699 — Current Worker v95, D1, public content and CI recheck

**Timestamp:** 2027-01-02T03:24:28+07:00 (Asia/Jakarta)  
**Mode:** read-only production inspection + audit-branch documentation  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive checks:** SHA-256 PASS; ZIP CRC/integrity PASS; 64/64 manifest PASS.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch: `audit/gate0-v11`; previous branch head verified as `58d5a87dd6eadfd9683754962fe4cff055648604` before this Run 699 documentation commit.
- Branch comparison: audit branch 2,527 commits ahead and 2 commits behind main; this is an audit-only branch, not a release candidate.
- Cloudflare Worker `biner`: version **v95**, 100% traffic. Version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`; deployed `2027-01-01T17:42:34.072586Z` UTC. Active source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176.
- Worker architecture confirms custom domain `biner.my.id`, workers.dev host, D1 binding `DB` to `biner-db`, and a per-minute cron trigger.
- Current D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration is 0028.

The direct Cloudflare snapshot supersedes the stale v89 statement in earlier run context for the current deployment identity. No deployment was performed by Run 699.

## 2. Actual production D1 read-only findings

- 24 application tables and 34 triggers are present (plus Cloudflare/internal SQLite objects).
- `d1_migrations` latest row: id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- User aggregate: 5 ACTIVE users, 11 CLOSED users, 1 CLOSED Admin; no active Admin.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`: all 0 rows.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `admin_user_assignments`: table absent.
- `koin_topup_orders`: table absent.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement guard was found.
- `koin_round_validate_stake_bounds` enforces `stake_cents <= 10000000`, i.e. 100,000.00 Koin when represented in cents, not the approved 50,000.00 maximum.
- Worker secret-name inventory contains only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner bootstrap or Twelve Data secret name was present. Secret values were not read.

All D1 statements were SELECT/metadata reads. Observed `rows_written=0`, `changed_db=false`.

## 3. Deployed Worker v95 source parity

The active deployed bundle (949,217 bytes) contains:
- `src/koin-topup.js`;
- `DIPAY_BASE_URL` and the Dipay callback URL;
- `IDR_PER_KOIN = 100`;
- Member UI code reading `/api/koin/topups` and the Top Up config;
- a legacy 12-symbol market catalog, including non-approved instruments such as PAXG, XAG, AUD and GBP;
- Biquote entries marked `CANDIDATE` / `UNVERIFIED`; the inspected catalog marks 5m as disabled.

This contradicts the active BOS product contract: no Koin-to-IDR value, no payment/QRIS/Dipay or active Top Up, exactly four visual-only symbols, and five approved timeframes.

Current main differs: `src/index.js` routes legacy Dipay endpoints through the retired-feature response; `src/ui.js` has a disabled `Top Up Segera Hadir` placeholder. The deployed v95 is therefore not at product parity with current main. Legacy IDR/Dipay text remains in older UI code paths in main; reachability of every retained legacy UI fragment is not fully established and remains BELUM DIKETAHUI.

## 4. Public route retrieval

Cloudflare Browser Rendering content retrieval succeeded for:
- `/`: title `Biner | BINER`, HTML payload approximately 673,204 bytes.
- `/privacy`: title `Kebijakan Privasi | BINER`, payload approximately 21,277 bytes.
- `/terms`: title `Syarat dan Ketentuan | BINER`, payload approximately 21,542 bytes.

The root HTML still contains the description `BINER digital asset wallet and trading platform`, which is legacy public metadata. Browser Rendering returned content but not an independently verified origin HTTP status for these requests. Subsequent Browser Rendering requests were rate-limited (HTTP 429 at the Cloudflare Browser Rendering API); no origin status was inferred from those API errors. The historical v89 48/48 screenshot manifest and 26/26 visual comparisons are not a fresh v95 baseline. Current v95 same-viewport screenshot/hash comparison remains BELUM DIKETAHUI.

## 5. GitHub PR and CI recheck

- PR #176 remains OPEN/DRAFT/UNMERGED. Its deployed head is the active v95 source. Exact-head Biner CI run #53175005618 failed: 599 passed, 5 failed, 1 skipped of 605. UI Boot/Mobile QA #53175005506 failed: 598 passed, 6 failed, 1 skipped of 605. Production live observation #53175005497 succeeded on workers.dev.
- Failure evidence includes stale boot helper assertion, empty CSS block, historical v89 rollback test unable to resolve its pinned commit in the shallow checkout, public/auth frozen-block fingerprint mismatch, and public boot assertions expecting the old loader/landing marker.
- PR #183 remains OPEN/UNMERGED with 0 formal reviews. Exact-head CI #53119331234 passed 422/422; deployment was skipped. Production Owner custody remains absent.
- PR #184 remains OPEN/UNMERGED. Exact-head CI #53173998820 passed 420/420; deployment was skipped.
- Current main CI run #53107088704 succeeded, 420/420; deployment was skipped.

## 6. Decision

**GATE 0: NO-GO.** Critical blockers remain:
1. Active v95 production bundle is sourced from an open draft PR and violates the disabled Top Up/no-IDR contract.
2. Owner custody/bootstrap is absent; no active Admin or Owner record/guard, and Owner secret names are absent.
3. Production D1 is still at 0028, with missing auth_epoch/admin assignment schema and a 100,000.00 stake cap.
4. Historical batch table lacks INSERT/UPDATE retirement guards.
5. Active market catalog/feed does not match the approved four-symbol/five-timeframe visual-only contract.
6. Fresh current-v95 public screenshot/visual baseline is not yet proven.
7. D1 restore and Worker rollback rehearsal remain unverified.

## 7. Production safety

Run 699 changed no public/auth source, Worker, D1 schema/data, binding, secret, traffic, user, balance, ledger, round, settlement, or domain. No deployment, migration, DML, provisioning, or payment operation was performed.


## 8. Exact deployed market catalog extraction

The deployed v95 bundle's `IMMUTABLE_INSTRUMENTS` list contains these 12 symbols: `XAGUSD`, `XAUUSD`, `AUDUSD`, `EURUSD`, `GBPUSD`, `NZDUSD`, `BCHUSD`, `BTCEUR`, `BTCUSD`, `DOGEUSD`, `ETHUSD`, and `LTCUSD`. The approved exact pairs `BTC/USDT` and `ETH/USDT` are not represented in that catalog; XAU/USD and EUR/USD appear as XAUUSD/EURUSD. Catalog entries are marked CANDIDATE/UNVERIFIED and `is5mEnabled=false`.

The same module declares `INTERNAL_NOMINAL_PER_COIN_IDR = 100` and FX reference pairs such as `USD/IDR` / `EUR/IDR`. This is direct source-level evidence of a Koin/IDR-linked calculation path in the active Worker bundle, contrary to the direct BOS non-cash/no-exchange-rate authority.

Timeframe constants exist for M1/M5/M15/M30/H1 (1m/5m/15m/30m/1h), but the per-instrument 5m flag is false. Presence of a timeframe constant is not proof that the instrument/timeframe feed is enabled or fresh.


## 9. Public/auth source freeze impact

PR #176's changed-file inventory includes `src/public-shell.js`, `src/legal-pages.js`, `src/ui.js`, and `src/index.js`. The exact patch changes the public boot splash from the approved neutral spinner/logo presentation to a breathing-logo presentation, modifies public/auth CSS, and changes legal-page CTA colors. The PR's `public landing and authentication source blocks remain frozen` test fails because the source fingerprint changed (`b8027b49554935d4` expected versus `cd163ffdd26abd24` actual). The active Worker v95 is deployed from this PR head, so the previously accepted v89 public baseline is not a valid current-v95 freeze proof. This is a critical public/auth freeze violation candidate and requires source/deployment reconciliation; no rollback or public-source mutation was performed in Run 699.


## 10. Deployment provenance cross-check

- Cloudflare deployment history reports active v95 deployment source as `api`, strategy `percentage`, 100% traffic, and annotation `workers/triggered_by=deployment`. The deployment actor and exact GitHub workflow/job that issued the API deployment are BELUM DIKETAHUI.
- GitHub workflow lookup for PR #176 head commit `f7d53334da560831c409a8425130416a13dce748` returned UI Boot/Mobile QA and Production Live Observation runs, but no deploy workflow run. The PR #176 exact-head CI deployment job was SKIPPED. Thus the current production deployment is not evidenced as an approved merge-to-main release; source commit maps to the open draft PR, and the deployment API actor/provenance remains unresolved.
- PR #176 also includes contradictory 22-Dec QRIS Top Up and 24-Dec Top Up decision documents. They are not authoritative against the direct BOS 19-Dec authority in this execution.


## 11. Release workflow trigger provenance

The deployed PR #176 head's `.github/workflows/deploy.yml` configures push deployment only for `main` and `security/owner-guard-csrf-mainline-20261215`; manual `workflow_dispatch` requires explicit `release_authorized=YES`, D1 migration approval, Worker deployment approval, exact Gate 0 GO commit, backup/restore evidence, rollback evidence and a change reference. PR #176's head branch is not in the push trigger. The Cloudflare v95 deployment is API-sourced and no GitHub deploy workflow run was found for its source commit. Therefore the exact deployment actor/token/trigger remains BELUM DIKETAHUI and the deployment is not evidenced as passing the documented release gate.


## 12. Playwright v95 public route capture result

- Workflow: Gate 0 Public Baseline Capture #53195327289, job #164729936909, final conclusion FAILURE. Artifact ID `18423388558`; archive SHA-256 `958a1dc107e3c830b2482e29581adc8b1f6e842402f262a7689e580c95e5d1bc`; [artifact download](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53195327289/artifacts/18423388558).
- Direct GET route checks: 28 checked, 26 matched prior observed status. Two regressions: `/hero/03-expert-support.webp` returned 404 (expected 200) and `/hero/1795070629700.webp` returned 404 (expected 200). All other route statuses matched, including root/privacy/terms/admin/owner login and API health/config/market routes.
- Screenshot capture: 17/17 captures returned HTTP 403 with title `Just a moment...` (Cloudflare edge challenge). No screenshot was accepted as a valid page capture and no pixel/SSIM comparison was performed. The screenshots are challenge pages, not application visuals.
- The source route contract still expects both hero assets to return 200, while `tests/legacy-decommission.test.mjs` asserts the obsolete asset names are absent from UI/static asset source. This is a conflicting public asset contract that remains unresolved; no public asset or route was changed.


## 13. Cloudflare edge challenge configuration

Read-only zone settings for `biner.my.id` show `browser_check=on`, `security_level=medium`, `challenge_ttl=1800`, and Bot Management `fight_mode=true` with JS detection enabled. Zone WAF setting is `off`; no `http_request_firewall_managed` entrypoint ruleset was found (API returned 404/no entrypoint). These settings are consistent with the GitHub Playwright 403 challenge pattern, but the exact security event/rule that challenged each request remains BELUM DIKETAHUI. No security setting was changed.
