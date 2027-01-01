# Keputusan BOS — Top Up Koin wajib melalui QRIS Dipay

**Tanggal keputusan:** 24 Desember 2026 (WIB)  
**Produk:** BINER Member v1.1  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Status:** Keputusan produk aktif dan mengikat untuk implementasi source code.

## 1. Keputusan final

Saldo Koin Member **wajib dapat diisi ulang melalui pembayaran QRIS** dengan integrasi Dipay. Fitur Top Up bukan fitur disabled, placeholder, atau fitur yang dilarang.

Keputusan ini merupakan instruksi BOS yang lebih baru dan secara eksplisit mengesampingkan ketentuan terdahulu dalam paket acuan maupun laporan sebelumnya yang menyatakan Top Up Koin tidak diizinkan, ditunda, atau dinonaktifkan. Laporan teknis berikutnya wajib menggunakan keputusan ini.

## 2. Kontrak pembayaran

1. Member membuat invoice Top Up melalui endpoint `POST /api/koin/topups`.
2. Pembayaran dilakukan melalui QRIS yang diterbitkan Dipay.
3. Saldo Koin hanya boleh dikreditkan setelah status pembayaran diverifikasi oleh backend melalui callback bertanda tangan atau pemeriksaan status provider yang tervalidasi.
4. Identitas invoice, referensi, nominal, total pembayaran, dan mode sandbox/live harus cocok dengan record Top Up BINER.
5. Satu invoice yang sama hanya boleh mengkredit saldo satu kali. Gunakan transisi status bersyarat, idempotensi, dan kunci ledger unik.
6. Kredit saldo dan pencatatan `TOPUP_CREDIT` pada `koin_ledger` harus konsisten serta dapat direkonsiliasi.
7. Pembayaran sandbox tidak boleh mengkredit saldo Koin produksi. Kredensial sandbox dan live wajib dipisahkan.
8. Nilai saldo, debit, kredit, serta ledger tetap menggunakan integer minor unit/centi-Koin.

## 3. Batas penggunaan Koin

Kewajiban Top Up melalui QRIS tidak mengaktifkan transfer antar-Member, penarikan, pencairan, penjualan kembali, atau penukaran saldo menjadi uang/manfaat ekonomi. Saldo Koin tetap digunakan di dalam sistem BINER sesuai aturan produk.

## 4. Kontrak source code

Implementasi yang dipertahankan pada repository:

- `src/koin-topup.js`: pembuatan invoice QRIS, pemeriksaan status, verifikasi callback, settlement kredit, serta idempotensi.
- `src/index.js`: routing `/api/koin/topups` dan `/api/dipay/callback`.
- `migrations/0041_koin_topup_qris.sql`: tabel invoice dan kontrak ledger `TOPUP_CREDIT`.

Source code tidak boleh menghapus, menonaktifkan, atau mengganti alur Top Up tersebut dengan provisioning manual sebagai satu-satunya cara penambahan saldo. Provisioning Admin tetap merupakan operasi terpisah yang diaudit.

## 5. Batas rilis

Perubahan source dikerjakan pada branch QA dan diuji terlebih dahulu. Keputusan ini tidak dengan sendirinya mengizinkan migrasi D1 produksi atau deployment Worker produksi tanpa tahapan backup, restore, rollback, regression, dan acceptance yang diwajibkan.
