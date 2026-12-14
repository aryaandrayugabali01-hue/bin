# BINER v1.1 — Addendum Keputusan Koin dan Provisioning Admin

**Tanggal pencatatan:** 14 Desember 2026  
**Status:** DRAFT HISTORIS — TIDAK AKTIF sebagai instruksi produk atau otorisasi implementasi.  
**Cakupan:** Provisioning Koin oleh Admin, konversi referensi harga aset, parameter ronde, dan settlement.  
**Otoritas:** Addendum ini hanya memperjelas keputusan pada cakupan yang tertulis. README paket final tetap menjadi acuan produk tertinggi untuk hal lain.

> **Catatan peninjauan 14 Desember 2026:** Addendum ini berada di luar ZIP otoritatif dan dinyatakan tidak aktif. Jangan gunakan isinya sebagai dasar implementasi, migration, atau aktivasi fitur. Secara khusus, rumus **1 Koin = Rp100** tidak diadopsi. Gunakan ZIP v1.1 dan keputusan BOS terdahulu yang telah dikonfirmasi secara terpisah.

## 1. Provisioning Koin

1. Saldo awal setiap akun Member adalah **0.00 Koin**. Tidak ada saldo fixture, saldo demo otomatis, atau alokasi awal otomatis.
2. Sumber Koin pada tahap ini adalah **input provisioning manual oleh Admin** pada panel Admin, untuk satu akun Member yang dipilih.
3. Provisioning Admin merupakan pemberian alokasi internal, bukan fitur pembelian atau Top Up Member. Tidak ada pembayaran, invoice, QRIS, provider pembayaran, deposit, transfer antar-pemain, penarikan, penjualan, atau penukaran.
4. Setiap provisioning harus menggunakan sesi/role Admin yang sah; target harus berasal dari akun Member yang ada; nominal harus positif; alasan wajib diisi; request harus idempotent; perubahan saldo dan event ledger harus atomik.
5. Ledger menjadi sumber kebenaran. Saldo ringkasan dibentuk dari event ledger atau direkonsiliasi terhadapnya. Panel tidak boleh mengubah kolom saldo secara langsung tanpa event.
6. Catatan audit minimal: Admin pelaksana, Member target, jumlah Koin, alasan, waktu server, ID referensi/request, dan hasil saldo setelah provisioning. Event ledger harus menyimpan identitas actor, target, jumlah, saldo sebelum/sesudah, referensi, dan idempotency key.
7. Batas maksimum nominal provisioning per satu request **belum diketahui**. Jangan menyamakan batas ini dengan batas modal ronde.

Istilah API dan event yang disarankan adalah `ADMIN_KOIN_PROVISION` atau padanan eksplisit yang bermakna provisioning. Jangan menamai operasi ini sebagai payment atau mengaktifkan endpoint Top Up.

## 2. Konversi referensi harga aset

1. Konstanta backend untuk konversi referensi harga aset adalah **1 Koin = Rp100**.
2. Formula harga referensi aset: `Koin_referensi = ceil(harga_aset_IDR / 100)`, dibulatkan ke bilangan bulat Koin.
3. Contoh: harga referensi XAU sebesar Rp67.587.669 menghasilkan **675.877 Koin referensi**.
4. Konstanta dan transformasi ini hanya dipakai di backend untuk normalisasi data harga referensi aset yang diperlukan sistem. Tidak dibuat kontrol konfigurasi untuk Member/Admin dan tidak ditampilkan sebagai kurs, nilai tukar tunai, harga jual/beli Koin, atau nilai penebusan.
5. Transformasi ini bukan fasilitas pertukaran Koin dengan Rupiah. Koin tetap poin permainan internal closed-loop non-cash sesuai README paket.
6. Market Reference tetap data visual/referensi. Harga pasar maupun hasil transformasi harga tidak boleh menentukan outcome ronde.

Konversi harga aset ke bilangan bulat Koin merupakan domain terpisah dari saldo, modal, hadiah, dan mutasi Koin Member yang wajib memakai presisi **0.00**.

## 3. Parameter ronde yang disahkan

