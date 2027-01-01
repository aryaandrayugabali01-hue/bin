# BINER Koin Engine: aturan Winrate dan multiplier

> **ARSIP SAJA — 1 Januari 2027:** Catatan historis/teknis, bukan kontrak produk aktif. Seluruh ketentuan Winrate, ronde, stake, distribusi hasil, payout, multiplier, saldo, provisioning, dan closed-loop di bawah tidak lagi menjadi aturan produk aktif. Aturan aktif hanya Top Up QRIS, tepat 12 simbol, dan 1 Koin = Rp100. Simpan dokumen ini untuk jejak audit; jangan gunakan untuk mengaktifkan kembali aturan lama.

## Batas konfigurasi Admin
Admin hanya dapat membuat policy persentase Winrate:
- `GLOBAL`: nilai awal **50.00%**, menjadi nilai dasar untuk semua anggota.
- `PER_USER`: override untuk satu anggota aktif dan terverifikasi; jika aktif dan efektif, mengalahkan Global.
- Panel Admin mengatur kedua persentase melalui slider 0.00%–100.00%, langkah 0.01%; perubahan disimpan otomatis saat slider dilepas.
- Outcome distribution BINER v1.1 hanya `PROBABILITY`; `BATCH_QUOTA` resmi dihapus pada amendment BOS 15 Desember 2026. Tidak ada allocator batch aktif.
- Tidak ada field konfigurasi payout, multiplier, distribusi hasil, atau ukuran batch pada API policy Admin.

Permintaan policy yang menyertakan `payout`, `payoutMultiplier`, `payoutFactor`, `distributionMode`, `mode`, atau `batchSize` ditolak dengan `UNSUPPORTED_POLICY_FIELD`. Outcome dibuat per ronde melalui PROBABILITY berdasarkan Winrate efektif. Tabel batch lama hanya artefak kompatibilitas migrasi/riwayat dan tidak dipakai untuk eksekusi.

## Multiplier hasil MENANG
Multiplier total termasuk modal berada pada rentang inklusif **1.85x–1.95x**.
- Produk mengunci himpunan nilai komponen profit 85–95 inklusif dengan langkah 0,01; produk **tidak menetapkan** probabilitas tiap nilai atau distribusi sampling. Jangan menganggap nilai-nilai tersebut equally likely.
- Fakta implementasi sumber main saat ini: `randomWinProfitPercent()` memanggil `secureRandomInt()` dengan `crypto.getRandomValues()` dan rejection sampling pada 11 integer. Ini hanya perilaku kode main saat ini, bukan aturan produk atau bukti Worker produksi v89 memakai implementasi yang sama. Paritas Worker v89 tetap BELUM DIKETAHUI.
- Total pengembalian = modal + keuntungan.
- Contoh: modal 100 Koin; faktor keuntungan 85% menghasilkan total 185 Koin (1.85x), sedangkan 95% menghasilkan total 195 Koin (1.95x).
- KALAH: total pengembalian 0; modal yang telah di-reserve tidak dikembalikan.
- UP/NAIK dan DOWN/TURUN memakai aturan multiplier yang sama.

Kolom historis `payout_factor_bp` menyimpan **persentase keuntungan**, bukan multiplier total. API publik menggunakan nama `payoutMultiplier` dan mengembalikan nilai total 1.85–1.95. Jangan memakai kolom historis tersebut sebagai nilai multiplier langsung.

## Perhitungan Winrate dan multiplier terpisah
Winrate menentukan probabilitas outcome MENANG/KALAH saat ronde dibuat. Multiplier hanya menentukan besaran pengembalian setelah outcome MENANG saat settlement. Perubahan salah satu tidak mengubah parameter yang lain. Snapshot ronde menyimpan policy Winrate; nilai multiplier dicatat pada settlement.

## Migrasi historis
`0023_koin_engine.sql` adalah migrasi awal dan memiliki batas lama 89–95. `0027_koin_payout_factor_range.sql` adalah migrasi koreksi produksi yang memperluas batas menjadi 85–95. Jangan mengedit migrasi yang sudah diterapkan; perubahan skema baru harus memakai nomor migrasi baru.


## Kontrak implementasi dan acceptance

Spesifikasi teknis terperinci, struktur snapshot, kolom profit/multiplier, trigger database, perlindungan retry/idempotency, dan persyaratan acceptance produksi mengikuti [KOIN_WINRATE_MULTIPLIER_CONTRACT.md](KOIN_WINRATE_MULTIPLIER_CONTRACT.md). Dokumen teknis ini melengkapi aturan produk di halaman ini, bukan membuat kontrol payout baru untuk Admin.


## Pemisahan dari modul leverage lama

Nama `tradeMultiplier`, `.nx-trade-multipliers`, dan label leverage 5X–160X berasal dari modul Long/Short lama. Itu adalah pengali margin posisi lama, bukan pengali hasil MENANG Koin. Route legacy dinonaktifkan dan istilah tersebut tidak dipakai oleh engine ronde UP/DOWN. Perubahan Koin harus menggunakan `payoutMultiplier` hasil settlement dan batas 1.85x–1.95x termasuk modal.


Keputusan default Global 50.00% dan perilaku slider dicatat pada [addendum 15 Desember 2026](KOIN_GLOBAL_WINRATE_DEFAULT_2026-12-15.md).