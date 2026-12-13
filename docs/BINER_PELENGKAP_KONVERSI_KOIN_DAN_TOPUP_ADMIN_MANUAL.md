# BINER v1.1 — Addendum Keputusan Koin, Provisioning Admin, dan Harga Aset

**Tanggal keputusan:** 2026-12-11  
**Status:** Keputusan BOS yang melengkapi paket BINER Member v1.1  
**Ruang lingkup:** sumber/alokasi Koin, batas ronde, durasi ronde, presisi saldo, dan konversi harga referensi aset  
**Otoritas:** Addendum ini hanya mengubah hal yang disebut secara eksplisit. Ketentuan lain dalam README paket v1.1 tetap berlaku.

## 1. Keputusan final

| Area | Ketentuan |
|---|---|
| Alokasi awal setiap akun | **0 Koin** |
| Sumber penambahan Koin | **Input manual Admin melalui panel Admin** |
| Top Up oleh Member | Tidak aktif; tidak ada pembayaran, invoice, checkout, atau payment provider |
| Presisi saldo dan mutasi Koin | Dua angka desimal: `0.00` |
| Pembulatan nilai Koin | Ke atas ke kelipatan `0.01` (`ROUND_UP` pada nilai absolut) |
| Minimum Koin per ronde | **100 Koin** |
| Maksimum Koin per ronde | **50.000 Koin** |
| Durasi ronde yang disahkan | **15, 30, 45, 60, dan 300 detik (5 menit)** |
| Harga referensi aset | Konversi backend-only menggunakan konstanta tetap **1 Koin = Rp100** |

Saldo awal nol berarti akun baru tidak menerima kredit otomatis, seed saldo, atau alokasi fixture. Koin hanya bertambah melalui operasi manual Admin yang sah dan tercatat pada ledger.

## 2. Provisioning/Kredit manual oleh Admin

Operasi kredit manual harus memenuhi seluruh invariant berikut:

1. Hanya sesi Admin berotorisasi yang dapat membuat kredit. Member tidak dapat memanggil operasi tersebut.
2. Target harus merupakan akun Member yang valid dan aktif.
3. Nominal harus positif, valid secara numerik, dan dinormalisasi ke dua desimal menggunakan ROUND_UP sesuai aturan Koin.
4. Setiap permintaan harus memiliki idempotency key yang unik dalam scope aktor/operasi yang sesuai. Pengulangan permintaan yang sama tidak boleh menggandakan saldo; penggunaan key yang sama dengan payload berbeda harus ditolak.
5. Mutasi saldo dan event ledger harus atomik. Kegagalan parsial tidak boleh meninggalkan saldo tanpa ledger atau ledger tanpa saldo.
6. Ledger menjadi satu-satunya sumber kebenaran saldo. Jangan membuat saldo kedua atau memperbarui angka tampilan secara terpisah.
7. Catat audit immutable yang memuat aktor Admin, Member target, nominal, alasan, waktu, idempotency/reference, dan referensi event ledger.
8. Operasi harus dapat direkonsiliasi dan dapat diuji terhadap pengulangan, timeout, kegagalan batch, serta percobaan lintas-akun.

UI Admin yang hanya menampilkan form atau tombol belum membuktikan operasi berjalan. Status kredit manual baru boleh dinyatakan aktif setelah endpoint, otorisasi, transaksi database, ledger, audit, idempotency, serta regresinya lulus.

## 3. Aturan ronde

Server wajib memvalidasi:
- nominal Koin setiap ronde berada dalam rentang inklusif **100–50.000 Koin**;
- durasi hanya salah satu dari **15, 30, 45, 60, 300 detik**;
- saldo tersedia mencukupi sebelum reservasi;
- user dan parameter ronde berasal dari sesi terautentikasi, bukan identitas tepercaya dari payload klien.

Durasi dan nominal yang sudah diterima server menjadi snapshot ronde dan tidak boleh berubah ketika ronde berjalan. Alur reserve, start, settlement, dan recovery harus idempotent. Kegagalan teknis tidak boleh otomatis menjadi hasil KALAH atau menyebabkan debit/kredit ganda.

