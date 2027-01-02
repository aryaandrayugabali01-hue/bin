# Run 608 — Frontend 9 + 14 + 3 Artboard and Responsive Reconciliation

**Timestamp:** 2026-12-29T18:25:59+07:00 (Asia/Jakarta)  
**Task ID:** `G0-608-FRONTEND-14-STATE-AND-RESPONSIVE-ACCEPTANCE-RECONCILIATION-001`

## Authority package verification

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS.
- Manifest: 64/64 files.
- README is located at `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; its historical 0.89–0.95 and batch text is superseded only by the explicit BOS amendments. Active payout component is r=0.85–0.95 inclusive, step 0.01; Admin Winrate is a separate 0–100% outcome distribution; BATCH_QUOTA retired.

## Baseline identity

| Resource | Fresh observation |
|---|---|
| Repository main | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Audit branch before this run | `a03c00eb0d4b6b41759f5a6c2bde73314d952e86` |
| Worker | `biner`, version 89, 100% traffic |
| Worker version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Deployment ID | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 migration | 0028 |
| Mode | Production reads only; source inspection and QA branch; no production writes |

## Source files and tests inspected

- `src/ui.js` at main SHA above, blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- `tests/member-koin-ui.test.mjs`: 28 tests.
- `tests/koin-member-detail-ui.test.mjs`: 5 tests.
- `tests/koin-admin-ui.test.mjs`: 3 tests.
- `tests/stage1-visual-first.test.mjs`: secondary-nav assertions inspected.
- `package.json`: `npm test = node --test tests/*.test.mjs`; devDependency is Wrangler only; no browser automation package declared.

## 9 primary screens

All nine renderer functions are source-present:
1. Home — `memberKoinHomeView()`, line 5060.
2. Arena — `memberKoinArenaView()`, line 5079.
3. Active rounds — `memberKoinRoundsView()`, line 5158.
4. Round log — `memberKoinLogView()`, line 5165.
5. Statistics — `memberKoinStatsView()`, line 5210.
6. Koin bag — `memberKoinBagView()`, line 5227.
7. Profile/security — `memberKoinProfileView()`, line 5284.
8. Notifications — `memberKoinNotificationsView()`, line 5330.
9. Help — `memberKoinHelpView()`, line 5339.

Route keys are legacy/internal names: home, arena, contracts, results, profit, sim-wallet, profile, messages and help.

## 14 derived states

10. Drawer — `globalMenu()`, line 3938.  
11. Symbol picker — `memberKoinModalHtml('stage')`, line 5111; All Symbols route/renderer at line 5099.  
12. Preview — `memberKoinModalHtml('preview')` delegates to the shared confirmation sheet with no direction.  
13. Confirm — `memberKoinConfirmHtml(direction)`, line 5117; NAIK/TURUN update the same sheet.  
14. Processing — `submitMemberKoinRound()`, line 4957; busy flag, disabled button and processing label.  
15. Active round — `memberKoinRoundsView()`, line 5158.  
16. Terminal result — `memberKoinOutcomeModalHtml()`, line 5129; WIN/LOSS only, displayed as MENANG/KALAH.  
17. Round detail — `memberKoinRoundDetailView()`, line 5181.  
18. Ledger detail — `memberKoinLedgerDetailView()`, line 5239.  
19. Notification detail — `memberKoinNotificationDetailView()`, line 5260.  
20. Profile subpages — account/password/verification/settings at lines 5302–5324.  
21. Logout confirmation — `memberKoinLogoutConfirmHtml()`, line 5154.  
22. Empty states — `memberKoinEmptyState()`, line 5055, plus per-view empty branches.  
23. Top Up placeholder — Top Up tab in `memberKoinLogView()`, lines 5165–5177; disabled CTA, no API action, but category tab is still selectable.

## Three Admin Winrate artboards

- Global form: `adminView()`, line 4609; `admin-koin-global-form`, line 4684.
- Per User form: `admin-koin-user-form`, line 4686.
- Audit Log: `adminTab='audit-log'` and panel at line 4694; tab control at line 4815.
- Global and Per User are currently sections inside one Winrate panel; Audit Log is a separate Admin tab.

## Responsive acceptance

Koin-scoped CSS has source rules at `src/ui.js:3309–3313` for:
- max 760px;
- max 390px;
- max 360px;
- 391–430px;
- 761px and wider.

The Member test at `tests/member-koin-ui.test.mjs:185–204` checks that these media-query strings exist. It does not launch a browser or render screenshots at the target widths. No Member viewport captures or quantitative Member visual comparison were created in this run. Actual rendering at 360/390/430/desktop is **BELUM DIKETAHUI**.

## Concrete frontend gaps

1. Current bottom navigation order at `src/ui.js:3797` is Home → Arena → Log → Profil. The active ZIP requires Beranda → Log → Arena → Profil. The existing Member UI test at lines 260–269 asserts the old order, so current CI can pass while the active navigation requirement remains unmet.
2. `memberNavTarget()` at line 4856 maps All Symbols to Arena, round detail to Log, and profile subpages to Profil. `render()` applies the returned target to active navigation at line 5351. This highlights some secondary/detail pages contrary to the active no-highlight rule.
3. Top Up CTA is disabled and has no payment/API action, but the Top Up category tab remains selectable. Record as a UI acceptance mismatch; no payment/ledger mutation path was found in the active Member view.
4. The 14-state mapping is source-complete, but state-by-state browser screenshots and full empty/error/loading acceptance remain incomplete.
5. The three Admin artboards are source-mapped, but the inspected Koin Admin test file does not contain a dedicated audit-artboard test.

## Fresh production D1 read-only verification

D1 Studio enumerated 24 application tables. Migration ledger latest rows end at `0028_winrate_multiplier_contract.sql`. Non-PII counts:
- owner_guard: 0.
- users: 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members.
- koin_accounts: 0.
- koin_ledger: 0.
- koin_rounds: 0.
- koin_policy_versions: 0.

All SQL/PRAGMA statements were read-only. `rows_written=0`; no production mutation occurred.

## QA and release state

- Audit-branch Biner CI #4917 on pre-Run-608 HEAD `a03c00e`: SUCCESS.
- PR #170 exact candidate `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`: CI #52495459245 SUCCESS; snapshot restore #52495449413 SUCCESS; G0-537 Owner/Admin/Global-50 #52495449377 SUCCESS.
- PR #170 remains Draft/unmerged with zero formal reviews.
- PR #127 is merged.
- No production deploy, D1 write, account provisioning, balance/ledger/round/settlement change, secret change, public/auth change or traffic change.

## Decision

Frontend route/state source mapping is complete for 9 + 14 + 3 artboards. Frontend acceptance remains PARTIAL / NO-GO due the navigation order mismatch, secondary highlight behavior, selectable Top Up tab, and absent Member viewport/browser evidence. Overall Gate 0 remains **NO-GO** because production parity, Owner custody, market integration, independent review and live rollback/release acceptance are still open.
