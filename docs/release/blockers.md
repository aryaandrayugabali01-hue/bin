# BINER v1.1 — Release Blockers

**Tanggal:** 2026-12-31 (UTC) / 2027-01-01 (WIB).
**Branch:** `arena/02e8dc21-bin` (merge v1.1: Top Up QRIS Dipay, katalog 12 simbol, timeframe chart lima M1/M5/M15/M30/H1) di atas konsolidasi PR #170.
**Keputusan rilis:** **`BINER_FULL_STACK_PRODUCTION_READY = NO-GO`**.

Urutan prioritas: **P0** = menghalangi rilis/berisiko data atau uang; **P1** = wajib sebelum GO; **P2** = perbaikan kualitas/operasional. Status: `OPEN` (belum dikerjakan), `BLOCKED` (butuh akses/approval eksternal), `CLOSED` (tuntas di unit kerja ini).

---

## P0 — Rilis terhalang

| ID | Blocker | Bukti/Detail | Gate | Status | Pemilik tindakan |
|---|---|---|---|---|---|
| B-01 | Konflik authority produk belum diputuskan pemilik | **DIPUTUSKAN 2027-01-01 (WIB):** “Ac 1 top up qris wajib aktif. AC-2 12 simbol. AC-5 timeframe. AC3 1 koin = Rp 100.” `docs/authority-conflicts.md` AC-1/AC-2/AC-3/AC-8 kini **SELESAI**; sisa AC-6 (stake 50.000 di produksi, G0-4) dan AC-7 (urutan bootstrap Owner/Admin → seed 50%) bersifat operasional. Implementasi: commit `03029d4`. | G0-1 | **CLOSED untuk konflik spesifikasi** | Pemilik produk (keputusan tertulis tercatat) |
| B-02 | Exact-head CI PR #170/#175/G0-537/restore gagal sebelum runner; sebagian sudah teratasi | Sekarang terbukti runner tersedia lagi: **Biner CI run `53053206835` @ `11c5019eb2bb7c7a0d8503d15864e167a622f23f` (push ke branch ini, `pull_request` ke PR #176) = SUCCESS**, job `validate` sukses penuh (checkout exact SHA, pack, install, migrasi D1 lokal 0001–0040, test), job deploy = SKIPPED. Sebelumnya (G0-537 `53025596966`, restore `53025596904`, PR #170 `53025600238`) gagal pra-runner (`runner_id=0`, `step=[]`). G0-537 Owner/Admin QA dijalankan lokal pada exact HEAD `5483d0e8`: **PASS** (Owner singleton, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY dengan actor Admin + audit; D1 lokal sekali pakai). Workflow G0-537 CI belum mendapat runner (dispatch ditolak: trigger `workflow_dispatch` hanya ada di file setelah merge PR #176). | G0-2 | **PARTIAL** — CI validate PASS, restore PASS, G0-537 lokal PASS; CI G0-537 belum | Engineering/Release (setelah PR #176 merge, jalankan G0-537) |
| B-03 | Produksi belum selaras dengan kandidat | D1 `biner-db` masih di migrasi `0028`; tidak ada `0035 auth_epoch`, `0039 admin_user_assignments`, `0040` trigger batch, `0031` seed 50%, `0032` cap 50.000; trigger stake live masih 100.000 Koin; Worker live v89 tanpa guard Owner singleton. | G0-4 | **BLOCKED** (menunggu G0-2, G0-10, G0-11) | Release manager setelah gate GO |
| B-04 | Owner custody belum ada di produksi | `users.role='owner'`=0, `owner_guard`=0, Admin aktif=0; nama secret Worker tidak memuat `OWNER_USERNAME`/`OWNER_PASSWORD`/`BINER_BOOTSTRAP_KEY`. Bootstrap Owner tidak boleh dilakukan tanpa prosedur yang disetujui. | G0-8 | **BLOCKED** | Pemilik infrastruktur (menetapkan secret via kanal aman) + runbook yang disetujui |
| B-05 | ~~Rilis assignment Admin bisa lolos dengan `released_by_role=NULL`~~ | Ditemukan di merge: `0039` memakai `='owner'`/`<>'owner'`; di SQLite CHECK NULL lulus dan `NULL<>'owner'` NULL, sehingga UPDATE rilis dengan role NULL lolos. **Diperbaiki** ke `IS 'owner'`/`IS NOT 'owner'` + regresi `tests/admin-user-assignment.test.mjs` (6/6). | G0-3 | **CLOSED** | — |
| B-06 | Protected `production` environment & reviewer independen belum terbukti; API rulesets 403 | `deploy.yml` mensyaratkan `required_reviewers` + `prevent_self_review` dan gagal tertutup, tetapi konfigurasi live belum terverifikasi; tidak ada review formal pada PR #170 (`permission: none`). | G0-11 | **BLOCKED** | Pemilik repo (aktifkan branch protection/ruleset + reviewer) |
| B-07 | Restore terbukti; rollback schema-aware masih perlu rehearsal eksplisit | **Restore rehearsal LULUS** pada exact candidate `5483d0e8`: workflow `BINER Gate 0 Production Snapshot Restore` run `53054185785` (workflow_dispatch, `arena/02e8dc21-bin` @ `5483d0e8`) = SUCCESS, semua step sukses: export snapshot produksi read-only, verifikasi snapshot tepat D1 0028, restore ke D1 lokal terisolasi, terapkan migrasi kandidat, verifikasi integritas/migrasi/Global policy, jalankan suite regresi kandidat, hapus file snapshot dari runner. Sisa: rehearsal rollback schema-aware yang eksplisit untuk kandidat (uji `historic-worker-v89-rollback-compatibility` dan `owner-bootstrap-wrangler-d1.integration` sudah lulus di suite), plus bukti retensi/plan. `tests/admin-assignment-restored-d1-http.integration.test.mjs` masih butuh snapshot via `BINER_RESTORED_D1_INTEGRATION=1` (gagal-closed bila DB kosong; terverifikasi manual 1 fail). | G0-9 PASS (restore), G0-10 | **PARTIAL** | Release engineer (rehearsal rollback + retensi plan) |
| B-08 | Tidak ada verifikasi live read-only di sandbox ini | Tidak ada `CLOUDFLARE_API_TOKEN`; `curl https://biner.my.id` gagal TLS `SSL_ERROR_SYSCALL` (HTTP 000). Semua status live diambil dari bukti Run 677. | G0-12 | **BELUM DIKETAHUI** | Operator dengan akses Cloudflare |

