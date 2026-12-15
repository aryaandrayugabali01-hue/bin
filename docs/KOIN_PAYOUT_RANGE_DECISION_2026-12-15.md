# Keputusan Faktor Payout Koin BINER v1.1

Tanggal: 15 Desember 2026

Aturan final faktor payout kemenangan adalah **0,85 sampai 0,95 inklusif**, dengan langkah 0,01. Faktor dipilih oleh server menggunakan secure random number generator dan hanya diterapkan setelah hasil ronde MENANG. Faktor payout tidak menentukan Winrate; Winrate Global/Per User tetap mengatur peluang MENANG/KALAH.

Rumus:
- Nilai kemenangan = modal ronde × faktor payout.
- Total pengembalian saat MENANG = modal ronde + nilai kemenangan.
- Saat KALAH, seluruh modal ronde dikonsumsi; faktor payout, nilai kemenangan, dan total payout bernilai nol.

Migration `0027_koin_payout_factor_range.sql` memperluas constraint kolom tersimpan dari rentang sebelumnya menjadi 85–95. Migration membangun ulang tabel ronde secara eksplisit, menyalin seluruh kolom dan baris, lalu memulihkan empat indeks serta lima trigger (stake boundary, reserve, validation settlement, dan apply settlement). Tidak ada saldo lama yang dipindahkan atau dibuat.

Nilai di mockup tetap data ilustrasi dan tidak boleh disemai ke akun produksi.
