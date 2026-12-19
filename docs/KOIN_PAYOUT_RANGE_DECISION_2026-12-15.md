# Keputusan Faktor Payout Koin BINER v1.1

Tanggal keputusan awal: 15 Desember 2026
Penegasan BOS: 19 Desember 2026

Aturan final komponen profit kemenangan adalah **0,85 sampai 0,95 inklusif**, dengan langkah 0,01. Penegasan BOS pada 19 Desember 2026 memastikan rentang 0,89–0,95 di ZIP 11 Desember sudah usang dan tidak boleh digunakan. Faktor dipilih oleh server menggunakan secure random number generator dan hanya diterapkan setelah hasil ronde MENANG. Komponen profit ini bukan Winrate dan tidak menentukan hasil MENANG/KALAH. Winrate Global/Per User 0,00%–100,00% tetap mengatur distribusi MENANG/KALAH secara terpisah.

Rumus:
- Nilai kemenangan = modal ronde × faktor payout.
- Total pengembalian saat MENANG = modal ronde + nilai kemenangan, setara multiplier total 1,85x–1,95x termasuk modal.
- Saat KALAH, seluruh modal ronde dikonsumsi; faktor payout, nilai kemenangan, dan total payout bernilai nol.

Migration `0027_koin_payout_factor_range.sql` memperluas constraint kolom tersimpan dari rentang sebelumnya menjadi 85–95. Migration membangun ulang tabel ronde secara eksplisit, menyalin seluruh kolom dan baris, lalu memulihkan empat indeks serta lima trigger (stake boundary, reserve, validation settlement, dan apply settlement). Tidak ada saldo lama yang dipindahkan atau dibuat.

Nilai di mockup tetap data ilustrasi dan tidak boleh disemai ke akun produksi.
