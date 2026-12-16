# Run 199 — registration rate-limit race fix and Gate 0 evidence refresh

**Observed:** 2026-12-15T08:31:42+07:00 (Asia/Jakarta).  
**Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — recomputed PASS; archive extracted and root README/master-plan authority rechecked.

## Identity and live resources

- Repository `aryaandrayugabali01-hue/bin`, production `main` `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Existing audit branch `audit/gate0-v11`, starting head `989518cae079e2273f8e66d83b47b3102c03df93`.
- Existing Owner/auth candidate branch `fix/gate0-owner-guard-main-20261214`; updated candidate head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`; PR #62 remains OPEN/DRAFT, base `main`, zero review submissions and zero requested reviewers.
- Worker `biner`, active version 79 `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic; deployment created `2026-12-14T18:08:22.110488Z`. Custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker version metadata exposes only secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- Exact Worker-version-to-Git-commit annotation is not exposed by the version metadata; deployment chronology aligns with main's successful CI/deploy run #1028, but the direct commit mapping remains BELUM DIKETAHUI.

## Production D1 — SELECT-only

- 22 applied migrations; latest `0022_dipay_qris_invoices.sql`; 19 user-visible tables (18 application tables plus `d1_migrations`).
- Aggregate counts: users 4 (1 Admin, 3 Member), Owner 0, `owner_guard` 0, sessions 3, `auth_attempts` 0, `audit_logs` 10, legacy wallets 18, ledger 0, positions 0, deposits 0, withdrawals 0, exchanges 0, idempotency requests 0, notifications 0.
- Read-only D1 query metadata: `rows_read=39`, `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration/restore was run.

## Security defect found and candidate fix

- Current production main's `POST /api/auth/register` used a separate `authBlocked()` SELECT followed by `rateLimitAuth(..., false)` increment. Concurrent requests from one IP could pass the read before increments committed.
- Candidate branch already had atomic dual-scope admission for Owner/Admin control login and Member password login, but registration still used the non-atomic path.
- Updated PR #62 candidate only: `src/index.js` now calls `admitDualRateLimitAttempt(env, [registrationKey])` before validation; successful registration retains the existing limiter-clear behavior.
- Added a source regression in `tests/auth-registration-regression.test.mjs`.
- Added a real Worker + isolated Wrangler local-D1 regression in `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: 24 concurrent invalid registrations from one synthetic IP; acceptance expects 8 requests to reach validation and return 400, 16 to receive 429, persisted attempts capped at 8, a 15-minute block, and zero user/session side effects. A separate valid synthetic registration verifies the existing successful-registration limiter-clear behavior.
- Candidate commit: `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`; three files changed. No production/main change.
- CI run #1136 / `49439563105` on this exact head was IN_PROGRESS at capture. Prior candidate head `eb374f2042ab41d21701d7875ce860654b5d8fe1` passed run #1125, 322/322 tests, including local-D1 Owner bootstrap/control-login and Owner/Member concurrent login limiter tests. No pass is claimed for the new registration test until run #1136 completes.

## Public/auth baseline revalidation

Compared the v65 public screenshot source commit `e11a6a5e5370b452828a695d638af722f05c9adf` with current main:

- `src/public-shell.js` blob `6434c250fd31318fcda08d19b8545d2073522eec` — identical.
- `src/legal-pages.js` blob `83f212262ac46d6ccbe3fa48a3a26c7503663d6c` — identical.
- `publicLandingView()` — exact function content identical (7,788 characters).
- `authView()` — exact function content identical (6,184 characters).
- `src/ui.js` as a whole has changed for Member/Admin work, but the extracted public landing and auth rendering functions are byte-identical to the v65 baseline.
- Last stored public screenshot remains the 390×844 Chrome 152/DPR 1 capture from 2026-12-12, decoded-image SHA-256 `f96ec4e8095e538396aab08328697f574bb288daceb33e67ac2767e72c618d5b`. No new screenshot was captured in this run. Historical approved same-route pixel reference remains BELUM DIKETAHUI; pixel/SSIM diff remains NOT RUN.

## Market Reference source audit

Current main source `src/market-data.js`:

- `TRADE_INTERVALS` supports `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; required `30m` is absent (lines 1–3).
- Providers are Binance, Kraken, and CoinGecko. GOLD maps to PAXG proxy, not direct XAU/USD.
- Legacy ticker bases are PAXG, BTC, ETH, BNB, SOL, XRP; no EUR/USD mapping. Public ticker cache TTL is 5 seconds with stale fallback up to 60 seconds; symbol-specific request timeout is 7 seconds.
- `getLiveTradeMarketData` supports only PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and does not include EUR/USD or 30m.
- Current router returns 410 `LEGACY_FEATURE_DISABLED` for `GET /api/market?symbol=...` or `?rates=...`; plain `GET /api/market` serves the legacy public ticker snapshot.
- Required visual-only reference set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframes 1m/5m/15m/30m/1H is not currently wired. Koin-specific freshness/stale/loading/error/fallback acceptance remains BELUM DIKETAHUI. Market data is not an outcome source.

## Gate 0 decision

**NO-GO.** Current main still reports Koin engine/Admin Winrate NOT_CONFIGURED and rounds disabled; production D1 has no Koin account/ledger/reservation/round/outcome/policy/batch/snapshot schema. Owner credentials/bootstrap secrets and Owner/guard row are absent; PR #62 has no independent review and is not deployed. The new registration limiter fix is candidate-only and CI is pending. Market Reference is incompatible with the locked symbols/timeframes and the symbol-specific route is retired. Public paired screenshot/pixel comparison, external API consumer ownership, production restore and Worker rollback acceptance remain incomplete.

## Production impact

No production public/auth UI source, main branch, Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. The auth API candidate changed only on the non-production PR #62 branch. All D1 queries were SELECT-only. No production deployment occurred.

## Next exact task

`G0-R200-PR62-INDEPENDENT-SECURITY-REVIEW-AND-OWNER-READINESS`; after exact-head CI, continue Owner secret/readiness evidence and the remaining independent Gate 0 items. Keep Gate 0 NO-GO and production unchanged.


## CI closeout addendum

- Candidate branch `fix/gate0-owner-guard-main-20261214`, exact head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`.
- GitHub Actions #1136 / `49439563105`: SUCCESS; `npm run source:pack`, `npm run check`, and `npm test` passed; **324/324 tests, 0 failed, 0 skipped**.
- The new local Wrangler/D1 registration concurrency test passed as subtest 138. The source regression passed as subtest 22.
- Production deployment job: SKIPPED. PR #62 remains open/draft with no review submissions. Candidate is not deployed; production main/Worker/D1/auth state unchanged.
