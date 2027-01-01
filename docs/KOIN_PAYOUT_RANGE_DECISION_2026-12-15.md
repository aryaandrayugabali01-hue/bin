# Keputusan Faktor Payout Koin BINER v1.1

> **ARSIP SAJA — 1 Januari 2027:** Keputusan payout/multiplier dan parameter ronde di bawah disimpan sebagai catatan historis, bukan aturan produk aktif. Ketentuan Winrate yang disebut sebagai konteks tetap mengikuti aturan Winrate lama dan tidak diubah oleh tugas ini. Aturan produk yang ditangani tugas ini hanya Top Up QRIS aktif, tepat 12 simbol, dan 1 Koin = Rp100.

Tanggal keputusan awal: 15 Desember 2026  
Penegasan BOS: 19 Desember 2026

## Catatan aturan historis (tidak aktif)

Komponen profit pada ronde MENANG berada pada rentang **0,85 sampai 0,95 inklusif**, dengan langkah **0,01**. Penegasan BOS pada 19 Desember 2026 memastikan rentang 0,89–0,95 pada ZIP 11 Desember sudah usang dan tidak boleh dipakai.

Rumus:
- Nilai kemenangan: **N = M × r**.
- Total pengembalian saat MENANG: **H = M + N**, setara multiplier total **1,85x–1,95x** termasuk modal.
- Saat KALAH, seluruh modal ronde dikonsumsi; tidak ada pengembalian modal.
- Komponen profit 0,85–0,95 bukan Admin Winrate. Admin Winrate 0,00%–100,00% secara terpisah mengatur distribusi MENANG/KALAH di server.

## Hal yang belum ditentukan oleh keputusan produk

Keputusan BOS 19 Desember hanya mengunci himpunan nilai komponen profit dan rumusnya. Hal-hal berikut **BELUM DIKETAHUI pada tingkat produk**:
- probabilitas atau distribusi sampling untuk masing-masing nilai r;
- mekanisme RNG, entropy, seed, dan generator yang diwajibkan;
- waktu tepat pemilihan/penguncian faktor r dalam lifecycle ronde.

Pernyataan lama bahwa faktor selalu memakai secure RNG atau selalu dipilih tepat setelah outcome MENANG bukan aturan produk aktif. Perilaku seperti itu hanya boleh dicatat sebagai fakta implementasi jika dibuktikan pada source commit dan deployment yang tepat; jangan menjadikannya kontrak produk.

## Catatan migrasi historis

Migration `0027_koin_payout_factor_range.sql` memperluas constraint kolom tersimpan dari rentang sebelumnya menjadi 85–95. Migration membangun ulang tabel ronde secara eksplisit, menyalin seluruh kolom dan baris, lalu memulihkan indeks serta trigger. Ini adalah catatan implementasi migrasi, bukan penetapan distribusi sampling atau waktu penguncian faktor.

Nilai pada mockup tetap ilustrasi dan tidak boleh disemai ke akun produksi.