| B-19 | Kesiapan gateway Dipay produksi **BELUM DIKETAHUI** | Top Up aktif di kode, tetapi nilai produksi `DIPAY_MODE`, `DIPAY_API_KEY`/`DIPAY_SANDBOX_API_KEY`, `DIPAY_MIN_TOPUP_IDR`, dan URL callback yang terdaftar di dashboard Dipay belum dapat diverifikasi dari sandbox ini (tidak ada `CLOUDFLARE_API_TOKEN`, TLS ke domain kanonik gagal). `/api/config` melaporkan `koin.topUp.ready` secara jujur dari env saat runtime; tanpa secret live, invoice live gagal-tertutup (`DIPAY_CREDENTIALS_MISSING`) dan jalur sandbox **tidak pernah** mengkredit Koin. | G0-1, G0-12 | **BELUM DIKETAHUI** | Operator (menetapkan secret via kanal aman + verifikasi callback live) |
| B-20 | Acceptance runtime 12 simbol belum dijalankan | Katalog masih `CANDIDATE`/`UNVERIFIED`; belum ada bukti run yang mengesahkan `acceptance_status: ACCEPTED` per simbol (5.000 ms quote age, 10.000 ms P1 capture, spread ≤ 2.000 pip untuk 5m). Tanpa itu seluruh harga Member tetap `UNAVAILABLE`. | G0-6 | **OPEN** | Engineering |

## P1 — Wajib sebelum GO