- Durasi yang tersedia: **15, 30, 45, 60, dan 300 detik**.
- Modal minimum: **100.00 Koin** per ronde.
- Modal maksimum: **50,000.00 Koin** per ronde.
- Tidak ada hasil seri, draw, batal, atau expired. Hasil final hanya `MENANG` atau `KALAH`.
- Gangguan teknis (timeout, disconnect, restart, atau kegagalan settlement) bukan outcome dan harus dipulihkan dari status server sebelum mutasi saldo dilakukan.

## 4. Presisi dan settlement

1. Semua saldo, modal, nilai kemenangan, hadiah, dan mutasi Koin memakai dua desimal (`0.00`) dengan integer hundredths atau decimal arithmetic yang eksak.
2. Pecahan positif dibulatkan ke atas ke kelipatan 0.01 Koin: `0.001 → 0.01`, `1.231 → 1.24`, `1.230 → 1.23`, `9.999 → 10.00`. Untuk debit, bulatkan nilai absolut lebih dahulu lalu terapkan tanda minus.
3. Jika MENANG, faktor kemenangan dipilih server dari `0.89, 0.90, 0.91, 0.92, 0.93, 0.94, 0.95`; nilai kemenangan = modal × faktor; total hadiah = modal + nilai kemenangan.
4. Jika KALAH, seluruh modal ronde dikonsumsi dan tidak ada pengembalian modal atau hadiah.
5. Faktor payout tidak sama dengan Target Winrate. Target Winrate menentukan distribusi MENANG/KALAH; faktor payout hanya digunakan setelah outcome MENANG.
6. Reservation, ledger, dan settlement wajib atomik serta idempotent. Satu ronde hanya boleh diselesaikan satu kali. Saldo tersedia dan saldo terkunci harus selalu dapat direkonsiliasi dengan ledger.

## 5. Admin Winrate

- Satu policy Global berlaku sebagai default semua Member.
- Policy Per User yang aktif mengoverride Global hanya untuk Member target.
- Pause Global menghentikan pembuatan ronde baru seluruh Member.
- Mode outcome yang disahkan: `PROBABILITY` dan `BATCH_QUOTA`.
- Resolver, penentuan outcome, payout factor, dan snapshot dijalankan server-side. Client tidak mengirim hasil final atau nilai winrate efektif yang dipercaya server.
- Snapshot ronde bersifat immutable dan mencatat scope, target efektif, versi Global/Per User, mode, batch ID bila relevan, effective time, serta alokasi outcome.
- Perubahan policy memerlukan Admin sah, alasan, effective time, policy version, dan audit trail append-only.

**Belum diketahui:** aturan pembulatan kuota ketika target × batch size menghasilkan pecahan, serta batas maksimum provisioning Admin per request. Keduanya harus tercatat eksplisit sebelum fitur terkait dinyatakan GO; jangan menyamarkan nilai yang belum diputuskan sebagai konfigurasi final.

## 6. Batas data dan migrasi

1. Gunakan Worker, D1, binding, repository, dan domain BINER yang sudah ada.
2. Tabel `wallets` dan `ledger` lama adalah struktur legacy dan bukan sumber kebenaran Koin v1.1 tanpa migrasi/pemetaan yang dibuktikan. Riwayat lama dipertahankan.
3. Implementasi Koin harus mempunyai sumber data/ledger terpisah dari wallet legacy, terikat pada `users.id` dan sesi terverifikasi.
4. Migration harus diuji pada D1 lokal dengan data kosong dan data uji; jalankan invariant, rollback/recovery, dan regresi autentikasi sebelum migration produksi.
5. Tidak ada migration remote, perubahan saldo, atau mutasi data produksi sebagai bagian dari pekerjaan dokumentasi/fondasi aritmetika ini.

## 7. Acceptance minimum untuk provisioning dan aritmetika

- Member baru mempunyai saldo tepat 0.00 Koin.
- Provisioning hanya dapat dipanggil Admin sah dan target Member divalidasi server-side.
- Request berulang dengan idempotency key yang sama tidak membuat kredit kedua.
- Kegagalan antara ledger dan saldo tidak meninggalkan keadaan parsial.
- Saldo sebelum + jumlah provisioning = saldo sesudah.
- Pecahan Koin, payout menang, payout kalah, dan konversi harga referensi cocok dengan contoh di atas.
- Tidak ada endpoint atau efek pembayaran/top-up untuk Member.
