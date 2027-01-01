# Keputusan Faktor Payout Koin BINER v1.1

> **HISTORICAL ONLY — NOT AN ACTIVE PRODUCT AUTHORITY (1 January 2027):** This dated document is retained for audit traceability. All product-rule clauses in it are superseded. The only active product rules are QRIS Dipay Top Up, the 12-symbol Market Reference catalogue, and 1 Koin = Rp100. Do not apply other clauses here as current requirements.

Tanggal keputusan awal: 15 Desember 2026  
Penegasan BOS: 19 Desember 2026

## Aturan produk yang berlaku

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
