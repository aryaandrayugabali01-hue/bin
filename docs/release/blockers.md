# BINER v1.1 — Release Blockers

**Tanggal:** 2026-12-31 (UTC) / 2027-01-01 (WIB).
**Branch:** `arena/02e8dc21-bin` — PR #176; exact SHA dicatat pada setiap run CI. **Kandidat produksi: NO-GO.**
**Keputusan rilis:** **`BINER_FULL_STACK_PRODUCTION_READY = NO-GO`**.

Urutan prioritas: **P0** = menghalangi rilis/berisiko data atau uang; **P1** = wajib sebelum GO; **P2** = perbaikan kualitas/operasional. Status: `OPEN` (belum dikerjakan), `BLOCKED` (butuh akses/approval eksternal), `CLOSED` (tuntas di unit kerja ini).

---

## P0 — Rilis terhalang

| ID | Blocker | Bukti/Detail | Gate | Status | Pemilik tindakan |
|---|---|---|---|---|---|
| B-01 | Konflik authority AC-1–AC-3 | Diputuskan dalam `docs/OWNER_DECISION_2027-01-01.md`; AC-1 Top Up nonaktif, AC-2 tepat 4 simbol/5 timeframe visual, AC-3 tanpa konversi Rupiah. Revisi 8 untuk area ini hanya arsip historis. | G0-1 | **CLOSED** | — |
| B-02 | Exact-head CI kandidat | Run `53054179976` PASS pada SHA `5483d0e8cf936a8a1643fb6b8fd8911672dfdd59` (validate PASS, deploy SKIPPED); restore `53054185785` PASS pada SHA yang sama. Perubahan dokumen dan regression guard terbaru pada PR #176 wajib mendapat CI exact-head baru sebelum status G0-2 ditutup. | G0-2 | **PARTIAL — perlu CI pada HEAD terbaru** | Engineering/Release |
| B-03 | Produksi belum selaras dengan kandidat | D1 `biner-db` masih di migrasi `0028`; tidak ada `0035 auth_epoch`, `0039 admin_user_assignments`, `0040` trigger batch, `0031` seed 50%, `0032` cap 50.000; trigger stake live masih 100.000 Koin; Worker live v89 tanpa guard Owner singleton. | G0-4 | **BLOCKED** (menunggu G0-2, G0-10, G0-11) | Release manager setelah gate GO |
| B-04 | Owner custody belum ada di produksi | `users.role='owner'`=0, `owner_guard`=0, Admin aktif=0; nama secret Worker tidak memuat `OWNER_USERNAME`/`OWNER_PASSWORD`/`BINER_BOOTSTRAP_KEY`. Bootstrap Owner tidak boleh dilakukan tanpa prosedur yang disetujui. | G0-8 | **BLOCKED** | Pemilik infrastruktur (menetapkan secret via kanal aman) + runbook yang disetujui |
| B-05 | ~~Rilis assignment Admin bisa lolos dengan `released_by_role=NULL`~~ | Ditemukan di merge: `0039` memakai `='owner'`/`<>'owner'`; di SQLite CHECK NULL lulus dan `NULL<>'owner'` NULL, sehingga UPDATE rilis dengan role NULL lolos. **Diperbaiki** ke `IS 'owner'`/`IS NOT 'owner'` + regresi `tests/admin-user-assignment.test.mjs` (6/6). | G0-3 | **CLOSED** | — |
| B-06 | Protected `production` environment & reviewer independen belum terbukti; API rulesets 403 | `deploy.yml` mensyaratkan `required_reviewers` + `prevent_self_review` dan gagal tertutup, tetapi konfigurasi live belum terverifikasi; tidak ada review formal pada PR #170 (`permission: none`). | G0-11 | **BLOCKED** | Pemilik repo (aktifkan branch protection/ruleset + reviewer) |
| B-07 | Restore terbukti; rollback schema-aware masih perlu rehearsal eksplisit | **Restore rehearsal LULUS** pada exact candidate `5483d0e8`: workflow `BINER Gate 0 Production Snapshot Restore` run `53054185785` (workflow_dispatch, `arena/02e8dc21-bin` @ `5483d0e8`) = SUCCESS, semua step sukses: export snapshot produksi read-only, verifikasi snapshot tepat D1 0028, restore ke D1 lokal terisolasi, terapkan migrasi kandidat, verifikasi integritas/migrasi/Global policy, jalankan suite regresi kandidat, hapus file snapshot dari runner. Sisa: rehearsal rollback schema-aware yang eksplisit untuk kandidat (uji `historic-worker-v89-rollback-compatibility` dan `owner-bootstrap-wrangler-d1.integration` sudah lulus di suite), plus bukti retensi/plan. `tests/admin-assignment-restored-d1-http.integration.test.mjs` masih butuh snapshot via `BINER_RESTORED_D1_INTEGRATION=1` (gagal-closed bila DB kosong; terverifikasi manual 1 fail). | G0-9 PASS (restore), G0-10 | **PARTIAL** | Release engineer (rehearsal rollback + retensi plan) |
| B-08 | Smoke HTTP publik dan readiness produksi belum dibuktikan pada kandidat | Read-only Cloudflare audit 2027-01-01 membuktikan Worker `biner` v89/100% dan D1 `biner-db` migration 0028. Query D1 hanya SELECT (`rows_written=0`, `changed_db=false`). Smoke HTTP halaman publik/API dan readiness pasca-rilis belum dilakukan pada exact candidate; tidak ada rilis yang diotorisasi. | G0-12 | **BELUM DIKETAHUI** | Operator + Release engineer |

