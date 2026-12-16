# Run 129 — External consumer inventory and post-merge production verification

**Timestamp:** 2026-12-13T06:29:30+07:00 (Asia/Jakarta)  
**Task ID:** `G0-API-EXTERNAL-CONSUMER-INVENTORY-129`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Production release detected

- PR #47 was merged at `2026-12-12T23:26:31Z`; merge commit `431a01a8738d7545fa4ba40d4486e43927562db0`.
- GitHub Actions #661 on that merge commit completed SUCCESS: validation job PASS; production Worker deploy job PASS.
- Current main: `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Cloudflare architecture read at `2026-12-12T23:29:30.877Z`: Worker `biner`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`, active version `e351eadc-1f96-475b-b238-1576beef7673`, 100% traffic; domain `biner.my.id`; D1 binding `DB` → `biner-db`.
- This production deployment was detected after the merge; this automation run did not perform the merge or deployment.
- Merge diff: `src/index.js` removed 1,360 lines of retired backend handlers/helpers. `src/ui.js` blob stayed `0684d2e277ace2bf081a4b21ee8385c4348d255e`; `src/legal-pages.js` stayed `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`.
- The old and current `src/index.js` public tail differs only by removal of the unreachable MOU renderer after the existing explicit `/mou/{uuid}` HTTP 410 branch. Root/app-shell and privacy/terms render branches remain. No public/auth UI source or legal-page source changed.
- Current Worker diagram lists the custom domain, existing D1 binding and workers.dev. It reports no Durable Object, Queue or named service-binding relationship. This does not reveal arbitrary direct HTTP callers.

## First-party source consumer map

Current `src/ui.js` still contains legacy calls for:
- Member wallet/transactions/deposit/withdrawal/exchange.
- Dipay invoice creation/status.
- Trading open/positions.
- Admin overview/deposit/withdrawal/trade/wallet-adjust/MOU.
- Owner activity/deposit/withdrawal.
- MOU template client signing.

The current `src/index.js` `isLegacyFinancialApiRoute` guard returns HTTP 410 before handler dispatch for the retired financial/trading/Dipay/MOU routes and query variants of `/api/market`. `GET /mou/{uuid}` also returns 410. These first-party UI fragments are therefore stale consumers of disabled routes; they remain in `src/ui.js` and are not removed by PR #47.

Active first-party API paths still include auth, profile, notifications, Admin user/audit, Owner admin/system/audit, health/config, and the default public market snapshot. Production `/api/config` source reports `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`, and `rounds.enabled=false`.

## External provider/consumer findings

- Dipay integration constants remain in `src/index.js`: provider API base `https://www.dipayuk.com/api` and callback URL `https://biner.my.id/api/dipay/callback`. The callback and invoice routes are guarded to 410 in current main. Provider dashboard callback registration, account-side webhook settings and any live external retries are **BELUM DIKETAHUI**.
- Google OAuth remains an active external identity provider; the default callback URI is `https://biner.my.id/api/auth/google/callback`. Google console redirect registration is not accessible from repository/Worker architecture evidence and remains **BELUM DIKETAHUI**.
- Market data providers are outbound dependencies from `src/market-data.js`; they are not inbound API consumers. Koin Market Reference state/freshness contract remains separate and incomplete.
- MOU client code remains in `src/ui.js`/`src/mou-template.js`, but its same-origin signing endpoint and page route are disabled. Provider/third-party MOU consumers are **BELUM DIKETAHUI**.

## Post-deploy D1 verification

- Live D1 remains `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 tables, 22 applied migrations; latest remains `0022_dipay_qris_invoices.sql`.
- No Koin/winrate tables. Counts: wallets 18; legacy ledger 0; positions 0; deposits 0; withdrawals 0; exchange trades 0; MOU documents 0; idempotency requests 0; notifications 0; owner_guard 0.
- Post-deploy migration query was SELECT-only; `rows_written=0`; no D1 schema/data change detected.

## PR #38 candidate status

- PR #38 remains draft/unmerged, base `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, head `daf7863721870d19c1e8f2a383d506002a3b1f90`, mergeable=false.
- Production main has no Koin API/schema; current `wrangler.jsonc` has no `KOIN_ROUND_ALARM` Durable Object binding.
- Exact-head CI for the strict Admin readiness test is still unavailable. Earlier CI #638 is for a different commit.

## Decision

- **External consumer inventory: PARTIAL / NO-GO.** First-party references are mapped; Dipay provider dashboard, Google OAuth console and any direct external HTTP callers remain BELUM DIKETAHUI.
- **Public/auth baseline:** UI/legal source unchanged by PR #47; historical approved screenshot provenance and a fresh live HTTP screenshot set remain incomplete.
- **Production:** Worker source deployment advanced through PR #47/Actions #661; D1, balances, ledger, rounds, settlements and users were not changed by that deployment.
- **Overall Gate 0: NO-GO.** No Koin functional integration or migration is authorized by this evidence.
