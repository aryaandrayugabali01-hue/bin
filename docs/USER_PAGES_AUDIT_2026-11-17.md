# Biner — User Pages Baseline

> **Historical snapshot — 17 November 2026.** This baseline predates the current BINER Member v1.1 architecture and the mandatory Member Koin Top Up QRIS Dipay decision. Keep it for traceability only. Current authority: [BOS_PRODUCT_AUTHORITY_2027-01-01.md](BOS_PRODUCT_AUTHORITY_2027-01-01.md). Current implementation/production evidence: [BINER_EXECUTION_STATE.md](BINER_EXECUTION_STATE.md).


Tanggal migrasi: 8 Desember 2026

Halaman User, Admin, dan Owner diwarisi dari source aplikasi dan telah diberi identitas Biner pada source. Pengujian interaksi browser, login dengan akun Biner, dan validasi tampilan setelah deployment belum dilakukan karena Worker dan D1 Biner belum diprovisikan.

Test regresi yang diwarisi tersedia di folder `tests/`. Jalankan `npm run check` dan `npm test` melalui GitHub Actions untuk memeriksa baseline source.

## Deposit

Implementasi saat ini masih menggunakan pengajuan deposit internal dengan unggah bukti dan persetujuan Admin. Integrasi gateway Dipay belum tersedia pada source. Status pembayaran eksternal tidak boleh dianggap lunas berdasarkan unggah bukti saja; ledger hanya boleh dikreditkan setelah callback terverifikasi atau persetujuan manual sesuai mode yang diaktifkan.

## Status

- Source UI diwarisi dari repositori Nexus dan telah diganti identitas string produknya.
- Worker dan D1 khusus Biner: belum diprovisikan.
- Domain produksi Biner: belum ditetapkan.
- Uji Android fisik dan end-to-end: belum diketahui.
- Dipay: belum terintegrasi.