## P1 — Wajib sebelum GO

| ID | Blocker | Detail | Gate | Status | Pemilik |
|---|---|---|---|---|---|
| B-09 | Market Reference belum memenuhi kontrak 4 simbol/5 timeframe | `/api/market` (`src/market-data.js`) hanya memasok `PAXG/BTC/ETH/BNB/SOL/XRP` (`*USDT`, ticker 24h, tanpa OHLC/timeframe). UI Member menampilkan 4 simbol sebagai placeholder “Feed visual belum tersedia”. Hak tampilan/komersial provider (Twelve Data, Binance, CoinGecko, Kraken) **BELUM DIKETAHUI**. Symbol mapping dilarang disubstitusi. | G0-6 | **OPEN** | Engineering (adapter) + pemilik (hak/plan provider) |
| B-10 | Tidak ada reviewer keamanan independen formal | Belum ada review APPROVED pada exact SHA kandidat. | G0-3, G0-11 | **BLOCKED** | Pemilik menunjuk reviewer independen |
| B-11 | Fallback UI legacy memiliki fungsi lama tetapi tidak dapat dirender oleh Member aktif | `render()` mengembalikan route Member di luar allowlist ke `home`; `memberNavTarget()` menolak route legacy; Member view map memakai layar Koin dan regression test memeriksa larangan Rupiah/QRIS/top-up aktif. Regression spesifik route guard ditambahkan pada sesi ini. Sisa fungsi fallback lama adalah backlog P2, bukan blocker G0. | G0-7 | **CLOSED sebagai blocker** | — |
| B-12 | Smoke pasca-deploy & observability belum dijalankan di produksi | `scripts/post-deploy-smoke.mjs`, `scripts/worker-version-control.mjs` ada; `/api/health` tidak punya `/api/ready`/version endpoint; belum ada bukti monitoring/alert aktif. | G0-12, G0-13 | **OPEN** | Engineering + operator |
| B-13 | Artefak rilis exact-SHA belum dibuat/ditandatangani | Belum ada artifact manifest (SHA-256 bundle, commit SHA, run ID) untuk kandidat ini; deploy belum mungkin sampai B-02/B-06 ada. | G0-14 | **OPEN** | Release engineer |

## P2 — Kualitas / operasional

| ID | Item | Detail | Status |
|---|---|---|---|
| B-14 | Dua test integrasi D1 butuh env khusus dan tidak berjalan pada `CI=true npm test` default | `tests/admin-assignment-restored-d1-http.integration.test.mjs` (`BINER_RESTORED_D1_INTEGRATION=1`, butuh snapshot produksi) — skip disengaja, gagal-closed. | Dijelaskan; tidak menutupi critical path |
| B-15 | Istilah timeframe UI | Durasi ronde `15s/30s/45s/60s/5m` vs timeframe chart legacy `1m/5m/15m/1H/4H/1D` vs kontrak visual `1m/5m/15m/30m/1H` (AC-8). | **OPEN**, menunggu feed Market Reference |
| B-16 | Sisa file legacy UI/CSS | `legacyTradeView`, CSS `.nx-dipay-*`, state `exchangeFrom`/`dipayInvoice` masih ada; sudah ditandai agar tidak menyesatkan. | **OPEN** (kebersihan) |
| B-17 | ~~Contoh environment masih memakai kredensial Admin legacy~~ | `.dev.vars.example` sudah memakai `OWNER_USERNAME`, `OWNER_PASSWORD`, dan `BINER_BOOTSTRAP_KEY`; file itu menjelaskan `ADMIN_USERNAME`/`ADMIN_PASSWORD` tidak didukung. | — | **CLOSED — false positive dokumen lama** | — |
| B-18 | ~~Akar kegagalan runner GitHub Actions belum diketahui~~ | Runner kembali pulih pada run `53053206835` (SUCCESS); penyebab sebelumnya tidak pernah diumumkan — dicatat sebagai **BELUM DIKETAHUI**, tidak diulang lagi. | **CLOSED (gejala hilang)** |

