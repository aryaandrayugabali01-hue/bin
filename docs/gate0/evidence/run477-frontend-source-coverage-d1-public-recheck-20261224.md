# Run 477 — Frontend source coverage, production D1 and public baseline

**Timestamp:** 2026-12-24T17:28:20+07:00 (Asia/Jakarta)  
**Task:** G0-477-FRONTEND-SOURCE-COVERAGE-D1-PUBLIC-RECHECK  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `sha256sum` matched and `unzip -t` passed.  
**Repository:** main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this run `1c13023de0cb3c684aae3c745b1e0c0bdbc23578`.  
**Production:** Worker `biner` v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Frontend source map

Current main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` (5,520 lines). Member screens are SPA state keys, not independent URL routes. Direct deep-link/reload behavior is **BELUM DIKETAHUI**.

| Artboard | State key | Renderer |
|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, line 5060 |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, line 5079 |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, line 5158 |
| 04 Log Ronde | `results` | `memberKoinLogView()`, line 5165 |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, line 5210 |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, line 5227 |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, line 5284 |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, line 5330 |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, line 5339 |

Shared ownership: header/bottom nav markup line 3797; drawer `globalMenu()` 3938; navigation/back-stack `memberNavigate()` 4837, `memberBack()` 4848, `memberNavTarget()` 4856; route allowlist/render override `render()` 5351. Data load `loadMemberKoinData()` 4903 uses `Promise.allSettled` for policy/account/rounds and optional ledger; polling `updateMemberKoinPolling()` 4930 is 2s with RUNNING rounds, otherwise 30s; shared empty state `memberKoinEmptyState()` 5055.

### Fourteen derived states

| Artboard | Source | Finding |
|---|---|---|
| 10 Drawer | `globalMenu()` 3938 | Drawer links and open state. |
| 11 Symbol picker | `memberKoinModalHtml('stage')`, `memberKoinAllSymbolsView()` 5099 | Four symbols; quotes/chart are placeholders. |
| 12 Preview/Confirm | `memberKoinModalHtml('preview')` → `memberKoinConfirmHtml()` 5117 | One sheet; disclosure is not the exact BOS sentence. |
| 13 Submit loading | `state.koinBusy`, `submitMemberKoinRound()` 4957 | Same sheet shows busy state. |
| 14 Processing | `submitMemberKoinRound()` 4957; loader 4903 | No dedicated persistent pending/reconnect/reconciliation screen. |
| 15 Active round | `memberKoinRoundsView()` 5158; `memberKoinRoundCard()` 4949 | Only RUNNING rounds; no countdown; unknown nonterminal outcome can show “SELESAI”. |
| 16 Outcome | `memberKoinOutcomeModalHtml()` 5129 | MENANG/KALAH presentation exists. |
| 17 Round detail | `memberKoinRoundDetailView()` 5181 | Renderer exists; browser acceptance unknown. |
| 18 Ledger detail | `memberKoinLedgerDetailView()` 5239 | Renderer exists; production ledger is empty. |
| 19 Notification detail | `memberKoinNotificationDetailView()` 5260 | Renderer exists; A/B ownership acceptance open. |
| 20 Profile subpages | `memberKoinAccountView()` 5302; `memberKoinPasswordView()` 5311; `memberKoinVerificationView()` 5316; `memberKoinSettingsView()` 5324 | Device/session management and persisted preferences not evidenced. |
| 21 Logout confirmation | `memberKoinLogoutConfirmHtml()` 5154 | Confirmation exists. |
| 22 Empty states | `memberKoinEmptyState()` 5055 | Shared helper exists. |
| 23 Top Up placeholder | `memberKoinLogView()` 5165 | Disabled “Segera Hadir”; no active Top Up API/modal in Member Koin view. |

## Navigation, CSS and Admin

The bottom nav markup at line 3797 is Home → Arena → Log → Profil, but the locked order is Beranda → Log → Arena → Profil. `memberNavTarget()` maps `all-symbols` to Arena, `koin-round-detail` to Log and Profile security subpages to Profil, so some secondary states still highlight a parent tab. Current tests assert the old nav order.

CSS is inline in `src/ui.js` from line 6; no separate Member stylesheet was found. Koin component rules are lines 3226–3313 with 360/390/391–430/760/761 breakpoints. Admin Koin form rules are lines 3763–3776; Admin overview/responsive rules are around 3001–3034. Public/auth and legacy CSS share this file.

Admin `adminView()` is lines 4609–4695. Global form is line 4684; Per User form line 4686; generic Audit tab line 4694 reads `/api/admin/audit`. Global/Per User share one Winrate panel; the third mockup is not a dedicated Koin policy-audit screen. No Winrate pause, effective-time, expiry/disable or editable reason control is exposed. The UI fetches Koin overview/policies but does not wire `/api/admin/koin/audit`.

Direct test declaration inventory on main: `member-koin-ui` 28; `koin-member-detail-ui` 5; `user-navigation` 6; `user-runtime` 2; `notifications-runtime` 6; `admin-winrate-slider` 6; `koin-admin-ui` 3; `product-contract-reconciliation` 8. Total 64 declarations, not browser acceptance. `member-koin-noncash-ui.test.mjs` is absent from main (404). Legacy `stage1-visual-first.test.mjs` has 38 declarations with old IDR/sample-fixture expectations and is not final v1.1 acceptance. Stale test assertions include old nav order and Global Winrate unconfigured until Admin save, conflicting with the approved 50.00% initial default.

## Fresh production D1 snapshot

Read-only D1 inventory: 26 tables; latest migration 0028; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent; 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 `owner_guard` rows. Koin accounts, Admin operations, ledger, rounds, policy versions, policy audit and batch rows are all zero. All D1 queries were SELECT/PRAGMA only with `rows_written=0` and `changed_db=false`.

## Public baseline and QA

Cloudflare confirms the `biner.my.id` zone is active and the enabled Worker custom domain maps to service `biner`. DNS inventory has a proxied AAAA `100::` and Google verification TXT. Source route families: root/index landing and root login/register states; privacy/privacy-policy; terms/terms-of-service; admin/admin-login and owner/owner-login; public GET health/config/market APIs; favicon redirect; manifest; MOU UUID route 410; unknown paths 404. Source-expected statuses are not live measurements.

Public DNS/HTTP retry failed in this environment: `getent ahosts` exit 2, `curl -I https://biner.my.id/` exit 6, and web open reported inaccessible. This does not establish downtime. Live HTTP status, screenshots and screenshot hashes remain **BELUM DIKETAHUI**.

Audit branch head `1c13023de0cb3c684aae3c745b1e0c0bdbc23578`: CI #2928 / `51557834009` SUCCESS; restore #297 / `51557834220` SKIPPED; PR #60 has no submitted reviews. QA PR #170 head `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`: CI #2903 / `51530445599` SUCCESS (476/476); restore #278 / `51530436078` SUCCESS; deployment skipped; PR remains Draft with zero reviews.

**Decision: GATE 0 NO-GO.** No public page, production Worker, D1, balance, ledger, round, settlement, user, secret, domain, binding or traffic was changed. No production migration, provisioning or deployment occurred.

**Next exact task:** finish Gate 0 item 2 from an external browser/network vantage: live HTTP status for each source-mapped public/auth route, consistent viewport screenshots and SHA-256 evidence. Keep Owner/assignment candidate QA-only pending independent security review and positive rollback acceptance.
