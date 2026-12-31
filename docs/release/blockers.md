# BINER v1.1 — Release Blockers

**Tanggal:** 2026-12-31 (UTC) / 2027-01-01 (WIB).
**Branch:** `arena/02e8dc21-bin` @ `2bb3d858276fe8300d7bb60bcd81b0d9357f04e5` (+ commit dokumen ini).
**Keputusan rilis:** **`BINER_FULL_STACK_PRODUCTION_READY = NO-GO`**.

Urutan prioritas: **P0** = menghalangi rilis/berisiko data atau uang; **P1** = wajib sebelum GO; **P2** = perbaikan kualitas/operasional. Status: `OPEN` (belum dikerjakan), `BLOCKED` (butuh akses/approval eksternal), `CLOSED` (tuntas di unit kerja ini).

---

## P0 — Rilis terhalang

| ID | Blocker | Bukti/Detail | Gate | Status | Pemilik tindakan |
|---|---|---|---|---|---|
| B-01 | Konflik authority produk belum diputuskan pemilik | `docs/authority-conflicts.md`: AC-1 Top Up/Dipay/QRIS (`IDR_PER_KOIN`, `TOPUP_CREDIT`, `0041`), AC-2 katalog 12 simbol vs 4 simbol, AC-3 konversi Rupiah. Revisi 8 vs instruksi BOS 29 Des 2026. | G0-1 | **BLOCKED** | Pemilik produk (keputusan tertulis + tanggal efektif) |
| B-02 | Exact-head CI PR #170/#175/G0-537/restore gagal sebelum runner; sebagian sudah teratasi | Sekarang terbukti runner tersedia lagi: **Biner CI run `53053206835` @ `11c5019eb2bb7c7a0d8503d15864e167a622f23f` (push ke branch ini, `pull_request` ke PR #176) = SUCCESS**, job `validate` sukses penuh (checkout exact SHA, pack, install, migrasi D1 lokal 0001–0040, test), job deploy = SKIPPED. Sebelumnya (G0-537 `53025596966`, restore `53025596904`, PR #170 `53025600238`) gagal pra-runner (`runner_id=0`, `step=[]`). G0-537 Owner/Admin QA dijalankan lokal pada exact HEAD `5483d0e8`: **PASS** (Owner singleton, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY dengan actor Admin + audit; D1 lokal sekali pakai). Workflow G0-537 CI belum mendapat runner (dispatch ditolak: trigger `workflow_dispatch` hanya ada di file setelah merge PR #176). | G0-2 | **PARTIAL** — CI validate PASS, restore PASS, G0-537 lokal PASS; CI G0-537 belum | Engineering/Release (setelah PR #176 merge, jalankan G0-537) |
| B-03 | Produksi belum selaras dengan kandidat | D1 `biner-db` masih di migrasi `0028`; tidak ada `0035 auth_epoch`, `0039 admin_user_assignments`, `0040` trigger batch, `0031` seed 50%, `0032` cap 50.000; trigger stake live masih 100.000 Koin; Worker live v89 tanpa guard Owner singleton. | G0-4 | **BLOCKED** (menunggu G0-2, G0-10, G0-11) | Release manager setelah gate GO |
| B-04 | Owner custody belum ada di produksi | `users.role='owner'`=0, `owner_guard`=0, Admin aktif=0; nama secret Worker tidak memuat `OWNER_USERNAME`/`OWNER_PASSWORD`/`BINER_BOOTSTRAP_KEY`. Bootstrap Owner tidak boleh dilakukan tanpa prosedur yang disetujui. | G0-8 | **BLOCKED** | Pemilik infrastruktur (menetapkan secret via kanal aman) + runbook yang disetujui |
| B-05 | ~~Rilis assignment Admin bisa lolos dengan `released_by_role=NULL`~~ | Ditemukan di merge: `0039` memakai `='owner'`/`<>'owner'`; di SQLite CHECK NULL lulus dan `NULL<>'owner'` NULL, sehingga UPDATE rilis dengan role NULL lolos. **Diperbaiki** ke `IS 'owner'`/`IS NOT 'owner'` + regresi `tests/admin-user-assignment.test.mjs` (6/6). | G0-3 | **CLOSED** | — |
| B-06 | Protected `production` environment & reviewer independen belum terbukti; API rulesets 403 | `deploy.yml` mensyaratkan `required_reviewers` + `prevent_self_review` dan gagal tertutup, tetapi konfigurasi live belum terverifikasi; tidak ada review formal pada PR #170 (`permission: none`). | G0-11 | **BLOCKED** | Pemilik repo (aktifkan branch protection/ruleset + reviewer) |
| B-07 | Restore terbukti; rollback schema-aware masih perlu rehearsal eksplisit | **Restore rehearsal LULUS** pada exact candidate `5483d0e8`: workflow `BINER Gate 0 Production Snapshot Restore` run `53054185785` (workflow_dispatch, `arena/02e8dc21-bin` @ `5483d0e8`) = SUCCESS, semua step sukses: export snapshot produksi read-only, verifikasi snapshot tepat D1 0028, restore ke D1 lokal terisolasi, terapkan migrasi kandidat, verifikasi integritas/migrasi/Global policy, jalankan suite regresi kandidat, hapus file snapshot dari runner. Sisa: rehearsal rollback schema-aware yang eksplisit untuk kandidat (uji `historic-worker-v89-rollback-compatibility` dan `owner-bootstrap-wrangler-d1.integration` sudah lulus di suite), plus bukti retensi/plan. `tests/admin-assignment-restored-d1-http.integration.test.mjs` masih butuh snapshot via `BINER_RESTORED_D1_INTEGRATION=1` (gagal-closed bila DB kosong; terverifikasi manual 1 fail). | G0-9 PASS (restore), G0-10 | **PARTIAL** | Release engineer (rehearsal rollback + retensi plan) |
| B-08 | Tidak ada verifikasi live read-only di sandbox ini | Tidak ada `CLOUDFLARE_API_TOKEN`; `curl https://biner.my.id` gagal TLS `SSL_ERROR_SYSCALL` (HTTP 000). Semua status live diambil dari bukti Run 677. | G0-12 | **BELUM DIKETAHUI** | Operator dengan akses Cloudflare |

