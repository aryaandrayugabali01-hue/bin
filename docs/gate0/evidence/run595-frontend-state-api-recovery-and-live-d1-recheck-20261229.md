# Run 595 — Frontend state, API recovery, production D1 and market-reference recheck

**Task ID:** G0-595-FRONTEND-STATE-API-RECOVERY-LIVE-D1-RECHECK-001  
**Timestamp:** 2026-12-29T05:23:41+07:00 (Asia/Jakarta)  
**Mode:** Read-only production inspection; audit-branch documentation only.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256 observed: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP CRC/integrity passed. Embedded `MANIFEST.json`: 64/64 files verified by byte length and SHA-256. Package declares 9 Member main artboards, 14 derived states, 3 Admin Winrate artboards.
- BOS 19 December amendment remains controlling for payout: r=0.85–0.95 inclusive, step 0.01; Admin Winrate is separate outcome distribution; Koin has no IDR conversion.

## Repository and deployment identity

- Repository `aryaandrayugabali01-hue/bin`; main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch `audit/gate0-v11`; pre-run HEAD `56a931c190acd0cbf246e52d9a83a497e3fec95f`.
- PR #170 candidate HEAD `cff01d05321112c6669fe0df48776d34207cf23a`; PR remains open, Draft, unmerged; formal review count 0.
- Cloudflare Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; domain `biner.my.id`.

## Frontend route and state map

Current main source line map:
- 01 Beranda Gim: `home` → `memberKoinHomeView` (`src/ui.js:5060`).
- 02 Arena Tantangan: `arena` → `memberKoinArenaView` (`5079`).
- 03 Ronde Berjalan: `contracts` → `memberKoinRoundsView` (`5158`).
- 04 Log Ronde: `results` → `memberKoinLogView` (`5165`).
- 05 Statistik & Performa: `profit` → `memberKoinStatsView` (`5206`).
- 06 Tas Koin: `sim-wallet` → `memberKoinBagView` (`5227`).
- 07 Profil & Keamanan: `profile` → `memberKoinProfileView` (`5284`).
- 08 Notifikasi: `messages` → `memberKoinNotificationsView` (`5330`).
- 09 Pusat Bantuan: `help` → `memberKoinHelpView` (`5339`).

Fourteen derived states:
10 Drawer (`globalMenu`, 3938); 11 All Symbols (`memberKoinAllSymbolsView`, 5100; picker modal 5111); 12 Preview and 13 Confirmation (same sheet `memberKoinConfirmHtml`, 5126); 14 Processing (`submitMemberKoinRound`, 4957); 15 Active round (`memberKoinRoundsView`, 5158); 16 Result (`memberKoinOutcomeModalHtml`, 5129); 17 Round detail (5181); 18 Ledger detail (5239); 19 Notification detail (5260); 20 Profile subpages (account/password/verification/settings, 5302–5324); 21 Logout confirmation (5154); 22 shared empty states (5055); 23 Top Up placeholder (5176).

Shared ownership: bottom nav markup 3798–3801; drawer 3938–3942; tab mapping 4856–4867; renderer dispatch 5351; Koin CSS is in the inline stylesheet beginning at line 6 with responsive media queries.

Confirmed current-main gaps:
- Bottom nav order is Home/Arena/Log/Profil, not locked Home/Log/Arena/Profil.
- Round detail and profile subpages inherit active bottom tabs; drawer omits Ronde Berjalan, Statistik and Tas Koin.
- Arena primary `data-koin-symbol-search` appears once in markup and has no input handler; All Symbols search does have a handler.
- Closing preview removes the sheet but does not clear the previous `koinPreviewDirection`; processing disables confirm but not all direction/close controls.
- Confirmation copy at line 5126 does not render the exact required disclosure with effective winrate and GLOBAL/PER USER source.
- Round cards display `SELESAI` for unknown/null settled outcomes, although terminal UI is limited to MENANG/KALAH.
- Top Up is a selectable Log tab; only its inner CTA is disabled. Tas Koin has no Segera Hadir placeholder.
- `tests/member-koin-ui.test.mjs`: 28 declarations, 27 unique titles; `tests/koin-engine.test.mjs`: 19 declarations. Browser screenshots and 360/390/430/desktop smoke remain separate evidence.

## API and recovery

Member endpoints: GET `/api/koin/policy`; GET `/api/koin/account`; POST `/api/koin/rounds`; GET `/api/koin/rounds?status=all|active|finished`; GET `/api/koin/rounds/{uuid}`; GET `/api/koin/ledger?limit=1..100`.

Admin endpoints: GET `/api/admin/koin/overview`; GET `/api/admin/koin/policies`; POST `/api/admin/koin/policies/global`; POST `/api/admin/koin/policies/per-user`; POST `/api/admin/koin/pause`; POST `/api/admin/koin/accounts/{uuid}/provision`; GET `/api/admin/koin/accounts/{uuid}`; GET `/api/admin/koin/audit`; legacy GET `/api/admin/koin/batches` returns 410.

