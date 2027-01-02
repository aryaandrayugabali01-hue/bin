# Gate 0 Run 536 — Deployed v89 source, production D1, Owner bootstrap and product-parity audit

- Captured: 2026-12-26T16:37:41.984Z / 2026-12-26 23:37:41.984+07:00 Asia/Jakarta
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Repository: `aryaandrayugabali01-hue/bin`
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch before this run: `audit/gate0-v11` at `a13eb1b28108b403d5bed38472f1cb153bcf43d1`
- Active Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Execution mode: deployed-source read, Cloudflare observability read, D1 SELECT/read-only, GitHub source/CI read, isolated QA restore evidence. No production mutation.

## 1. Production D1 snapshot — read-only

The live schema query returned 24 application tables and 60 table/trigger objects. `d1_migrations` contains 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`.

Aggregate results:
- `users`: 1 Admin CLOSED, 11 Members CLOSED; zero ACTIVE Admins and zero ACTIVE Members.
- Owner rows: 0. `owner_guard` rows: 0.
- `admin_user_assignments`: table absent. `users.auth_epoch`: column absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`: 0 rows.
- `koin_policy_batches`: 0 rows. Production has no `koin_policy_batches` insert/update retirement triggers.
- Legacy `wallets`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`: 0 rows.
- Existing stake trigger still allows up to 100,000.00 Koin. Migrations 0031–0033 and candidate 0035/0039/0040 are not live.

The users schema has `status DEFAULT 'ACTIVE'` and no `auth_epoch`. All 12 existing records have the same `updated_at`: `2026-12-26T15:23:40.944Z`. Aggregated `audit_logs` shows registration, Google login/logout, profile update and Admin login events, but no status/close/disable event explaining the mass CLOSED state. A Worker telemetry query for D1 writes from 15:15Z–15:35Z returned zero matching events. Cause of the status change remains **BELUM DIKETAHUI**.

D1 read-only query metadata: `rows_written=0`, `changed_db=false`. No PII, user IDs, credential values or secret values were read.

## 2. Worker v89 source bundle — deployed source, not repository inference

Cloudflare GET of the active Worker content and source map was successful. The deployed v89 bundle differs from current main in these product-critical areas:

1. **Top Up UI:** deployed v89 still contains an enabled `Pratinjau Detail Top Up` action and `koin-topup-detail` route backed by `memberKoinTopUpDetailView`. Current main `src/ui.js:5173-5176` has only the Top Up tab plus a disabled `Segera Hadir` placeholder; no detail view is present. Production is behind the approved inert-placeholder contract.
2. **Market symbols:** deployed v89 Member Home/Arena source still lists legacy `.vxc` symbols, including XAUUSD/BTCUSD/EURUSD, CADJPY/EURCAD and XAGUSD. Current main `src/ui.js:5079` uses exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. The deployed Koin screen is not at canonical-symbol parity.
3. **Batch API:** deployed v89 `GET /api/admin/koin/batches` still reads and returns archived batch rows. Current main `src/koin-engine.js:519-520` returns HTTP 410 `LEGACY_FEATURE_DISABLED`. The production endpoint is behind the retired-BATCH contract.
4. **Legacy cash APIs:** deployed v89 source has explicit legacy-route handling returning 410 for wallet/deposit/withdrawal/exchange/trading and Dipay invoice/callback operations. Current main `src/index.js:574-615` retains the same disabled-API guard. No active cash transaction was observed from these routes in this source audit.

## 3. Current main — Global Winrate default mismatch

Current main `src/ui.js:4626-4627` derives `globalValue` as an empty string when no policy exists and displays `Belum dikonfigurasi`; the slider is therefore not prefilled with 50.00%.

The exact restored-production-snapshot workflow #620 applied candidate migrations in isolated local D1 and reported:
- `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR`
- `GLOBAL_POLICY_STATE: NOT_CONFIGURED`
- `GLOBAL_POLICY_ROWS: 0`
- `ACTIVE_GLOBAL_POLICY_ROWS: 0`

Candidate migration 0031 seeds 50.00% only when an active Admin exists at migration time. The candidate changes the actor to Admin-only. With the current production snapshot containing no active Admin, the seed is skipped; after migration 0031 is marked applied, later Admin creation does not automatically rerun it. Current Admin UI also does not default the first value to 50.00%. This is an unresolved product-contract gap against BOS's 15 December amendment.

## 4. Owner bootstrap and credentials

Cloudflare Worker secret-name listing returned only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap names are absent; no values were accessed.

The candidate PR #170 does contain a viable direct-credential Owner bootstrap path: `resolveOwnerAuthMode` accepts the paired `OWNER_USERNAME` + `OWNER_PASSWORD` secrets as `DIRECT_CREDENTIALS` even when no Owner exists; `ensureOwnerControlUser` then creates the singleton and `owner_guard`. This path does not require an existing ACTIVE Member. The separate bootstrap-key route does require an ACTIVE Member session. Production still cannot use either path because the Owner secrets are absent and Worker v89 lacks the required schema-aware auth generation.

## 5. Candidate CI and review state

- PR #170: Draft/open/unmerged; head `0dd1d0dcc091e6d6730af32042b828de8c24107e`; formal review submissions: 0; requested reviewers: none.
- Candidate CI #3786: PASS; 489 tests, 1 skipped; deploy job skipped.
- Exact restored-production-D1 workflow #620: PASS; 489 tests, 0 skipped; production snapshot export read-only, restore/migrations only in isolated local D1.
- Audit-branch CI #3797: PASS. Audit-branch restore #622: skipped because the documentation-only push did not trigger the restore sentinel.
- Restore #620 proves the candidate migration chain on an isolated copy of D1 0028; it does not authorize production deployment.

## 6. Public baseline and screenshot attempt

Web retrieval of `https://biner.my.id/`, `/robots.txt` and `/sitemap.xml` returned a tool-level inaccessible result, not an HTTP status. Cloudflare Browser Rendering screenshot request at viewport 390×844 returned HTTP 429 with Retry-After 26,447 seconds. Do not retry Browser Rendering before that interval expires. No screenshot or screenshot SHA-256 was created in this run; PUBLIC_BASELINE remains PARTIAL.

## 7. Current decision

**GATE 0 = NO-GO.** New evidence confirms production source parity gaps (Top Up detail route, legacy symbols, batch listing), missing Owner secrets/schema, all existing accounts CLOSED, missing Admin assignment/auth generation, stake cap 100,000, absent Global policy/default 50, missing batch write guards, incomplete Market Reference, and incomplete public screenshots/HTTP matrix.

No public/auth pages, production Worker, production D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain or traffic were changed. All D1 access was read-only; local restore evidence remains isolated.

## 8. Next exact task

`G0-537-OWNER-DIRECT-CREDENTIAL-AND-GLOBAL-50-DEFAULT-QA-ACCEPTANCE-001`

Rehearse direct Owner credential bootstrap and Admin creation only in isolated QA; verify the first Global Winrate policy and Admin UI default against the explicit 50.00% amendment; preserve production NO-GO and do not deploy or mutate production.