## P1 — Wajib sebelum GO

| ID | Blocker | Detail | Gate | Status | Pemilik |
|---|---|---|---|---|---|
| B-09 | Market Reference belum memenuhi kontrak 4 simbol/5 timeframe | `/api/market` (`src/market-data.js`) hanya memasok `PAXG/BTC/ETH/BNB/SOL/XRP` (`*USDT`, ticker 24h, tanpa OHLC/timeframe). UI Member menampilkan 4 simbol sebagai placeholder “Feed visual belum tersedia”. Hak tampilan/komersial provider (Twelve Data, Binance, CoinGecko, Kraken) **BELUM DIKETAHUI**. Symbol mapping dilarang disubstitusi. | G0-6 | **OPEN** | Engineering (adapter) + pemilik (hak/plan provider) |
| B-10 | Tidak ada reviewer keamanan independen formal | Belum ada review APPROVED pada exact SHA kandidat. | G0-3, G0-11 | **BLOCKED** | Pemilik menunjuk reviewer independen |
| B-11 | UI legacy masih memuat surface Rupiah/Dipay yang dapat dicapai lewat tombol `data-page` | `src/ui.js`: `depositView`/`withdrawView`/`exchangeView` (IDR) + view `dipayInvoice` QRIS; tombol `data-page="deposit"` (4×), `"withdraw"` (2×), `"exchange"` (2×), `"trade"` (6×) ada di markup. Backend 410, jadi tidak ada mutasi, tetapi pengalaman pengguna bertentangan dengan A1/A3. Perlu penghapusan terkendali + regresi UI (dipisah dari `legacyTradeView` yang masih dirujuk test). | A1/A3, G0-7 | **OPEN** | Engineering |
| B-12 | Smoke pasca-deploy & observability belum dijalankan di produksi | `scripts/post-deploy-smoke.mjs`, `scripts/worker-version-control.mjs` ada; `/api/health` tidak punya `/api/ready`/version endpoint; belum ada bukti monitoring/alert aktif. | G0-12, G0-13 | **OPEN** | Engineering + operator |
| B-13 | Artefak rilis exact-SHA belum dibuat/ditandatangani | Belum ada artifact manifest (SHA-256 bundle, commit SHA, run ID) untuk kandidat ini; deploy belum mungkin sampai B-02/B-06 ada. | G0-14 | **OPEN** | Release engineer |

## P2 — Kualitas / operasional

