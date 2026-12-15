# Keputusan Winrate dan Pengali Total Koin BINER v1.1

**Tanggal:** 15 Desember 2026  
**Status:** Keputusan produk final, menggantikan tafsir rumus pada dokumen ini sebelumnya.

Dokumen ini menegaskan bahwa Admin hanya mengatur **Winrate Global** dan **Winrate Per User**. Pengali hasil bukan pengaturan Admin.

## 1. Pengaturan Admin

- **Winrate Global** menjadi nilai dasar bagi seluruh Member.
- **Winrate Per User** menjadi override untuk Member tertentu; jika override aktif, nilainya menggantikan Global hanya untuk Member tersebut.
- Winrate disimpan sebagai persentase 0–100%, dengan versioning, effective time, alasan, aktor, audit trail, dan snapshot pada setiap ronde.
- Nilai awal Global harus dimasukkan berdasarkan keputusan Admin. Nilai mockup atau data dummy tidak boleh dijadikan nilai produksi.
- Tidak ada menu atau API Admin untuk mengubah payout/multiplier, batch size, ataupun distribusi hasil.

## 2. Penentuan MENANG/KALAH

Server menggunakan secure random number generator sesuai Winrate efektif. Metode yang sama berlaku untuk pilihan **UP** dan **DOWN**. Arah pilihan tidak mengubah peluang yang ditetapkan policy.

Hasil ronde ditentukan server dan bukan settlement berdasarkan pergerakan harga pasar.

## 3. Pengali total otomatis

Setelah ronde berstatus **MENANG**, sistem memilih secara acak satu nilai integer dari **185% sampai 195% inklusif**, dengan langkah 1% (total 11 kemungkinan). Nilai tersebut adalah pengembalian total termasuk modal:

| Pengali total | Modal 100 Koin | Keuntungan bersih | Total kembali |
|---:|---:|---:|---:|
| 1,85x | 100 | 85 | 185 |
| 1,86x | 100 | 86 | 186 |
| 1,87x | 100 | 87 | 187 |
| 1,88x | 100 | 88 | 188 |
| 1,89x | 100 | 89 | 189 |
| 1,90x | 100 | 90 | 190 |
| 1,91x | 100 | 91 | 191 |
| 1,92x | 100 | 92 | 192 |
| 1,93x | 100 | 93 | 193 |
| 1,94x | 100 | 94 | 194 |
| 1,95x | 100 | 95 | 195 |

Rumus backend dengan unit integer 0,01 Koin:

`keuntungan = ceil(modal × (persen_pengali_total − 100) / 100)`

`total_pengembalian = modal + keuntungan`

**KALAH:** tidak ada pengembalian dari modal yang dipertaruhkan; multiplier dan total payout tersimpan null/0 sesuai schema.

Pengali berlaku sama pada UP dan DOWN. Winrate menentukan frekuensi MENANG/KALAH; pengali menentukan besar pengembalian setelah MENANG. Keduanya dua mekanisme terpisah.

## 4. Makna angka 0,85–0,95 pada keputusan sebelumnya

Angka **0,85–0,95** adalah bagian keuntungan bersih, bukan total multiplier. Karena modal ikut dikembalikan pada MENANG, pengali totalnya menjadi **1,85x–1,95x**.

Jadi rumus lama yang menyebut “modal × faktor 0,85–0,95, lalu ditambah modal” menghasilkan nilai total 1,85x–1,95x. Kesalahannya ada pada nama/penyajian faktor, bukan pada nilai ekonominya.

## 5. Perubahan schema dan kompatibilitas

Migration `0027_koin_payout_factor_range.sql` adalah bagian dari riwayat migrasi dan tidak diubah. Schema runtime sebelumnya menyimpan keuntungan bersih 85–95 pada kolom `payout_factor_bp`. Migration `0028_koin_winrate_and_total_multiplier_contract.sql` mengganti kolom runtime menjadi `payout_multiplier_pct`, memindahkan nilai historis dengan menambahkan 100, dan menerapkan constraint 185–195.

Perhitungan keuntungan settlement memakai `payout_multiplier_pct - 100`; total pengembalian tetap modal + keuntungan. Riwayat, indeks, foreign key, dan trigger reservasi/settlement dipertahankan oleh migration rebuild.

Policy Global disimpan dengan mekanisme internal tetap `PROBABILITY`; Per User tidak memiliki mode distribusi. Batch quota tidak lagi tersedia di API Admin ataupun jalur pembuatan ronde baru.

Lihat [BINER Winrate and Multiplier Contract](BINER_WINRATE_MULTIPLIER_CONTRACT.md) sebagai kontrak teknis yang dipakai source, schema, dan test.

Nilai mockup tetap ilustrasi dan tidak boleh disemai ke akun produksi.
