# BINER v1.1 — Authority Register

**Status:** Phase 0 deliverable (evidence-based). **Bukan** pernyataan rilis.
**Tanggal penyusunan:** 2026-12-31 (UTC) / 2027-01-01 (WIB).
**Disusun oleh:** engineering agent pada branch `arena/02e8dc21-bin`.
**Cakupan:** sumber otoritatif yang berlaku, status, dan bagaimana setiap sumber diterapkan pada kode/database/UI/test.

> **OTORITAS AKTIF AC-1–AC-3: `docs/OWNER_DECISION_2027-01-01.md`.** Revisi 8 dan catatan lama yang bertentangan hanya bukti historis; keputusan tersebut tidak terbuka lagi untuk interpretasi engineer.

> Dokumen ini memetakan **apa yang otoritatif** dan **apa yang diimplementasikan**. Kode yang berjalan bukan spesifikasi. Semua nilai yang belum dapat dibuktikan ditandai **BELUM DIKETAHUI**. Konflik antar-sumber otoritatif dicatat di `docs/authority-conflicts.md` dan tidak diputuskan secara sepihak.

---

## 1. Hierarki otoritas yang dipakai

Urutan prioritas yang berlaku:

1. Keputusan langsung pemilik terbaru, terutama OWNER_DECISION_2027-01-01.md untuk AC-1 sampai AC-3.
2. Amendemen tertulis pemilik yang masih berlaku untuk area produk yang tidak diubah oleh keputusan terbaru.
3. Kriteria penerimaan Gate 0 dan bukti QA yang disetujui.
4. Paket Revisi 8, PR lama, kode, fixture, komentar lama, dan catatan engineer hanya bahan historis/implementasi; semuanya tidak dapat mengalahkan keputusan pemilik.

Konsekuensi:
- AC-1, AC-2, dan AC-3 berstatus RESOLVED berdasarkan A9; tidak ada lagi keputusan yang diminta kepada pemilik untuk area tersebut.
- Revisi 8 bukan sumber spesifikasi aktif pada area yang bertentangan dan tidak boleh dijadikan dasar perubahan.
- Implementasi, migrasi, test fixture, atau PR lama yang tidak sesuai harus diubah/dikeluarkan dari jalur kandidat.
- Jika ada ketidakjelasan di luar keputusan A9, tandai BELUM DIKETAHUI dan jangan menafsirkan kode sebagai keputusan pemilik.


## 2. Daftar sumber otoritatif

| ID | Sumber | Tanggal | Tingkat | Status | Lingkup | Bukti di repo |
|---|---|---|---|---|---|---|
| A1 | Instruksi BOS 2026-12-15 | 2026-12-15 | 1 | HISTORIS — ditegaskan ulang/digantikan untuk AC-1–AC-3 oleh A9 | Catatan awal closed-loop dan Koin non-cash; bukan sumber aktif tunggal untuk AC-1–AC-3 | Amendemen pemilik 15 Des (rujukan historis) |
| A2 | Amendemen Produk 2026-12-15 (BOS) | 2026-12-15 | 2 | AKTIF (dua klausul payout digantikan A3) | BATCH_QUOTA dipensiunkan; Global Winrate default 50.00%; Per User override; stake 100,00–50.000,00 Koin; durasi 15/30/45/60/300 dtk; inisialisasi Member 0; provisioning Admin manual | `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` |
| A3 | Klarifikasi Produk 2026-12-19 (BOS) | 2026-12-19 | 2 | AKTIF | Komponen profit MENANG 0,85–0,95 inklusif langkah 0,01 (bukan 0,89–0,95); total pengembalian 1,85x–1,95x; KALAH = modal hilang; winrate terpisah dari pengali | `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md`; `docs/KOIN_PAYOUT_RANGE_DECISION_2026-12-15.md` |
| A4 | Keputusan Global Winrate Default 50,00% | 2026-12-15 | 2 | AKTIF | Global Winrate awal 50.00%; Admin-only actor; seed idempoten | `docs/KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md`; `migrations/0031_seed_global_winrate_50.sql` |
| A5 | Kontrak Winrate–Multiplier | 2026-12-15 | 2 | AKTIF | Rentang profit 85–95%; multiplier total 18500–19500 bp; `payout_factor_bp` historis | `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md`; `migrations/0027`, `migrations/0028` |
| A6 | ZIP Revisi 8 (24 Des 2026) | 2026-12-24 | 3 | HISTORIS / ARCHIVE ONLY — ketentuan yang bertentangan disupersede A9 | Tidak menjadi otoritas aktif untuk Top Up, Rupiah, katalog simbol, timeframe, maupun Hybrid | docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip (arsip historis) |
| A7 | Instruksi pemilik 29 Desember 2026 | 2026-12-29 | 1 | DIGANTIKAN/DIKUKUHKAN A9 | Closed-loop non-cash; Top Up inert; tanpa Rupiah; empat simbol dan lima timeframe; Market Reference visual-only | Komentar pemilik PR #166 #8190828171 |
| A8 | Persyaratan Gate 0 G0-1…G0-14 | Berkelanjutan | 2 | AKTIF | Kriteria GO/NO-GO rilis | Branch audit audit/gate0-v11 |
| A9 | Keputusan langsung pemilik 1 Januari 2027 | 2027-01-01 | 1 (tertinggi) | AKTIF / FINAL | AC-1 Top Up nonaktif; AC-2 tepat 4 simbol dan 5 timeframe visual; AC-3 tanpa valuasi/konversi Rupiah. Revisi 8 dan keputusan/catatan lama yang bertentangan menjadi historis. | docs/OWNER_DECISION_2027-01-01.md; penegasan pemilik pada sesi ini dan komentar PR #166 #8190828171 |

