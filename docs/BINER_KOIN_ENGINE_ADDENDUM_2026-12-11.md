# BINER v1.1 — Addendum Konversi Referensi Aset dan Kredit Manual Admin

**Tanggal keputusan:** 11 Desember 2026 WIB  
**Status:** Addendum keputusan BOS; berlaku hanya untuk ruang lingkup yang disebutkan di bawah.  
**Dokumen induk:** paket acuan final BINER Member v1.1, revision 7.

## 1. Tujuan dan batas perubahan

Addendum ini mencatat keputusan lanjutan BOS mengenai (a) konversi harga referensi aset ke satuan Koin dan (b) pemberian kredit Koin secara manual oleh Admin.

Addendum ini **tidak** mengubah prinsip BINER v1.1 bahwa Koin adalah poin permainan internal, closed-loop, dan non-tunai. Addendum ini tidak mengaktifkan pembelian Koin, Top Up oleh Member, checkout, invoice, payment provider, transfer antar-Member, penarikan, pencairan, penjualan Koin, atau penukaran Koin menjadi uang/manfaat ekonomi.

Jika terjadi perbedaan, keputusan baru hanya menggantikan ketentuan sebelumnya pada dua cakupan yang dijelaskan di sini. Ketentuan produk v1.1 lain tetap berlaku.

## 2. Konversi harga referensi aset ke satuan Koin

1. Konstanta backend ditetapkan tetap: **Rp100 untuk setiap 1 Koin**.
2. Konstanta tersebut hanya dipakai di backend untuk mengubah harga referensi aset dalam Rupiah menjadi harga referensi bilangan bulat dalam satuan Koin.
3. Rumus konversi:
   `harga_referensi_koin = ceil(harga_referensi_idr / 100)`
4. Contoh: harga referensi XAU sebesar Rp67.587.669 per troy ounce menghasilkan `ceil(67.587.669 / 100) = 675.877 Koin` per troy ounce.
5. Nilai konstanta dan proses konversi tidak disediakan sebagai pengaturan yang dapat diedit di frontend maupun Admin UI.
6. Hasil konversi ini merupakan satuan harga referensi aset, bukan nilai tunai Koin, bukan harga jual/beli Koin, dan bukan dasar untuk membeli, menjual, menarik, mentransfer, atau menukar saldo permainan.
7. UI Member tetap mengikuti batas v1.1: tidak menampilkan ekuivalen Rp/IDR, kurs Koin terhadap uang, harga tunai Koin, atau estimasi nilai uang.
8. Konversi harga referensi aset ke bilangan bulat Koin terpisah dari presisi saldo dan perhitungan permainan. Modal, saldo, kredit, debit, kemenangan, dan settlement permainan tetap menggunakan dua desimal Koin (`0.00`) dengan pembulatan positif ke atas ke `0.01` sesuai aturan v1.1.

## 3. Kredit Koin manual oleh Admin

Admin berwenang memberikan kredit Koin secara manual kepada satu Member melalui panel Admin. Hak ini bukan fitur Top Up Member dan tidak menggunakan pembayaran.

### 3.1 Data dan otorisasi

Setiap permintaan kredit wajib memuat:
- identitas Member target;
- jumlah kredit Koin positif dengan dua desimal;
- alasan operasional yang wajib diisi;
- kunci idempotensi unik untuk operasi tersebut.

Identitas aktor Admin harus berasal dari sesi Admin terautentikasi di server. Server wajib mengambil identitas target dan memastikan target merupakan akun dengan `role='user'`; `user_id` dari client tidak boleh menjadi bukti otorisasi. Perlakuan terhadap status akun selain `ACTIVE` harus ditegaskan dalam spesifikasi implementasi sebelum aktivasi.

### 3.2 Invariant transaksi

