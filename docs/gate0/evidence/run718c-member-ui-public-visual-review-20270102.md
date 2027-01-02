# G0-R718C — Member UI cash-boundary and public visual-diff audit

**Review time:** 2027-01-02T17:45+07:00  
**Current main:** `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`  
**Audit branch before this commit:** `f0c29091ce6b3eeb58ab860c99c9b2e1f6d0d5a8`

## 1. Member route dispatch and non-cash UI

Source `src/ui.js` is blob `42ff35cb316b221f7deb80b0598f4f821d11be34` on both main and audit branch.

- `render()` defines Member area as authenticated `role==='user'` plus `portal==='user'`. It resets disallowed legacy routes to `home` and overrides the generic view registry with the v1.1 Koin screen functions.
- Member drawer `globalMenu()` exposes only Home, Arena, Log, Profil, Data Akun, Ubah Kata Sandi, Verifikasi Akun, Notifikasi, Pengaturan and Pusat Bantuan.
- The Member Profile route resolves to `memberKoinProfileView()`, not the legacy `profileView()`; Tas Koin resolves to `memberKoinBagView()`; Log resolves to `memberKoinLogView()`.
- A source scan of all 17 Member Koin screen/detail functions found zero actual occurrences of `Rp` followed by a number, `IDR`, `DATA CONTOH`, `Dipay`, `QRIS`, `Deposit` or `Withdraw`. The apparent substring matches for “Rp” were only words such as “Performa” and “Periode”.
- `Top Up` text appears only as a not-available notice/FAQ and the Log placeholder. The placeholder's action button is `disabled aria-disabled="true"` and displays “Segera Hadir”; the Member view has no payment/API call or ledger mutation.
- Existing regression test `tests/member-koin-ui.test.mjs` already asserts Koin-only routing, absence of legacy financial/sample-balance content, disabled Top Up placeholder, four-tab navigation and Member-specific screens. It passed in exact-head CI #53285893216 (440/440).
- Legacy wallet/Dipay/IDR functions still exist in shared `src/ui.js` for old non-Member paths. They are not selected by the authenticated Member route dispatch. Public legacy landing content is separately frozen and is not changed by this audit.

Worker source `src/index.js` also returns `LEGACY_FEATURE_DISABLED` HTTP 410 for old wallet/deposit/withdraw/exchange/trading APIs and reports `topUp: 'DISABLED'` in the v1.1 config contract. This is source evidence, not proof that deployed v95 has the same runtime configuration.

## 2. Public visual comparison

Compared Run 14 and Run 15 public baseline artifacts:

- Run 14 artifact #18454749722 SHA-256: `251f74e3d0c9bc1316be95e4fae7dab35cf728f512f40c1e135d32da37111061`.
- Run 15 artifact #18454709397 SHA-256: `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`.
- Each manifest contains 48 captures and all 48 screenshot hashes verify.
- The two artifacts use the same 12 routes, two hosts and two fixed viewports (1365×900 desktop; 390×844 mobile).
- On workers.dev, all 24 captures pass. Pixel comparison used RGB absolute difference with a threshold of 12 per channel. 20/24 screenshots are exact pixel matches. The only four differences are home/index desktop (0.0323% pixels) and home/index mobile (0.0736% pixels), confined to the market-ticker strip. No structural/layout difference was observed.
- Custom domain remains 24/24 NO_GO because Cloudflare challenge pages replace the application; those pages cannot be meaningfully compared to the workers.dev app.
- The HTTP matrix remains 72 PASS / 16 NO_GO / 2 OBSERVED across 90 requests. NO_GO includes four custom-domain page routes at 403, `/api/ready` at 503 on both hosts, and five expected hero assets at 404 on both hosts.
- The public workers.dev screenshot still shows the same legacy digital-asset wallet/trading landing page. It remains frozen and unchanged.

## 3. Current exact-head CI

- PR #60 exact head `f0c29091ce6b3eeb58ab860c99c9b2e1f6d0d5a8`, CI run #53285893216: SUCCESS.
- `npm run check && npm test`: 440 tests, 440 pass, 0 fail, 0 skipped.
- Full migration history applied to isolated local D1 successfully.
- Runtime change detector: `runtime_changed=false`; `Deploy existing BINER Worker` job SKIPPED.
- No production deployment occurred.

## 4. Decision

Member UI cash-boundary source checks PASS for the current main source; legacy shared code is not reachable through authenticated Member route dispatch. Public visual stability on workers.dev is supported by the pixel comparison. **Gate 0 remains NO-GO** because production Owner/assignment/auth parity, production-snapshot A/B acceptance, custom-domain public baseline, readiness/assets, provider rights/coverage and production restore/rollback remain unresolved.

No source, public/auth page, Worker, D1, binding, secret, user, role, session, balance, ledger, round, settlement, migration, export or restore was changed in this audit.