**Catatan kepemilikan bukti:** `docs/gate0/GATE0_DECISION.md` berada pada branch audit `origin/audit-gate0-v11` (HEAD `805631ab…`, Run 677), bukan pada branch ini. Rujukan eksternal lain adalah GitHub PR/issue melalui `gh`.

---

## 3. Matriks aturan produk → status implementasi kanonis

Branch kandidat: `arena/02e8dc21-bin`, PR #176 (konsolidasi Owner/auth, assignment, Gate 0 evidence, dan authority terbaru).

| Aturan | Sumber | Nilai otoritatif | Implementasi kanonis (branch ini) | Bukti test | Status |
|---|---|---|---|---|---|
| Koin closed-loop, non-cash, non-transferable | A1, A2, A3 | Ya | `/api/config`: `koin.closedLoop=true`, `topUp:'DISABLED'`, `realExecution:false` | `tests/runtime.test.mjs`, `tests/batch-quota-retirement.test.mjs` | SESUAI di kode; **BELUM DIKETAHUI** di produksi (Worker v89) |
| Top Up Member nonaktif, placeholder inert “Segera Hadir” | A9 | Nonaktif; tanpa modal/QRIS/invoice/callback/ledger | UI: tab Top Up inert `Segera Hadir` (`src/ui.js`); route Dipay `POST /api/dipay/invoices`, status, callback → 410 `LEGACY_FEATURE_DISABLED`; `migrations/0022_dipay_qris_invoices.sql` historis | `tests/legacy-decommission.test.mjs` (legacy 410), `tests/batch-quota-retirement.test.mjs` | SESUAI di kode; tidak ada `TOPUP_CREDIT`, tidak ada `IDR_PER_KOIN`, tidak ada `0041_koin_topup_qris.sql` di branch ini |
| Tanpa konversi Rupiah / `IDR_PER_KOIN` | A9 | Tidak ada | Tidak ada konstanta `IDR_PER_KOIN`; tidak ada route konversi aktif | `grep` pada branch ini: 0 hit | SESUAI di kode |
| Katalog Market Reference 4 simbol persis | A9 | `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` | `src/koin-engine.js` `validateRoundInput` `supported=['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']`; `src/ui.js` memakai 4 simbol yang sama; `migrations/0030_koin_canonical_market_reference_symbols.sql` | `tests/koin-engine.test.mjs`, test UI terkait | Kode konsisten; **feed live belum terhubung** ke 4 simbol (lihat G0-6) |
| Timeframe visual 1m, 5m, 15m, 30m, 1H | A9 | Lima timeframe visual. Durasi ronde Koin 15s/30s/45s/60s/5m merupakan kontrak terpisah, bukan timeframe chart. Legacy chart tidak termasuk Market Reference aktif. | `src/ui.js` Koin Arena dan regression allowlist Member | Sesuai kontrak; feed OHLC live belum tersedia (G0-6) |
| Market Reference visual-only, tidak menentukan outcome | A1, A3 | Visual-only | `src/koin-engine.js` tidak mengandung referensi market/price/ticker/quote (Run 667 addendum); outcome dari RNG server | `tests/koin-engine.test.mjs` | SESUAI di kode; feed visual belum lengkap |
| Distribusi aktif PROBABILITY; BATCH_QUOTA pensiun | A2, A3 | PROBABILITY saja | `resolvePolicy()` menolak GLOBAL non-PROBABILITY / `batch_size != null` dengan `GLOBAL_POLICY_MODE_RETIRED` (commit `89802ad`, dipertahankan di merge); `0033` + `0040` trigger menolak write batch; `koin_policy_batches` dipertahankan historis | `tests/koin-engine.test.mjs` (2 fixture legacy), `tests/batch-quota-retirement.test.mjs` | SESUAI di kode branch ini; **produksi 0028 belum** punya trigger 0040 |
| Global Winrate default 50,00% fallback, Per User override | A2, A4 | 50.00% awal; override prioritas | `0031_seed_global_winrate_50.sql` (seed hanya bila ada ACTIVE Admin); `resolvePolicy` GLOBAL fallback + PER_USER override | `tests/global-winrate-seed-admin-only.test.mjs`, `tests/koin-engine.test.mjs` | SESUAI di kode; produksi belum punya seed/aktor |
| Rentang Winrate 0,00–100,00% langkah 0,01% oleh Admin terverifikasi | A2 | 0–100% | `koin-engine.js` validasi bp 0–10000 + DB CHECK 0027/0028 | `tests/koin-engine.test.mjs` | SESUAI |
| Profit MENANG 0,85–0,95; total 1,85x–1,95x; KALAH 0 | A3, A5 | Inklusif | `win_profit_percent` 85–95, `total_multiplier_bp` 18500–19500; `/api/config.payout` 1.85–1.95, `includesStake:true`, `adminConfigurable:false` | `tests/koin-engine.test.mjs`, `tests/koin-engine-d1.integration.test.mjs` | SESUAI |
| Stake per ronde 100,00–50.000,00 Koin | A2 | 100–50.000 | Validasi `koin-engine.js` 10000–5000000 cents; `0032_koin_max_stake_50000.sql` trigger menggantikan 0026 (100.000) | `tests/koin-engine.test.mjs` | SESUAI di kode; **produksi masih 100.000** (trigger live 0028) |
| Durasi 15/30/45/60/300 detik | A2 | 5 durasi | `/api/config.rounds.durationsSeconds=[15,30,45,60,300]`; `validateRoundInput` | `tests/runtime.test.mjs`, `tests/koin-engine.test.mjs` | SESUAI |
| Inisialisasi Koin Member 0; provisioning manual Admin | A2, A3 | 0; manual | `/api/config.koin.initialProvisioning=0`, `provisioning:'ADMIN_MANUAL'`; provisioning via `/api/admin/koin/accounts/:id/provision` (Admin terautentikasi, ledger-backed) | `tests/koin-engine-d1.integration.test.mjs` | SESUAI di kode |
| Ledger append-only, saldo = rekonsiliasi ledger | A2, A3; master prompt §4.4 | Atomik, idempoten | `migrations/0023` `koin_round_apply_settlement`, `koin_ledger` append-only; `koin_accounts` materialized | `tests/koin-engine-d1.integration.test.mjs` (reconciliation) | SESUAI di kode; produksi belum diuji karena tabel kosong |
| Role MEMBER/ADMIN/OWNER deny-by-default | Master prompt §4.2; A2 | Tiga role | `src/index.js` guard: `/api/admin/*` → `requireRole(['admin'])`, `/api/owner/*` → `requireRole(['owner'])`; Owner singleton via `owner_guard` + `BINER_BOOTSTRAP_KEY`/`OWNER_USERNAME`+`OWNER_PASSWORD`; Admin dibuat Owner via `/api/owner/admins` | `tests/gate0-owner-guard-source.test.mjs`, `tests/owner-admin-management.test.mjs`, `tests/owner-control-login-d1.integration.test.mjs` | SESUAI di kode; Owner=0 di produksi |
| Admin–Member assignment eksklusif (A/B isolation) | Master prompt §4.2; PR #170 | Eksklusif, scope di query DB | `src/admin-member-assignment.js`; `migrations/0039_admin_user_assignments.sql` (unique active index + trigger + actor/target checks); route `/api/admin/users*`, `/api/admin/koin/*` dibatasi assignment | `tests/admin-user-assignment.test.mjs`, `tests/admin-assignment-restored-d1-http.integration.test.mjs` (butuh snapshot non-kosong) | SESUAI di kode; **produksi tidak punya tabel/skema ini** |
| `auth_epoch` session generation | Master prompt §4.3; PR #170 | Ada | `migrations/0035_auth_session_generation.sql`; guard `SESSION_GENERATION_CHANGED` | `tests/owner-session-generation-race.test.mjs`, `tests/auth-runtime.test.mjs` | SESUAI di kode; produksi belum |
| Google OAuth bila aktif | Master prompt §4.3 | OIDC resmi | Issuer pinned `https://accounts.google.com`, token `https://oauth2.googleapis.com/token`, JWKS `https://www.googleapis.com/oauth2/v3/certs`; state/nonce/PKCE S256; `email_verified` | `tests/google-auth.test.mjs` | SESUAI di kode |
| Legacy financial/Dipay/MOU routes 410 | A1; `docs/LEGACY_FEATURE_RETIREMENT.md` | 410 `LEGACY_FEATURE_DISABLED` sebelum akses D1 | `src/index.js` `LEGACY_DISABLED_API_ROUTES` + `isLegacyFinancialApiRoute()` | `tests/legacy-decommission.test.mjs` | SESUAI |

