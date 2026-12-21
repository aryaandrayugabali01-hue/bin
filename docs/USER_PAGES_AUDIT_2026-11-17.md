> **HISTORICAL BASELINE — 17 November / migrated 8 December 2026.** This records the inherited user-page baseline before the current Koin v1.1 and Revision 6 architecture. Its deposit/trading descriptions are not current operational instructions. See [Revision 6 audit](REV6_REFERENCE_AUDIT_2026-12-21.md) for current source gaps and active acceptance status.

# Biner — User Pages Baseline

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
