# Run 609 — Member Navigation Contract and Viewport Evidence

**Timestamp:** 2026-12-29T19:29:00+07:00 (Asia/Jakarta)  
**Task ID:** `G0-609-MEMBER-NAV-CONTRACT-AND-VIEWPORT-EVIDENCE-001`

## Authority verification

- File: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS.
- Manifest: 64 entries; all 64 size/SHA-256 checks PASS.
- Highest authority inspected: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; Master Plan, Gate 0 checklist, QA acceptance and 26-artboard register inspected. Later BOS amendments remain in force for PROBABILITY-only, BATCH_QUOTA retired, 50,000.00 Koin cap, non-cash Koin and r=0.85–0.95.

## Current identity

- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `762c6740c540e6b57bed7e2de10a307e88fe8bff`.
- PR #170 candidate: `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`; OPEN/DRAFT/UNMERGED; formal reviews=0; requested reviewers=none.
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Authoritative navigation requirements

Root README section 4.3, lines 208–225:
- Order: Beranda → Log → Arena → Profil.
- Only Beranda Gim, Log Ronde, Arena Tantangan and Profil & Pengaturan highlight their matching tab.
- Secondary screens 03/05/06/08/09 and all detail/subpages have no active bottom tab.
- Secondary screens have back control and contextual title.
- Drawer provides access to Ronde Berjalan, Statistik & Performa, Tas Koin, Notifikasi and Pusat Bantuan.

The ZIP mockup guide specifies 780×1688 PNGs (2× scale of 390×844). Reopened reference files:
- Home artboard SHA-256: `a740fa52361737fa612b5792c1b2ec04d5e874ca999f4a0ded1ee45abfee3c06`.
- Log artboard SHA-256: `12306d9b0644444f7a32463855de008f86bcf117efc1e2379fffe4487201d5ae`.
These are source mockups, not runtime screenshots.

## Source-proven mismatches

Main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`:
1. Lines 3797–3801 render `home → arena → results → profile`, while the active ZIP requires `home → results → arena → profile`.
2. `memberNavTarget()` lines 4856–4868 maps `all-symbols → arena`, `koin-round-detail → results`, and account/password/verification/settings subpages → profile. These secondary routes highlight primary tabs, contrary to the no-highlight rule. `koin-ledger-detail → sim-wallet` and `koin-notification-detail → messages` map to non-primary route keys and do not select a bottom tab.
3. Log markup lines 5173–5177 exposes a selectable Top Up category tab. The delegated click handler at line 5370+ accepts `games` and `topup`, updates local state and re-renders. The CTA within the placeholder is disabled, but the category tab itself is not disabled. No Top Up API is invoked by this Member view.
4. Responsive CSS breakpoints exist at lines 3309–3313. The existing test asserts only that CSS strings exist; it does not render or measure any viewport.

Test `tests/member-koin-ui.test.mjs` blob `504ba906ad31609dc993dbb60da262a347087d00`:
- Lines 185–204 check CSS/media-query string presence only.
- Lines 260–269 assert the incorrect `home → arena → results → profile` order. This is a false-green test relative to the active ZIP.
- The Top Up test asserts a disabled placeholder CTA but does not assert that the category tab is inert.

## Browser/viewport evidence

- `package.json` blob `5ce224a3336194fd0bce29eb16096afa3c8deceb` lists Wrangler as the only devDependency; the main repository tree has no Playwright/Puppeteer configuration or browser screenshot harness.
- No authenticated Member screenshot or rendered-layout measurement was produced for 360, 390, 430 or desktop.
- Direct web-reader access to `https://biner.my.id/` returned an internal access error. Container `curl -I -L` failed DNS resolution (exit 6, HTTP 000). These are execution-environment retrieval failures, not evidence of production outage.
- Existing accepted public baseline remains Run 575/582: 48/48 captures, 28/28 expected HTTP checks, 24/24 cross-host visual pairs. It does not satisfy Member viewport acceptance.

## QA and production state

- Audit branch Biner CI #4920 / run `52511286404`: SUCCESS on pre-run audit HEAD; source pack, dependency install, full local D1 migration history and validation passed; deploy job SKIPPED.
- PR #170 exact-head Biner CI #4898 / run `52495459245`: SUCCESS; 516 total, 515 passed, 0 failed, 1 skipped; deploy job SKIPPED.
- Exact candidate restore #`52495449413` and G0-537 Owner/Admin/Global-50 QA #`52495449377`: SUCCESS on isolated local D1.
- Fresh production D1 read: latest migration `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11); `users` lacks `auth_epoch`; `sessions` lacks `auth_epoch` and `revoked_at`; 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members; Owner guard=0; Koin accounts/ledger/rounds=0.
- All production D1 reads were SELECT/PRAGMA-only; `rows_written=0`, `changed_db=false`.

## Decision

Frontend Gate 0 item 3 remains PARTIAL / NO-GO. Source mapping for 9 primary screens, 14 derived states and 3 Admin Winrate artboards is retained, but the active navigation contract has three source-proven mismatches and actual Member viewport acceptance is BELUM DIKETAHUI. Overall Gate 0 remains NO-GO. No source code, public/auth page, production Worker, D1, secret, binding, account, balance, ledger, round, settlement, domain or traffic was changed.

**Next task:** `G0-610-MARKET-REFERENCE-PROVIDER-RIGHTS-AND-FRESHNESS-VERIFICATION-001`.

### Run 609 commit closeout

- Evidence file commit: `5a0e2e2e551ba4d69581122ce26fe425979be359`.
- Gate 0 document updates committed sequentially; final audit branch HEAD at closeout: `3b2c5764749d74287a247f676b62a53c89789c9f`.
- Exact final audit HEAD has no attached Biner CI workflow run; the workflow did not trigger for this documentation-only update. Last applicable runtime validation remains audit CI #4920 SUCCESS on pre-Run-609 HEAD `762c6740c540e6b57bed7e2de10a307e88fe8bff`. Candidate exact-head CI #4898 remains SUCCESS with 515/516 pass, 0 failures, 1 skip.
- No runtime source, test, public/auth page, production Worker or D1 was changed.