Kredit manual wajib:
1. menggunakan satu sumber saldo Koin dan satu ledger otoritatif;
2. dieksekusi secara atomik pada D1 yang sudah ada;
3. menolak jumlah nol/negatif, target tidak valid, alasan kosong, serta saldo melampaui batas aman; nominal positif dinormalisasi dengan ROUND_UP ke 0.01 sebelum ledger ditulis sesuai aturan presisi Koin v1.1;
4. menggunakan idempotensi: pengulangan dengan key dan payload sama mengembalikan hasil operasi semula; penggunaan key sama dengan payload berbeda ditolak;
5. mencatat event ledger append-only beserta actor, target Member, jumlah, alasan, waktu, reference, dan saldo sebelum/sesudah;
6. mencatat audit Admin append-only yang terhubung dengan reference ledger;
7. memastikan saldo, ledger, audit, dan status idempotensi berhasil atau gagal sebagai satu kesatuan; tidak boleh ada kredit tanpa jurnal lengkap atau jurnal tanpa perubahan saldo;
8. tidak mengizinkan Member melakukan kredit sendiri dan tidak mengaitkannya dengan invoice, QRIS, transfer bank, atau payment callback.

Nama tabel/kolom/event final dan apakah tabel `wallets`/`ledger` lama dapat dipakai kembali **belum ditetapkan** oleh addendum ini. Keputusan skema harus dibuat setelah pemetaan D1 selesai, dengan mempertahankan satu sumber saldo Koin dan satu ledger Koin yang otoritatif serta mengisolasi semua endpoint wallet/trading lama.

### 3.3 Batas operasional

Kredit manual hanya menambah Koin Member. Addendum ini tidak memberikan hak untuk mengurangi saldo melalui fitur kredit, memindahkan Koin antar-Member, atau melakukan penarikan. Jika koreksi negatif atau pembatalan kredit dibutuhkan, mekanisme kompensasi terpisah harus ditetapkan sebagai keputusan baru dan tetap menggunakan jurnal audit yang immutable.

## 4. Keputusan yang tetap mengikuti paket v1.1

- Koin permainan bersifat closed-loop dan non-tunai.
- Member tidak dapat membeli, menjual, menarik, mentransfer, atau menukar Koin menjadi uang/manfaat ekonomi.
- Top Up Member tetap placeholder nonaktif dan tidak memiliki API/mutasi saldo.
- Outcome ronde hanya ditentukan server-side menurut Admin Winrate Global/Per User dan snapshot policy.
- Market Reference bersifat visual/referensi dan tidak menentukan outcome.
- Semua game balance dan settlement menggunakan dua desimal Koin. Harga referensi aset hasil konversi bilangan bulat tidak mengubah aturan presisi game.

## 5. Hal yang belum ditetapkan

Fakta/keputusan berikut belum tersedia dalam addendum atau bukti implementasi dan tidak boleh diisi dengan angka fixture:
- jumlah alokasi awal Member yang benar-benar berlaku;
- kapan dan melalui proses apa akun baru menerima alokasi awal;
- apakah kredit Admin untuk target berstatus selain `ACTIVE` akan diterima atau ditolak;
- batas minimum/maksimum kredit manual dan batas saldo Koin;
- mekanisme rekonsiliasi bila terjadi kegagalan di antara operasi D1;
- skema tabel/kolom Koin final setelah desain terhadap D1 aktual.

## 6. Acceptance untuk addendum

Addendum baru dianggap terimplementasi setelah bukti berikut tersedia:
- unit test konversi harga dengan pembulatan `ceil`, termasuk nilai tepat di batas dan di antara batas;
- bukti konstanta hanya berada di backend dan tidak tersedia sebagai konfigurasi editable;
- uji kredit positif dua desimal, role target, Admin authorization, alasan wajib, idempotensi, replay, key reuse conflict, dan batas saldo;
- uji atomik bahwa kegagalan satu langkah tidak menghasilkan saldo/ledger/audit parsial;
- uji append-only ledger/audit dan reference consistency;
- regression bahwa alur Top Up/QRIS/deposit/trading legacy tidak menjadi jalur kredit Koin;
- uji ownership Member A/B dan verifikasi halaman publik tidak berubah.

**Status implementasi saat addendum dibuat: BELUM DIIMPLEMENTASIKAN.** Addendum ini adalah catatan keputusan, bukan bukti backend atau deployment.
