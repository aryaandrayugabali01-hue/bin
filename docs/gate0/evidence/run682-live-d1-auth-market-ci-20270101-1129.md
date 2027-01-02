# Run G0-R682 — live D1, Admin provisioning, market and CI recheck

**Timestamp:** 2027-01-01T11:29:53+07:00 Asia/Jakarta  
**Task:** G0-682-LIVE-D1-AUTH-MARKET-CI-RECHECK-001  
**Mode:** production read-only inspection + isolated QA/non-production branch.  
**Decision:** Gate 0 remains **NO-GO**.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP CRC: PASS; no compressed-data errors.
- Internal `MANIFEST.json`: 64/64 file byte-count and SHA-256 checks PASS.
- Root README and named authority documents were reopened. The 19 December direct correction remains the active override for payout range, no Koin/IDR value, disabled Top Up and the four-symbol visual-only Market Reference.

## GitHub and production identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current `main`: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`
- Audit branch before this evidence commit: `a8a0682dc1e9f2057a428ea29523a79c2dacb3f9`
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028.
- No production Worker deployment, traffic change, binding change or secret update.

## Fresh production D1 read-only evidence

SELECT-only queries returned `rows_written=0` and `changed_db=false`.

- Users: Admin/CLOSED 1; Member/ACTIVE 5; Member/CLOSED 11; Owner rows 0.
- `owner_guard` rows 0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows each.
- `admin_user_assignments` and `koin_topup_orders` do not exist.
- `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Live trigger `koin_round_validate_stake_bounds` still permits 10,000,000 cents = 100,000.00 Koin; required new-round maximum is 5,000,000 cents = 50,000.00 Koin.
- `koin_policy_batches` has a no-delete trigger only; no INSERT/UPDATE retirement trigger was found.

## Source findings

- Current-main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` still accepts legacy `ADMIN_USERNAME` / `ADMIN_PASSWORD` bindings and can call `ensureControlUser()` to create an Admin during direct credential login. This violates manual Owner-only provisioning.
- Created non-production branch `fix/gate0-admin-owner-provisioning-20270101` and Draft PR [#183](https://github.com/aryaandrayugabali01-hue/bin/pull/183), head `d84cb6fb9757c745f0342efe55a0551846ba2414`. The minimal fix makes direct bootstrap Owner-only and allows Admin login only for an existing active managed Admin password hash. Regression coverage includes legacy-secret rejection, missing credentials, wrong/correct managed password, Owner bootstrap and the guard itself.
- PR #183 CI run [53088593011](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53088593011): full isolated D1 migration PASS; source/regression validation was still in progress at this snapshot. No pass is claimed.
- PR #170 candidate head `0b69e95d0204aa2799cba80a3425e4bcbdb32ae5` is 211 commits ahead and 1 behind current main, with 62 changed files. Its exact-head G0-537 QA run [53084309497](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53084309497) and isolated snapshot restore run [53084309482](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53084309482) both passed. The restore exported production D1 read-only, restored to isolated local D1, applied candidate migrations and verified integrity; no production D1 write. The branch is too broad and based on an older main to merge as a minimal Owner fix.
- PR #180 exact-head CI [53085463879](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53085463879) passed, including full local migration and source/regression validation. PR #180 is still Draft/open/unmerged; it reconciles the README and active authority document with the 19 December rules.
- PR #182 CI [53088314081](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53088314081) failed: 406 passed, 2 failed. Both failures are product-authority assertions in `tests/product-contract-reconciliation.test.mjs` because the candidate requires the conflicting three-rule authority. It must not be merged under the current 19 December instruction.
- PR #127 is already merged (2026-12-19); no action required.

## Market Reference source audit

- `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` currently serves PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker data from Kraken, Binance and CoinGecko.
- It has no EUR/USD or XAU/USD mapping, candle endpoint or timeframe support.
- `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` renders the four approved Member symbols only as placeholders (“Feed visual belum tersedia”); no complete 1m/5m/15m/30m/1H Member timeframe control is evidenced.
- Market Reference therefore remains incomplete and unverified as a visual-only feed.

## Public baseline

- Cloudflare Browser Rendering content retrieval of `https://biner.my.id/` returned title `Biner | BINER` and 571,415 UTF-8 HTML bytes. The content endpoint did not expose an origin HTTP status; no new HTTP status is inferred.
- Fresh route status evidence remains 7/12. Existing accepted evidence remains 48/48 historical captures and 24/24 accepted visual pairs. No new screenshot or full same-viewport route refresh was produced in this run.

## Change boundary

- Changed only the non-production GitHub branch for PR #183 and the audit branch documentation.
- Production public/auth pages, Worker, D1, bindings, secrets, users, balances, ledger, rounds and settlements: **unchanged**.
- No production migration, DDL or DML.

## Next exact task

Poll PR #183 exact-head CI and fix any failing regression. Then inspect current-main session-cookie role binding and Admin assignment isolation against the D1 0028 snapshot; keep production NO-GO until Owner, assignments, schema parity, market, full public baseline, restore/rollback and acceptance evidence are complete.


## Follow-up recheck — 2027-01-01 11:39 WIB

- Worker settings metadata binding names: `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_USERNAME2`, `ADMIN_PASSWORD2`. No `OWNER_USERNAME` or `OWNER_PASSWORD` binding name is present. Owner bootstrap cannot be accepted from the live Worker configuration.
- Member render allowlist in `src/ui.js` restricts Member state to Koin pages/states; legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` views are excluded and reset to `home`. Active `memberKoin*` view functions contain no `Rp`, `IDR`, `kurs` or `DATA CONTOH`. Those strings remain in legacy non-Member view source only.
- The Log Top Up tab shows a disabled `Segera Hadir` button and text stating no payment or Koin addition; no Top Up API route or action is referenced by the Member UI.
- Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` supports the four approved symbols, durations 15/30/45/60/300 seconds, stake 100.00–50,000.00 Koin, GLOBAL/PER_USER probability policy and a separate 85–95% profit component. Win amount uses integer cents and ceiling division; total payout is stake plus profit. No active `BATCH_QUOTA` mode/allocation code is present. These are main-source facts only, not proof that Worker v89 runs this code.
- Member preview currently displays “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It displays an effective-winrate label and scope, but the exact required BOS disclosure sentence is absent. This remains an acceptance blocker.
- PR #183 first CI run #53088593011 failed 3 assertions because old runtime fixtures expected direct Admin secret bootstrap and the source assertion still expected legacy Admin secret references. Managed-Admin fixtures and source assertions were corrected. New exact-head run #53089414105 is in progress; no pass is claimed.


## Authority overlay verification — 2027-01-01 11:42 WIB

The ZIP's 11 December README/decision documents still contain the older `r=0.89–0.95`, retain `BATCH_QUOTA`, and describe an internal source scale of 100. The direct 19 December BOS override supplied for this run supersedes those exact decisions: `r=0.85–0.95` inclusive, step 0.01; `BATCH_QUOTA` retired; no Koin/Rupiah value or exchange rate; no `1 Koin = Rp100`. The internal scale note is not an exchange rate and must not be surfaced as a money conversion. Current-main Koin engine source uses 85–95 and PROBABILITY only, consistent with the direct override.


## PR #183 exact-head CI result — 2027-01-01 11:43:54 WIB

- Draft PR #183 head `13ee9a7a5a5c1bf776de0a07531c76b80fe3cf07`, base current main `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`, 4 files changed.
- Exact-head workflow [53089804661](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53089804661): **SUCCESS**. Full isolated D1 migration history passed; source/regression suite passed **422/422, 0 failed** (119,461 ms). No production deploy step executed.
- The first test run exposed stale fixtures and source assertions; these were corrected. The final test file is rebuilt from current main and contains only the intended managed-Admin fixture changes, not duplicated content.
- PR #183 remains Draft/open/unmerged. The fix is validated in CI but not yet in main or production.


## A/B account-isolation test coverage — 2027-01-01 11:44 WIB

Current-main test evidence:
- `tests/koin-engine-d1.integration.test.mjs`: synthetic Member A/B account summaries (round statistics), round lists and ledger reads ignore foreign `user_id`; a Member B request for Member A's round detail returns 404 `ROUND_NOT_FOUND`.
- `tests/gate0-koin-account-isolation.test.mjs`: foreign `user_id` query values do not override the authenticated user for Koin account, round list and ledger.
- `tests/user-runtime.test.mjs`: profile update remains session-owned and ignores a foreign `user_id`.
- `tests/notifications-runtime.test.mjs`: notification reads and marks are scoped to the signed-in User.
- `tests/owner-scope.test.mjs` and `tests/role-isolation.test.mjs`: role-specific Owner/Admin/User route checks.
These are source/isolated-test evidence, not proof of deployed Worker v89 or production account data parity.