| ID | Item | Detail | Status |
|---|---|---|---|
| B-14 | Dua test integrasi D1 butuh env khusus dan tidak berjalan pada `CI=true npm test` default | `tests/admin-assignment-restored-d1-http.integration.test.mjs` (`BINER_RESTORED_D1_INTEGRATION=1`, butuh snapshot produksi) — skip disengaja, gagal-closed. | Dijelaskan; tidak menutupi critical path |
| B-15 | Istilah timeframe UI | Durasi ronde `15s/30s/45s/60s/5m` vs timeframe chart legacy `1m/5m/15m/1H/4H/1D` vs kontrak visual `1m/5m/15m/30m/1H` (AC-8). | **OPEN**, menunggu feed Market Reference |
| B-16 | Sisa file legacy UI/CSS | `legacyTradeView`, CSS `.nx-dipay-*`, state `exchangeFrom`/`dipayInvoice` masih ada; sudah ditandai agar tidak menyesatkan. | **OPEN** (kebersihan) |
| B-17 | `.dev.vars.example` masih mencantumkan `ADMIN_USERNAME` | Contoh env lokal legacy; bukan secret. Perlu diselaraskan ke model Owner-provisioned Admin. | **OPEN** |
| B-18 | ~~Akar kegagalan runner GitHub Actions belum diketahui~~ | Runner kembali pulih pada run `53053206835` (SUCCESS); penyebab sebelumnya tidak pernah diumumkan — dicatat sebagai **BELUM DIKETAHUI**, tidak diulang lagi. | **CLOSED (gejala hilang)** |

---

## Ringkasan gate G0-1…G0-14

| Gate | Status | Catatan |
|---|---|---|
| G0-1 Product Authority | **BLOCKED** | Register & konflik ditulis; keputusan pemilik belum ada (B-01) |
| G0-2 Exact SHA CI | **PASS (validate)** | CI run `53054179976` SUCCESS @ `5483d0e8` (PR #176, deploy SKIPPED) dan sebelumnya `53053206835` @ `11c5019e`; lokal `CI=true npm test` 524/0/1. G0-537 QA acceptance lokal PASS pada exact HEAD ini; workflow G0-537 CI belum pernah mendapat runner (lihat B-02) |
| G0-3 Security | **BLOCKED** | Kode + test lokal ada (termasuk perbaikan B-05); reviewer independen belum ada (B-10) |
| G0-4 Database | **BLOCKED** | Migrasi lokal 0001–0040 PASS; produksi masih 0028 (B-03) |
| G0-5 Ledger | **NOT VERIFIED** | Test D1 lokal ada/reconciliation; tidak ada data/ronde live |
| G0-6 Market | **FAIL** | Feed 4 simbol/5 timeframe belum ada; hak provider belum diketahui (B-09) |
| G0-7 Frontend | **PARTIAL** | Baseline publik Run 655 PASS; surface legacy Rupiah/Dipay masih dapat dicapai (B-11) |
| G0-8 Owner | **BLOCKED** | Kode/test lokal ada; produksi tanpa Owner/secret (B-04) |
| G0-9 Backup | **PASS (restore)** | Restore rehearsal run `53054185785` @ `5483d0e8` = SUCCESS (snapshot 0028 → isolasi lokal → migrasi kandidat → integritas → suite). Retensi/plan tetap BELUM DIKETAHUI |
| G0-10 Rollback | **BLOCKED** | Rehearsal schema-aware belum dijalankan pada kandidat (B-07) |
| G0-11 Approval | **BLOCKED** | Environment tidak terbukti, reviewer tidak ada (B-06, B-10) |
| G0-12 Smoke | **BLOCKED** | Belum ada deploy; sandbox tak dapat menjangkau domain (B-08) |
| G0-13 Observability | **OPEN** | Belum ada bukti monitoring/alert/ready endpoint (B-12) |
| G0-14 Release manifest | **OPEN** | Belum ada artefak exact-SHA (B-13) |

---

## Tindakan minimum untuk pemilik (di luar kemampuan agent)

1. **Putuskan konflik authority** (AC-1/AC-2/AC-3) secara tertulis; perbarui `docs/authority-register.md`.
2. **Perbaiki eksekusi GitHub Actions** pada repo (billing/runner) agar exact-head CI/G0-537/restore dapat berjalan; lalu jalankan ulang pada SHA final.
3. **Aktifkan proteksi** `production` environment (required reviewer independen, prevent self-review) dan tunjuk reviewer keamanan formal.
4. **Tetapkan secret Owner** (`OWNER_USERNAME`/`OWNER_PASSWORD` atau `BINER_BOOTSTRAP_KEY`) melalui kanal aman, setelah prosedur bootstrap Owner disetujui.
5. **Sediakan akses Cloudflare read-only** (token ber-scope minimal) untuk verifikasi live dan rehearse restore/rollback.
6. **Konfirmasi hak/plan provider market data** untuk 4 simbol / 5 timeframe.

Setelah semua P0 CLOSED dan gate G0-1…G0-14 GO, ikuti urutan release di `docs/EXECUTION_WORKFLOW.md`/`.github/workflows/deploy.yml` (Worker schema-aware dulu → migrasi D1 → pin versi → smoke → rollback bila gagal).
