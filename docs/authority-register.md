# BINER v1.1 — Authority Register

**Status:** Phase 0 deliverable (evidence-based). **Bukan** pernyataan rilis.
**Tanggal penyusunan:** 2026-12-31 (UTC) / 2027-01-01 (WIB).
**Disusun oleh:** engineering agent pada branch `arena/02e8dc21-bin`.
**Cakupan:** sumber otoritatif yang berlaku, status, dan bagaimana setiap sumber diterapkan pada kode/database/UI/test.

> Dokumen ini memetakan **apa yang otoritatif** dan **apa yang diimplementasikan**. Kode yang berjalan bukan spesifikasi. Semua nilai yang belum dapat dibuktikan ditandai **BELUM DIKETAHUI**. Konflik antar-sumber otoritatif dicatat di `docs/authority-conflicts.md` dan tidak diputuskan secara sepihak.

---

## 1. Hierarki otoritas yang dipakai

Urutan prioritas (tertinggi ke terendah), sesuai instruksi kerja:

1. Instruksi langsung pemilik proyek yang paling baru dan eksplisit.
2. Dokumen keputusan/perubahan produk yang disahkan pemilik dan masih berlaku.
3. Paket spesifikasi BINER v1.1 Revisi 8 yang telah diverifikasi hash dan isinya.
4. Persyaratan penerimaan yang disepakati pada PR dan issue terkait.
5. Implementasi kode yang berjalan.
6. README, komentar, catatan lama, serta asumsi engineer.

Konsekuensi yang diterapkan:
- Sumber level 5–6 tidak dapat mengesahkan fitur, nilai, atau perilaku.
- Komentar/kode lama yang sudah digantikan keputusan lebih baru diabaikan atau diperbaiki.
- Bila dua sumber level 1–4 bertentangan, keputusan tidak diambil sepihak; konflik dicatat di `docs/authority-conflicts.md`.

---

## 2. Daftar sumber otoritatif

| ID | Sumber | Tanggal | Tingkat | Status | Lingkup | Bukti di repo |
|---|---|---|---|---|---|---|
| A1 | Instruksi BOS: BINER v1.1 closed-loop, Koin non-cash, Top Up nonaktif | 2026-12-15 | 1 | AKTIF | Top Up nonaktif, Koin closed-loop, tanpa kurs Rupiah, 4 simbol visual, 5 timeframe, PROBABILITY saja | `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md`; komentar PR #166 29 Des 2026 (rujukan eksternal, lihat §4) |
| A2 | Amendemen Produk 2026-12-15 (BOS) | 2026-12-15 | 2 | AKTIF (dua klausul payout digantikan A3) | BATCH_QUOTA dipensiunkan; Global Winrate default 50.00%; Per User override; stake 100,00–50.000,00 Koin; durasi 15/30/45/60/300 dtk; inisialisasi Member 0; provisioning Admin manual | `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` |
| A3 | Klarifikasi Produk 2026-12-19 (BOS) | 2026-12-19 | 2 | AKTIF | Komponen profit MENANG 0,85–0,95 inklusif langkah 0,01 (bukan 0,89–0,95); total pengembalian 1,85x–1,95x; KALAH = modal hilang; winrate terpisah dari pengali | `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md`; `docs/KOIN_PAYOUT_RANGE_DECISION_2026-12-15.md` |
| A4 | Keputusan Global Winrate Default 50,00% | 2026-12-15 | 2 | AKTIF | Global Winrate awal 50.00%; Admin-only actor; seed idempoten | `docs/KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md`; `migrations/0031_seed_global_winrate_50.sql` |
| A5 | Kontrak Winrate–Multiplier | 2026-12-15 | 2 | AKTIF | Rentang profit 85–95%; multiplier total 18500–19500 bp; `payout_factor_bp` historis | `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md`; `migrations/0027`, `migrations/0028` |
| A6 | Revisi 8 ZIP (`BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`, SHA-256 `e1194d62…`) | 2026-12-24 | 3 | AKTIF SEBAGIAN — bertentangan dengan A1/A7 pada Top Up/QRIS, katalog 12 simbol, H4/5m Hybrid | Paket spesifikasi: produk, aturan Koin, QA | `docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip` |
| A7 | Instruksi Master Prompt (dokumen ini) | 2026-12-31 / 2027-01-01 | 1 | AKTIF | Memerintahkan validasi ulang authority; menegaskan scope 4 simbol/5 timeframe/PROBABILITY/Top Up nonaktif bila authority itu masih terbaru | Pesan pengguna; §3.4 |
| A8 | Persyaratan Gate 0 G0-1…G0-14 | Berkelanjutan | 2 | AKTIF | Kriteria GO/NO-GO rilis | `docs/gate0/GATE0_DECISION.md` (branch `audit/gate0-v11`) |