---

## Ringkasan gate G0-1…G0-14

| Gate | Status | Catatan |
|---|---|---|
| G0-1 Product Authority | **PASS** | A9 owner decision ditulis; AC-1/AC-2/AC-3 resolved; Revisi 8 untuk area konflik ditandai archive-only. |
| G0-2 Exact SHA CI | **PARTIAL** | Parent SHA `5483d0e8` CI PASS dan restore PASS; dokumen + regression terbaru pada PR #176 menunggu exact-head CI baru. |
| G0-3 Security | **BLOCKED** | Kode + test lokal ada (termasuk perbaikan B-05); reviewer independen belum ada (B-10) |
| G0-4 Database | **BLOCKED** | Migrasi lokal 0001–0040 PASS; produksi masih 0028 (B-03) |
| G0-5 Ledger | **NOT VERIFIED** | Test D1 lokal ada/reconciliation; tidak ada data/ronde live |
| G0-6 Market | **FAIL** | Feed 4 simbol/5 timeframe belum ada; hak provider belum diketahui (B-09) |
| G0-7 Frontend | **PARTIAL** | Member active-route allowlist dan Koin view memblokir legacy IDR/Dipay; feed visual Market Reference masih placeholder dan perlu acceptance visual exact-head. |
| G0-8 Owner | **BLOCKED** | Kode/test lokal ada; produksi tanpa Owner/secret (B-04) |
| G0-9 Backup | **PASS (restore)** | Restore rehearsal run `53054185785` @ `5483d0e8` = SUCCESS (snapshot 0028 → isolasi lokal → migrasi kandidat → integritas → suite). Retensi/plan tetap BELUM DIKETAHUI |
| G0-10 Rollback | **BLOCKED** | Rehearsal schema-aware belum dijalankan pada kandidat (B-07) |
| G0-11 Approval | **BLOCKED** | Environment tidak terbukti, reviewer tidak ada (B-06, B-10) |
| G0-12 Smoke | **BELUM DIKETAHUI** | Read-only Cloudflare state terverifikasi; smoke endpoint publik/API dan readiness pasca-rilis belum dilakukan karena belum ada release yang disetujui. |
| G0-13 Observability | **OPEN** | Belum ada bukti monitoring/alert/ready endpoint (B-12) |
| G0-14 Release manifest | **OPEN** | Belum ada artefak exact-SHA (B-13) |

---

## Tindakan minimum untuk pemilik (di luar kemampuan agent)

1. **Tidak ada keputusan produk AC-1–AC-3 yang masih ditunggu.** Implementasikan dan uji A9 pada PR #176; keputusan lama yang berlawanan hanya historis.
2. **Selesaikan validasi exact-head** PR #176, termasuk G0-537 CI dan schema-aware rollback G0-10; jangan mengandalkan hasil pada parent SHA.
3. **Aktifkan proteksi** `production` environment (required reviewer independen, prevent self-review) dan tunjuk reviewer keamanan formal.
4. **Tetapkan secret Owner** (`OWNER_USERNAME`/`OWNER_PASSWORD` atau `BINER_BOOTSTRAP_KEY`) melalui kanal aman, setelah prosedur bootstrap Owner disetujui.
5. **Simpan credential audit/deploy ber-scope minimum sebagai GitHub secret** agar workflow dapat menjalankan verifikasi yang diperlukan; sesi Cloudflare read-only saat ini hanya membuktikan kondisi live.
6. **Konfirmasi hak/plan provider** untuk empat simbol dan lima timeframe; tanpa bukti hak dan feed segar, G0-6 tetap FAIL.

Setelah semua P0 CLOSED dan gate G0-1…G0-14 GO, ikuti urutan release di `docs/EXECUTION_WORKFLOW.md`/`.github/workflows/deploy.yml` (Worker schema-aware dulu → migrasi D1 → pin versi → smoke → rollback bila gagal).