---

## 4. Rujukan dan status kandidat

| Rujukan | Status dan penggunaan |
|---|---|
| Keputusan pemilik A9 | Satu-satunya otoritas aktif untuk AC-1, AC-2, AC-3. |
| PR #166 | Kandidat lama yang membawa Dipay/IDR/12 simbol/0041; ditutup sebagai superseded, bukan sumber implementasi. |
| PR #176 | Jalur konsolidasi QA/Owner/auth/assignment dan dokumen Phase 0. Tetap DRAFT sampai Gate 0 lengkap. |
| Branch audit Gate 0 | Berisi keputusan rilis dan bukti G0. Bukan pengganti keputusan produk A9. |
| ZIP Revisi 8 | Dipertahankan hanya sebagai arsip historis; konflik yang dicatat di sana tidak berlaku sebagai kontrak aktif. |

---



## 5. Catatan sejarah dan kompatibilitas

1. ZIP Revisi 8 tetap disimpan hanya sebagai bukti historis; ketentuan AC-1–AC-3 yang berlawanan tidak aktif.
2. `koin_policy_batches` dipertahankan sebagai struktur historis. Guard aplikasi dan migrasi 0033/0040 menolak penggunaan baru BATCH_QUOTA.
3. `payout_factor_bp` merupakan field historis, bukan pengganti kontrak multiplier total.
4. Legacy Trade/Deposit/Withdraw/Exchange/Dipay UI masih memiliki fungsi fallback lama di satu bundle UI, tetapi tidak dapat dirender untuk Member aktif: `render()` mengembalikan route Member yang tidak diizinkan ke `home`, dan `memberNavTarget()` menolak route legacy. Regression test mengunci perilaku ini. Penghapusan fisik lebih lanjut adalah pekerjaan P2 setelah seluruh dependensi test ditinjau, bukan blocker G0-7.

---



## 6. Batas keputusan pada dokumen ini

Dokumen ini **tidak** mengesahkan:
- perubahan scope produk (termasuk mengaktifkan Top Up/Dipay, 12 simbol, H4, konversi Rupiah);
- deployment, migrasi produksi, provisioning Koin, ronde live, atau bootstrap Owner;
- perubahan WAF/security policy.

AC-1 sampai AC-3 telah diputuskan oleh A9; G0-1 berstatus **PASS**. Perubahan produk lain tetap memerlukan keputusan langsung pemilik. Gate 0 keseluruhan tetap **NO-GO** sampai bukti G0-2…G0-14 lengkap dan protected release disetujui.