Member ownership is session-derived from `user.id`; SQL filters use that server identity. Round creation requires `Idempotency-Key`; unique `(user_id,idempotency_key)` prevents duplicate creation and same-key replay returns the existing round. Current main Koin Admin guard accepts both Admin and Owner sessions (`src/index.js:107-112`; `src/koin-engine.js:530-536)); PR #170 candidate is Admin-only but remains Draft/unmerged with no formal review.

Member GET account/rounds/round-detail/ledger call `settleDueRounds`; Admin overview also calls it globally, so these GETs may settle due rounds and mutate account/ledger state. Client uncertainty recovery stores the original payload and idempotency key in sessionStorage and replays the same POST; polling is 2s while active and 30s otherwise (`src/ui.js:4903-4948`). No dedicated GET-by-idempotency-key endpoint exists. No Koin Market Reference quote endpoint/provider integration exists in current handlers.

## Production D1 — read-only SQL

- `d1_migrations`: 28 rows; latest `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- D1 metadata: 24 application tables. Koin accounts, ledger, rounds, policy versions, policy audit and policy batches each contain 0 rows.
- `owner_guard` exists with 0 rows; Owner count 0; active Admin count 0; closed Admin count 1; `admin_user_assignments` absent; `auth_epoch` absent from `users` and `sessions`.
- `koin_policy_control` singleton exists and is not paused, but there is no Global policy row.
- `koin_accounts.available_cents/reserved_cents` are materialized balances read by `accountSummary`; ledger rows store deltas and after-balances. Round insert/settlement triggers update account counters and append ledger entries; ledger UPDATE/DELETE is blocked.
- Stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the locked 50,000.00 maximum.
- Production `koin_rounds` CHECK retains legacy `.vxc` symbols and BATCH_QUOTA fields; `koin_policy_versions` CHECK also mentions BATCH_QUOTA. The round insert trigger enforces PROBABILITY/no batch, but `koin_policy_batches` has only a no-delete trigger, no insert/update guard.
- Round settlement trigger requires `win_profit_percent` 85–95 and `total_multiplier_bp` 18,500–19,500; legacy `payout_factor_bp` must be NULL. This matches BOS's 19 December payout correction at schema level.
- Every SQL query returned `rows_written=0` and `changed_db=false`.

## Market provider recheck

Biquote public pages currently show BTCUSDT and ETHUSDT, plus XAUUSD and EURUSD pages, matching the four display instruments. Public docs describe REST and SignalR WebSocket; OHLC intervals include 1m, 5m, 15m, 30m and 1h. `allowStale=false` returns 404 after a quote is older than five minutes; default closed-market behavior may return the last quote. Anonymous REST limit is 15,000 requests/minute/IP; 429 includes Retry-After; 503 is documented. WebSocket subscriptions do not survive reconnect; resubscribe and fill gaps from history.

Biquote terms allow in-product use but prohibit exposing/redistributing raw feed through a public API. XAUUSD/EURUSD pages identify arwenprime.com as source; exact BTCUSDT/ETHUSDT underlying source and direct live REST payload remain BELUM DIKETAHUI. BINER has no Koin quote integration. Sources: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://biquote.io/crypto ; https://biquote.io/commodities/xauusd ; https://api.biquote.io/forex/eurusd .

## CI and release

- Main HEAD: Biner CI #2714 SUCCESS.
- Audit branch pre-run HEAD: Biner CI #4804 SUCCESS; `npm run check && npm test`; 442/442 passed, 0 failed, 0 skipped; production deploy job skipped.
- PR #170 candidate HEAD: CI #4782 SUCCESS, 498 passed / 0 failed / 1 skipped. Restore run #936 SUCCESS, 499/499 passed. Owner/Admin QA run #33 SUCCESS, 498 passed / 0 failed / 1 skipped. Candidate deployment jobs skipped.
- PR #170 remains Draft/unmerged; formal review count 0.
- Direct web retrieval of biner.my.id and Biquote JSON endpoints was unavailable; this does not establish either site is down.

## Gate 0 decision

**NO-GO remains.** Critical production parity, Owner/Admin bootstrap and authorization, schema cap/symbol/BATCH_QUOTA retirement, browser public baseline, market feed health/freshness/reconnect validation, and formal review/release evidence remain incomplete.

Public pages, production Worker, D1, balances, ledger, rounds, settlements and users were unchanged. No DDL/DML/migration/provisioning/deployment occurred. Only the existing audit branch receives documentation.

**Next task:** `G0-596-OWNER-ADMIN-PRODUCTION-PARITY-AND-REVIEW-ACCEPTANCE-001` — compare current-main and PR #170 Owner/Admin authorization on restored-D1 QA, reconcile the ZIP's Admin-only language, and document the remaining production bootstrap/release boundary without production writes.
