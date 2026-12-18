# Rekonsiliasi Kontrak BINER v1.1 — 19 Desember 2026

**Satu-satunya acuan produk aktif:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Revisi paket:** 11 Desember 2026  
**Baseline source:** `main` `a50563416a4ae7a969aeba8c26a7555a7058b4a5`  
**Mode:** audit non-production; production D1 hanya SELECT.

## 1. Koreksi otoritas

Pernyataan repository/dokumen yang menyebut amendment 15 Desember sebagai pengganti ZIP tidak memiliki otoritas atas paket final aktif ini. ZIP tetap menjadi satu-satunya acuan produk. README repository, migration, UI fixture, kode lama, dan dokumen audit adalah bukti implementasi atau temuan konflik, bukan keputusan produk.

## 2. Kontrak tertulis dan kondisi source

| Area | Ketentuan ZIP final | Kondisi source `main` yang teridentifikasi | Penilaian |
|---|---|---|---|
| Outcome distribution | `PROBABILITY` dan `BATCH_QUOTA`; batch Global dan setiap Per User terisolasi | Migration 0033 menonaktifkan BATCH_QUOTA untuk policy/round baru | MISMATCH |
| Winrate | 0–100%; Global default; Per User override satu user; Global pause menghentikan ronde baru | Resolver/policy harus diuji terhadap dua mode dan seluruh precedence | BELUM LULUS |
| Faktor kemenangan | Profit factor `r=0.89–0.95`, langkah 0.01; hanya setelah MENANG | Main memakai total multiplier 1.85x–1.95x termasuk modal | MISMATCH |
| Total hadiah MENANG | `N=M×r`; `H=M+N=M×(1+r)`; total 1.89x–1.95x | Total 1.85x–1.95x | MISMATCH |
| Seed Global awal | Tidak ada angka seed numerik yang ditetapkan paket | Migration 0031 memasukkan 50.00% | MISMATCH |
| Stake minimum/maksimum | Tidak ditetapkan sebagai angka pada kontrak paket; angka mockup hanya fixture | Migration 0032 membatasi 100–50.000 Koin | MISMATCH |
| Per User | Minimal target Winrate khusus; mode, batch size, dan jadwal mengikuti Global kecuali kontrak/desain existing secara eksplisit mendukung pengaturan khusus | Kemampuan aktual harus dibuktikan | BELUM LULUS |
| Top Up | Placeholder disabled `Segera Hadir`, tanpa modal/API/mutasi | Semua entry point perlu dibuktikan inert | BELUM LULUS |
| Public/auth | Halaman yang disetujui tetap dibekukan | HTTP status/screenshot belum dapat diambil pada sesi ini | BELUM DIKETAHUI |

**Pemisahan wajib:** Winrate menentukan distribusi MENANG/KALAH. Faktor payout hanya menghitung hadiah setelah MENANG. Angka 85–95% profit bukan Winrate dan tidak boleh menjadi input outcome.

## 3. Rumus yang wajib diuji

```text
r ∈ {0.89, 0.90, 0.91, 0.92, 0.93, 0.94, 0.95}
N = M × r
H = M + N
```

Server memilih `r` secara acak per ronde MENANG. Distribusi pemilihan faktor, seed, dan generator harus dibuktikan; jangan mengasumsikan distribusi tertentu. KALAH menghilangkan seluruh modal. Semua nilai Koin dua desimal, decimal/integer-cents arithmetic, ROUND_UP pada nilai absolut ke 0.01; debit diberi tanda minus setelah pembulatan.

## 4. Parameter yang belum ditetapkan

- Nilai awal numerik Winrate Global: **BELUM DIKETAHUI**.
- Batas minimum/maksimum nominal ronde: **BELUM DIKETAHUI**.
- Besaran dan mekanisme provisioning awal Koin: **BELUM DIKETAHUI** sampai Gate 0 memetakan sistem existing.
- Identitas Owner produksi, approver, custodian utama/cadangan, dan otoritas reset/revoke: **BELUM DIKETAHUI**.

Nilai yang ada pada source/migration tidak mengisi kekosongan keputusan produk.

## 5. Gate 0 release boundary

Production Worker `biner` aktif pada version 89 / 100% traffic. D1 `biner-db` masih pada migration 0028. Tidak ada D1 write, remote migration, secret mutation, Owner provisioning, Worker deploy, atau traffic change dalam pemeriksaan ini.

Gate 0 tetap **NO-GO** sampai semua blocker kritis memiliki bukti source/deployment dan decision matrix GO. Tidak ada fitur ronde, outcome, saldo, ledger, provisioning, atau migration yang boleh diaktifkan sebelum itu.