**Catatan kepemilikan bukti:** `docs/gate0/GATE0_DECISION.md` berada pada branch audit `origin/audit-gate0-v11` (HEAD `805631ab…`, Run 677), bukan pada branch ini. Rujukan eksternal lain adalah GitHub PR/issue melalui `gh`.

---

## 3. Matriks aturan produk → status implementasi kanonis

Branch ini: `arena/02e8dc21-bin` @ `2bb3d858276fe8300d7bb60bcd81b0d9357f04e5` (konsolidasi PR #170 di atas baseline `ebcc6e2`).

| Aturan | Sumber | Nilai otoritatif | Implementasi kanonis (branch ini) | Bukti test | Status |
|---|---|---|---|---|---|
| Koin closed-loop, non-cash, non-transferable | A1, A2, A3 | Ya | `/api/config`: `koin.closedLoop=true`, `topUp:'DISABLED'`, `realExecution:false` | `tests/runtime.test.mjs`, `tests/batch-quota-retirement.test.mjs` | SESUAI di kode; **BELUM DIKETAHUI** di produksi (Worker v89) |
| Top Up Member nonaktif, placeholder inert “Segera Hadir” | A1, A2, A3 | Nonaktif; tanpa modal/QRIS/invoice/callback/ledger | UI: tab Top Up inert `Segera Hadir` (`src/ui.js`); route Dipay `POST /api/dipay/invoices`, status, callback → 410 `LEGACY_FEATURE_DISABLED`; `migrations/0022_dipay_qris_invoices.sql` historis | `tests/legacy-decommission.test.mjs` (legacy 410), `tests/batch-quota-retirement.test.mjs` | SESUAI di kode; tidak ada `TOPUP_CREDIT`, tidak ada `IDR_PER_KOIN`, tidak ada `0041_koin_topup_qris.sql` di branch ini |
| Tanpa konversi Rupiah / `IDR_PER_KOIN` | A1, A3 | Tidak ada | Tidak ada konstanta `IDR_PER_KOIN`; tidak ada route konversi aktif | `grep` pada branch ini: 0 hit | SESUAI di kode |
| Katalog Market Reference 4 simbol persis | A1, A7 | `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` | `src/koin-engine.js` `validateRoundInput` `supported=['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']`; `src/ui.js` memakai 4 simbol yang sama; `migrations/0030_koin_canonical_market_reference_symbols.sql` | `tests/koin-engine.test.mjs`, test UI terkait | Kode konsisten; **feed live belum terhubung** ke 4 simbol (lihat G0-6) |
| Timeframe visual 1m, 5m, 15m, 30m, 1H | A1, A7 | Lima timeframe | 5 timeframe durasi ronde: `15s,30s,45s,60s,300s` (`/api/config`, UI). Timeframe chart legacy `['1m','5m','15m','1H','4H','1D']` masih ada di `legacyTradeView()` yang **tidak** merender Market Reference aktif | `tests/runtime.test.mjs`; lihat catatan deviasi di §5 | Sebagian — perlu normalisasi istilah timeframe chart vs durasi ronde |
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

## 4. Sumber eksternal yang dirujuk (tidak tersimpan di repo)

| Sumber | Isi yang relevan | Keterbatasan |
|---|---|---|
| PR #166 (GitHub, head `751a1516…`, OPEN/DRAFT/CONFLICTING) | Komentar pemilik 29 Des 2026 menyatakan scope aktif: closed-loop non-cash, Top Up nonaktif “Segera Hadir”, tanpa konversi IDR, 4 simbol visual, 5 timeframe, PROBABILITY saja. PR sendiri masih memuat Top Up/Dipay, `IDR_PER_KOIN=100`, `TOPUP_CREDIT`, 12 simbol, `0041`, jadi PR bukan penerapan authority. | Belum diverifikasi ulang pada run ini; bukti berasal dari pembacaan `gh pr view/diff` sebelumnya dalam sesi ini. |
| PR #170 (GitHub, head `f27ce70f…`, OPEN/Draft) | Owner custody, `auth_epoch`, assignment eksklusif, 0040, smoke/rollback scripts. | Exact-head CI/G0-537/restore gagal sebelum runner (`BlobNotFound`). |
| PR #175 (GitHub, head `b09962dc…`) | Guard `GLOBAL_POLICY_MODE_RETIRED`. Sudah diadopsi ke branch ini via commit `89802ad` dengan redaksi yang mempertahankan assertion test. | Exact-head CI tidak pernah berjalan. |
| `origin/audit/gate0-v11` @ `805631ab…` (Run 677) | `GATE0_DECISION.md` tetap **NO-GO**: Worker v89/100%, D1 0028, Owner=0/guard=0/Admin=0, stake 100.000, trigger batch INSERT/UPDATE tidak ada, tabel Koin kosong, restore/rollback NOT VERIFIED, market rights BELUM DIKETAHUI, tidak ada reviewer formal. | Dokumen berada di branch audit, bukan branch ini. |
| Connector Cloudflare | Run 676 menyelesaikan pemetaan akun: resource Worker/D1 ada di koneksi Primary, bukan Zaindodi. | Tidak ada `CLOUDFLARE_API_TOKEN` di environment sandbox ini; verifikasi live read-only tidak dapat dilakukan di sini. |

---

## 5. Deviasi yang dibiarkan sadar (perlu keputusan produk, bukan diubah sepihak)

1. **Istilah timeframe.** Authority A1/A7 menyebut timeframe visual `1m, 5m, 15m, 30m, 1H`. Sumber kode saat ini memakai (a) durasi ronde `15s/30s/45s/60s/5m` dan (b) timeframe chart legacy `1m/5m/15m/1H/4H/1D` pada `legacyTradeView()`. Keduanya bukan kontrak timeframe Market Reference visual-only. Tidak diubah karena feed Market Reference belum diimplementasikan dan mengubah daftar timeframe tanpa feed berisiko menyesatkan UI.
2. **`koin_policy_batches` dipertahankan.** Tabel historis tetap ada; write ditolak guard aplikasi (`GLOBAL_POLICY_MODE_RETIRED`) dan DB (`0033`, `0040`). Diperlukan untuk kompatibilitas migrasi/audit.
3. **`payout_factor_bp` historis.** Field lama tidak boleh diinterpretasikan sebagai multiplier total (A5). Tidak dihapus.
4. **Revisi 8 tetap tersimpan.** ZIP tidak diubah; supersession parsial dicatat di `docs/authority-conflicts.md`.

---

## 6. Batas keputusan pada dokumen ini

Dokumen ini **tidak** mengesahkan:
- perubahan scope produk (termasuk mengaktifkan Top Up/Dipay, 12 simbol, H4, konversi Rupiah);
- deployment, migrasi produksi, provisioning Koin, ronde live, atau bootstrap Owner;
- perubahan WAF/security policy.

Semua perubahan scope harus melalui amendemen tertulis pemilik yang dicatat di register ini. Gate 0 tetap **NO-GO** sampai bukti G0-1…G0-14 lengkap.
