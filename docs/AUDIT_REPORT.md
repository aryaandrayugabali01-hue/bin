# BINER — Audit Source, Infrastruktur, dan Pasca-Login

Tanggal pemeriksaan: 9 Desember 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Branch: `main`  
Commit baseline yang diaudit: `ce53fd337484211b758b06add94097d6bb07eefd`

## 1. Infrastruktur terverifikasi

- Repository aktif dan dapat dibaca/ditulis melalui koneksi GitHub.
- Worker produksi bernama `biner` menggunakan konfigurasi Wrangler yang ada.
- Deployment aktif pada baseline audit: `157becc5-5c74-47cf-8396-5ddef5e2d447`, versi 25, traffic 100%.
- Binding Worker `DB` menunjuk ke D1 `biner-db` dengan database ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Observability, invocation logs, traces, dan persistence aktif.
- D1 mencatat 22 migrasi, terakhir `0022_dipay_qris_invoices.sql`.
- GitHub Actions run #187 pada commit baseline berhasil pada job validasi dan deploy produksi.

## 2. Pemetaan halaman setelah login

| Area | Source / endpoint utama |
|---|---|
| Dashboard | `homeView()`, `GET /api/wallet`, `GET /api/market` |
| Deposit | `depositView()`, `POST /api/deposits`, `POST /api/dipay/invoices` |
| Exchange | `exchangeView()`, `POST /api/exchange` |
| Withdraw | `withdrawView()`, `POST /api/withdrawals` |
| Riwayat | `transactionsView()`, `transactionHistoryRows()`, `GET /api/transactions` |
| Trading | `tradeView()`, `GET /api/trading/positions`, `POST /api/trading/open` |
| Profile / keamanan | `profileView()`, `PATCH /api/profile`, `POST /api/profile/password` |
| Notifikasi | `notificationBell()`, `messagesView()`, `GET /api/notifications` |
| Navigasi | `globalMenu()`, header global, bottom navigation |

## 3. Temuan dan perbaikan source dalam revisi audit

1. User Profile sebelumnya belum menampilkan form edit nama tampilan dan ganti kata sandi, meskipun endpoint dan submit handler sudah tersedia. Kedua form ditampilkan kembali di Profile User dan terhubung ke API yang sudah ada.
2. Volume pada daftar pasar populer memakai angka statis. Tampilan sekarang membaca `volume24h` dari response market; bila provider tidak menyediakan volume, UI menyatakan volume belum tersedia.
3. Status transaksi yang tidak dikenal sebelumnya jatuh ke label "Selesai". Status tak dikenal sekarang ditandai "Status tidak dikenal" dengan gaya menunggu, bukan status sukses.
4. Dashboard, Exchange, Deposit, Withdraw, History, Trading, Profile, notifikasi, dan menu menggunakan struktur halaman serta endpoint yang telah ada. Revisi ini tidak mengubah aturan bisnis atau skema transaksi.

## 4. Konsistensi saldo, ledger, dan histori

- `GET /api/wallet` membaca saldo `wallets.available_units` dan `wallets.locked_units`, serta menghitung estimasi nilai IDR dari kurs/provider harga yang tersedia.
- `GET /api/transactions` menyusun riwayat dari `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `positions`, dan `ledger`, lalu menghindari penggandaan referensi transaksi.
- Exchange mendebit wallet sumber, mengkredit wallet tujuan, serta menulis dua entri ledger dalam batch idempotent.
- Withdrawal memindahkan nominal dari saldo tersedia ke saldo terkunci dan menulis entri ledger.
- Trading menghitung ulang harga dan margin di server, menolak quote kedaluwarsa, lalu menahan margin di wallet untuk settlement Admin.

### Snapshot D1 produksi saat audit (read-only)

- 2 akun pengguna dengan role `user`.
- 12 baris wallet, dua untuk setiap aset `BTC`, `ETH`, `HT`, `IDR`, `TEST`, dan `USDT`.
- Semua total saldo wallet yang diperiksa bernilai nol.
- 0 baris ledger, deposit, withdrawal, exchange, dan posisi trading.
- 0 sesi aktif.
- 0 baris wallet yang berbeda dari agregat ledger.

Artinya struktur konsistensi saldo/ledger tidak menunjukkan mismatch pada snapshot ini, tetapi alur transaksi nyata belum dapat diuji dari data historis produksi karena belum terdapat transaksi tercatat. Tidak ada transaksi dummy yang dibuat.

## 5. Batas operasional yang belum terselesaikan

- Worker settings saat audit menampilkan secret Google OAuth, tetapi tidak menampilkan `DIPAY_API_KEY` dan `DIPAY_SANDBOX_API_KEY`. Integrasi QRIS ada di source, namun penerimaan pembayaran otomatis belum dapat dinyatakan siap di produksi sampai secret Dipay diatur dan uji sandbox berhasil.
- Trading adalah simulasi internal dan settlement diproses Admin; tidak ada broker/exchange eksternal yang terhubung.
- Payout bank masih manual setelah permintaan withdrawal disetujui.
- Uji visual langsung pada perangkat Android fisik dan uji transaksi end-to-end dengan akun pengguna belum dilakukan pada audit ini.

## 6. Cakupan pengujian

- Sintaks dan regresi dijalankan melalui pipeline dengan `npm run check` dan `node --test tests/*.test.mjs`.
- Cakupan tes mencakup user pages, dashboard, navigasi, wallet, deposit, exchange, withdrawal, notifications, dan trading.
- Pipeline menjalankan `npm run source:pack` sebelum validasi dan deployment.
- Tes source dan pipeline tidak menggantikan uji browser interaktif pada sesi login dan transaksi riil.