| ID | Blocker | Detail | Gate | Status | Pemilik |
|---|---|---|---|---|---|
| B-09 | Market Reference (12 simbol) belum memenuhi kontrak feed | `src/member-market.js` + `src/config/catalog.js` menyediakan katalog 12 simbol, freshness `FRESH/FRESH_FROM_CACHE/STALE/UNAVAILABLE/INVALID_DATA`, konversi `P_KOIN = ROUND_UP_2(BASE_QUOTE × FX_IDR ÷ 100)`, dan 6 timeframe chart. **Namun** `providerSymbolStatus: CANDIDATE`, `feedStatus: UNVERIFIED`, `acceptance_status: PENDING_RUNTIME_QA` sehingga `sanitizeMemberMarketCatalog` selalu menahan harga (`UNAVAILABLE`, quote `null`) sampai runtime acceptance lulus. Hak tampilan/komersial provider (Biquote, Kraken Spot, Frankfurter) dan ketersediaan nyata `BTCEUR` (Kraken `XBT/EUR`), `DOGEUSD` (exact-symbol Biquote) **BELUM DIKETAHUI**. Symbol mapping dilarang disubstitusi. | G0-6 | **OPEN** | Engineering (acceptance run) + pemilik (hak/plan provider) |
| B-10 | Tidak ada reviewer keamanan independen formal | Belum ada review APPROVED pada exact SHA kandidat. | G0-3, G0-11 | **BLOCKED** | Pemilik menunjuk reviewer independen |
| B-11 | UI legacy masih memuat surface Rupiah/Dipay yang dapat dicapai lewat tombol `data-page` | `src/ui.js`: `depositView`/`withdrawView`/`exchangeView` (IDR) + view `dipayInvoice` QRIS; tombol `data-page="deposit"` (4×), `"withdraw"` (2×), `"exchange"` (2×), `"trade"` (6×) ada di markup. Backend 410, jadi tidak ada mutasi, tetapi pengalaman pengguna bertentangan dengan A1/A3. Perlu penghapusan terkendali + regresi UI (dipisah dari `legacyTradeView` yang masih dirujuk test). | A1/A3, G0-7 | **OPEN** | Engineering |
| B-12 | Smoke pasca-deploy & observability belum dijalankan di produksi | `scripts/post-deploy-smoke.mjs`, `scripts/worker-version-control.mjs` ada; `/api/health` tidak punya `/api/ready`/version endpoint; belum ada bukti monitoring/alert aktif. | G0-12, G0-13 | **OPEN** | Engineering + operator |
| B-13 | Artefak rilis exact-SHA belum dibuat/ditandatangani | Belum ada artifact manifest (SHA-256 bundle, commit SHA, run ID) untuk kandidat ini; deploy belum mungkin sampai B-02/B-06 ada. | G0-14 | **OPEN** | Release engineer |

## P2 — Kualitas / operasional

| ID | Item | Detail | Status |
|---|---|---|---|
| B-14 | Dua test integrasi D1 butuh env khusus dan tidak berjalan pada `CI=true npm test` default | `tests/admin-assignment-restored-d1-http.integration.test.mjs` (`BINER_RESTORED_D1_INTEGRATION=1`, butuh snapshot produksi) — skip disengaja, gagal-closed. | Dijelaskan; tidak menutupi critical path |
| B-15 | ~~Istilah timeframe UI~~ | **SELESAI 2027-01-01:** lima timeframe chart `M1/M5/M15/M30/H1` (default M15) terpisah dari durasi ronde `15s/30s/45s/60s/5m`; interval hanya tampil bila sumber menyediakan datanya. `src/member-market.js` `MEMBER_MARKET_TIMEFRAMES`; durasi ronde `5m` gagal-tertutup (`MARKET_RESOLUTION_NOT_READY`). | **CLOSED** |
| B-16 | Sisa file legacy UI/CSS | `legacyTradeView`, CSS `.nx-dipay-*`, state `exchangeFrom`/`dipayInvoice` masih ada; sudah ditandai agar tidak menyesatkan. | **OPEN** (kebersihan) |
| B-17 | `.dev.vars.example` masih mencantumkan `ADMIN_USERNAME` | Contoh env lokal legacy; bukan secret. Perlu diselaraskan ke model Owner-provisioned Admin. | **OPEN** |
| B-18 | ~~Akar kegagalan runner GitHub Actions belum diketahui~~ | Runner kembali pulih pada run `53053206835` (SUCCESS); penyebab sebelumnya tidak pernah diumumkan — dicatat sebagai **BELUM DIKETAHUI**, tidak diulang lagi. | **CLOSED (gejala hilang)** |

---

## Ringkasan gate G0-1…G0-14