Aturan outcome, policy Admin Winrate Global/Per User, dan formula payout tetap mengikuti README paket v1.1: hasil hanya MENANG/KALAH; winrate menentukan distribusi outcome; faktor payout acak 0.89–0.95 diterapkan hanya setelah MENANG; KALAH menghilangkan seluruh modal ronde. Semua keputusan harus disimpan sebagai snapshot server-side yang dapat diaudit.

## 4. Harga referensi aset: konversi backend-only

Konstanta sistem:

`KOIN_PER_IDR = 1 / 100`

Formula harga aset dalam Koin:

`asset_price_koin = ceil(asset_price_idr / 100)`

Contoh: harga referensi aset Rp67.587.669 menghasilkan harga referensi 675.877 Koin setelah pembulatan ke atas.

Ketentuan batas:
- Konstanta dan formula hanya digunakan di backend untuk mengonversi **harga referensi aset yang diperdagangkan** menjadi harga Koin bulat.
- Konstanta tidak boleh menjadi pengaturan frontend, panel edit, kurs yang ditampilkan kepada Member, atau nilai konversi saldo Koin.
- Ini bukan mekanisme pembelian/penjualan Koin, deposit, withdrawal, cash-out, transfer, atau penukaran saldo Koin ke uang.
- UI Member tetap menggunakan satuan Koin dan ketentuan closed-loop non-tunai pada paket v1.1. Tidak ada simbol Rp/IDR, estimasi nilai tunai saldo, maupun nilai uang yang dapat dicairkan.
- Pembulatan harga aset bulat menggunakan `ceil`; presisi saldo dan mutasi Koin tetap dua desimal. Kedua aturan ini mempunyai konteks berbeda dan tidak boleh dicampur.

## 5. Kontrak angka dan penyimpanan

Untuk implementasi saldo Koin, gunakan integer subunit atau decimal arithmetic yang menghindari floating-point drift. Representasi integer subunit harus menetapkan dan menguji secara eksplisit bahwa **1 unit penyimpanan = 0.01 Koin**. Contoh normalisasi:

| Nilai masukan | Nilai authoritative |
|---:|---:|
| 0.001 | 0.01 Koin |
| 1.230 | 1.23 Koin |
| 1.231 | 1.24 Koin |
| 9.999 | 10.00 Koin |

Debit membulatkan nilai absolut terlebih dahulu, kemudian menerapkan tanda negatif. Semua saldo, reservation, ledger event, payout, API, dan UI harus memakai nilai authoritative yang sama.

Skema `wallets`/`ledger` lama di database tidak boleh otomatis dianggap sebagai implementasi Koin. Semantik unit lama, catatan historis, dan ketergantungannya harus diverifikasi dahulu. Implementasi baru harus menjaga histori produksi dan menggunakan satu sumber saldo/ledger yang konsisten.

## 6. Batas fitur

- Tidak ada self-service Top Up, payment checkout, invoice, callback pembayaran, deposit, withdrawal, transfer antar-Member, jual-beli Koin, atau cash-out.
- Tidak ada provisioning otomatis selain kredit manual Admin yang telah tervalidasi.
- Akun baru menerima saldo awal 0 Koin.
- Semua data uji dan fixture harus terisolasi dari saldo dan data akun produksi.

## 7. Status implementasi

Keputusan dalam dokumen ini adalah **spesifikasi**, bukan bukti fitur telah aktif. Pada baseline audit 2026-12-14:
- konfigurasi API masih menyatakan `KOIN_PREVIEW` dan `koin.engine = NOT_CONFIGURED`;
- ronde masih disabled;
- provisioning manual, ledger Koin, reservation/recovery, outcome engine, dan persistensi Winrate belum diimplementasikan atau belum diverifikasi;
- seluruh implementasi tetap menunggu migration dan regresi lokal sebelum menyentuh D1 produksi.
