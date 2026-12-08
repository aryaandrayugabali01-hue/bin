# Biner — Source and Infrastructure Audit

Tanggal pemeriksaan: 9 Desember 2026

## Temuan terverifikasi

- Repositori tujuan `aryaandrayugabali01-hue/bin` sudah memuat codebase Biner-branded yang berasal dari Nexus, termasuk aset, UI, konfigurasi, serta migrasi khusus Biner.
- Repositori Nexus dan Biner sudah berbeda pada sejumlah file. Penyalinan mentah seluruh tree Nexus akan menimpa penyesuaian Biner; sinkronisasi kode harus dilakukan per perubahan.
- Cloudflare D1 `biner-db` dengan UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` tersedia pada akun yang terhubung.
- Pemeriksaan tabel D1 mengonfirmasi skema aplikasi tersedia, termasuk `users`, `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `positions`, dan `d1_migrations`.
- Tabel `d1_migrations` mencatat 20 migrasi sudah diterapkan, dari `0001_initial.sql` sampai `0020_trade_balance_snapshot.sql`.
- Worker bernama `biner` belum tersedia pada daftar Worker akun Cloudflare yang terhubung.
- Tidak ada zone/domain publik Biner pada daftar zone akun Cloudflare yang terhubung.
- Workflow GitHub Actions Biner hanya menjalankan validasi; tidak mengirim deployment Worker.
- Deposit masih menggunakan pengajuan bukti transfer dan persetujuan Admin. Integrasi Dipay belum aktif.

## Status kesiapan

- Source repository: tersedia.
- D1 database dan schema: tersedia; 20/20 migrasi tercatat diterapkan.
- Worker runtime Biner: belum tersedia.
- Hostname publik Biner: belum ditetapkan.
- Deposit gateway Dipay: belum terintegrasi.
- Callback produksi: belum dapat difinalisasi karena produk Dipay dan hostname Biner belum terkonfirmasi.

## Batas pemeriksaan

Pemeriksaan D1 dilakukan melalui query baca-saja terhadap metadata tabel dan catatan migrasi. Pemeriksaan ini membuktikan keberadaan skema, bukan kesiapan endpoint aplikasi. Worker, callback, dan transaksi end-to-end belum dapat diuji pada produksi karena Worker Biner dan hostname publik belum tersedia. Hasil test otomatis terbaru perlu dikonfirmasi melalui workflow CI setelah ada commit aplikasi yang relevan.