| Gate | Status | Catatan |
|---|---|---|
| G0-1 Product Authority | **PASS (keputusan spesifikasi)** | Keputusan pemilik 2027-01-01 menutup AC-1/AC-2/AC-3/AC-8 (B-01 CLOSED); gate implementasi tetap bergantung G0-6/G0-12 (B-19, B-20) |
| G0-2 Exact SHA CI | **PASS (validate)** | CI run `53096327966` SUCCESS @ `c89fad0`; lokal `CI=true npm test` @`c89fad0` = **599 pass / 0 fail / 1 skip** (600 test) (skip disengaja: butuh snapshot D1 produksi). G0-537 QA acceptance lokal PASS pada exact HEAD ini; workflow G0-537 CI belum pernah mendapat runner (lihat B-02) |
| G0-3 Security | **BLOCKED** | Kode + test lokal ada (termasuk perbaikan B-05); reviewer independen belum ada (B-10) |
| G0-4 Database | **BLOCKED (kandidat terbukti)** | Restore snapshot 0028 + migrasi 0001–0041 PASS pada run `53096382504`, `G0-537` `53096384890`, dan rehearsal terisolasi CI `53118473752` @ `02d3775` (`docs/gate0/RESTORE_ROLLBACK_REHEARSAL_2027-01-01.md`); snapshot/restore **produksi** tetap BELUM DIKETAHUI (token Cloudflare repo 401, D1 export `10000: Authentication error`); produksi masih 0028 (B-03) |
| G0-5 Ledger | **NOT VERIFIED** | Test D1 lokal ada/reconciliation; tidak ada data/ronde live |
| G0-6 Market | **FAIL (kode siap, acceptance belum)** | Katalog 12 simbol + **lima timeframe** `M1/M5/M15/M30/H1` (H4 dicabut 2027-01-01) + sanitisasi harga ada; audit `docs/gate0/MARKET_REFERENCE_AUDIT_2027-01-01.md`; acceptance runtime & hak provider belum (B-09, B-20) |
| G0-7 Frontend | **PARTIAL** | Baseline publik Run 655 PASS; surface legacy Rupiah/Dipay masih dapat dicapai (B-11) |
| G0-8 Owner | **BLOCKED** | Kode/test lokal ada; produksi tanpa Owner/secret (B-04) |
| G0-9 Backup | **PASS (restore lokal)** | Restore rehearsal run `53054185785` @ `5483d0e8` = SUCCESS; rehearsal terisolasi berulang `scripts/isolated-restore-rollback-rehearsal.mjs` PASS lokal dan di CI run `53118473752` @ `02d3775`. Snapshot produksi 0028 terverifikasi tetap **BELUM DIKETAHUI** (token Cloudflare repo 401); retensi/plan BELUM DIKETAHUI |
| G0-10 Rollback | **PASS (rehearsal lokal)** | `BINER v89 Artifact Rollback After Migration 0041` run `53096379975` SUCCESS @ `c89fad0`; ditambah rehearsal terisolasi `scripts/isolated-restore-rollback-rehearsal.mjs` (0028 snapshot SHA `4821843f…` → restore → 38 migrasi → head 0041 → v89 health 200 + privileged fail-closed) yang berjalan di Biner CI run `53118473752` @ `02d3775` = SUCCESS; rollback produksi belum dieksekusi |
| G0-11 Approval | **BLOCKED** | Environment tidak terbukti, reviewer tidak ada (B-06, B-10) |
| G0-12 Smoke | **BLOCKED (endpoint siap)** | `GET /api/ready` ditambahkan (checks: koin_tables, topup_schema, admin_assignment_schema, owner_guard_schema, auth_epoch_schema) + test runtime; tetap belum ada deploy sehingga smoke produksi belum bisa dijalankan (B-08) |
| G0-13 Observability | **PARTIAL** | `/api/ready` + `/api/health` ada; `wrangler.jsonc` observability/logs/traces enabled; bukti alert/monitoring produksi tetap BELUM DIKETAHUI (B-12) |
| G0-14 Release manifest | **PARTIAL** | `scripts/generate-release-manifest.mjs` menghasilkan manifest SHA-256 exact-SHA (`biner-release-manifest/v1`, `GATE0: NO-GO`) + test; penandatanganan/persetujuan rilis belum (B-13) |

---

## Tindakan minimum untuk pemilik (di luar kemampuan agent)

1. **Putuskan konflik authority** (AC-1/AC-2/AC-3) secara tertulis; perbarui `docs/authority-register.md`.
2. **Perbaiki eksekusi GitHub Actions** pada repo (billing/runner) agar exact-head CI/G0-537/restore dapat berjalan; lalu jalankan ulang pada SHA final.
3. **Aktifkan proteksi** `production` environment (required reviewer independen, prevent self-review) dan tunjuk reviewer keamanan formal.
4. **Tetapkan secret Owner** (`OWNER_USERNAME`/`OWNER_PASSWORD` atau `BINER_BOOTSTRAP_KEY`) melalui kanal aman, setelah prosedur bootstrap Owner disetujui.
5. **Sediakan akses Cloudflare read-only** (token ber-scope minimal) untuk verifikasi live dan rehearse restore/rollback.
6. **Konfirmasi hak/plan provider market data** untuk 4 simbol / 5 timeframe.

Setelah semua P0 CLOSED dan gate G0-1…G0-14 GO, ikuti urutan release di `docs/EXECUTION_WORKFLOW.md`/`.github/workflows/deploy.yml` (Worker schema-aware dulu → migrasi D1 → pin versi → smoke → rollback bila gagal).
