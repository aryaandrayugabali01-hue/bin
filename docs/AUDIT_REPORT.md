# Biner — Source and Infrastructure Audit

Tanggal pemeriksaan: 9 Desember 2026

## Temuan terverifikasi

- Repository `aryaandrayugabali01-hue/bin` berisi codebase Biner-branded yang disesuaikan dari Nexus. Beberapa file sumber dan konfigurasi berbeda, sehingga full-tree overwrite dari Nexus tidak aman.
- Cloudflare D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, tersedia.
- Tabel inti aplikasi tersedia dan tabel `d1_migrations` mencatat 20 migrasi diterapkan sampai `0020_trade_balance_snapshot.sql`.
- Cloudflare Worker `biner` tersedia dan memiliki binding `DB` ke `biner-db`.
- Workers.dev aktif pada `https://biner.premiumdigital-id.workers.dev`; preview URLs dimatikan.
- Worker content yang diunduh dari Cloudflare menunjukkan rute `/api/dipay/callback` dan kode `DIPAY_CALLBACK_NOT_CONFIGURED` sudah berada pada deployment Worker.
- Callback Dipay menerima POST saja; selama kontrak provider dan verifikasi signature belum tersedia, ia mengembalikan 503 dan tidak mengubah saldo.
- Domain kustom Biner belum dikonfigurasi.
- GitHub Actions menjalankan validasi dan tes; workflow tersebut bukan deployment pipeline.
- Deposit masih memakai pengajuan bukti transfer dan persetujuan Admin. Invoice QRIS Dipay otomatis belum aktif.
- Pemilik telah memberikan API key produksi dan API key sandbox. Upaya pemasangan Worker Secret melalui koneksi Cloudflare pada sesi ini ditolak sebelum perubahan; daftar secret Worker terakhir yang diperiksa kosong. Keduanya belum terverifikasi terpasang.

## Status kesiapan

- Source repository: tersedia.
- D1 database dan schema: tersedia; 20/20 migrasi tercatat diterapkan.
- Worker runtime: tersedia di Workers.dev dengan binding D1.
- Domain kustom: belum ditetapkan.
- Callback route: tersedia tetapi fail-closed.
- Dipay invoice API: belum terintegrasi karena base URL dan skema request belum diketahui.
- Secret produksi dan sandbox: belum terverifikasi terpasang.
- Transaksi QRIS end-to-end: belum diuji.

## Batas pemeriksaan

Pemeriksaan D1 dilakukan melalui query baca-saja atas tabel dan riwayat migrasi. Pemeriksaan Worker dilakukan melalui Cloudflare control plane dan unduhan content script yang aktif. Belum ada klaim bahwa pembayaran nyata atau webhook produksi berhasil; hal itu memerlukan kontrak API Dipay dan pengujian transaksi end-to-end.
