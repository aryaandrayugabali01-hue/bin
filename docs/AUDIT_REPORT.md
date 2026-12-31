> **HISTORICAL SNAPSHOT — 9 December 2026.** This report describes an earlier wallet/trading baseline. It is not the current BINER v1.1 Koin product authority. The current product and source reconciliation is Revision 6 (20 December 2026); see [the current baseline manifest](BASELINE_MANIFEST.md), [Revision 6 audit](REV6_REFERENCE_AUDIT_2026-12-21.md), and [execution checkpoint](BINER_EXECUTION_STATE.md). Legacy money-movement/trading routes are retired in current main; do not execute the old deposit/withdraw/exchange steps from this historical report.

# BINER — Audit Source, Infrastruktur, Transaksi, dan Trading

Tanggal pemeriksaan: 9 Desember 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Branch: `main`  
Commit baseline produksi yang diperiksa: `ce53fd337484211b758b06add94097d6bb07eefd`

## 1. Infrastruktur

- Repository: `aryaandrayugabali01-hue/bin`, branch `main`.
- Worker: `biner`.
- Deployment baseline: `157becc5-5c74-47cf-8396-5ddef5e2d447`, traffic 100%.
- Binding D1 Worker `DB`: `biner-db`, database ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 mencatat 22 migrasi hingga `0022_dipay_qris_invoices.sql`.
- Observability, invocation logs, traces, dan persistence aktif.

## 2. Pemetaan halaman setelah login

| Halaman | Implementasi |
|---|---|
| Dashboard / Home | `homeView()`, `GET /api/wallet`, `GET /api/market` |
| Deposit | `depositView()`, `POST /api/deposits`, `POST /api/dipay/invoices` |
| Exchange | `exchangeView()`, `POST /api/exchange` |
| Withdraw | `withdrawView()`, `POST /api/withdrawals` |
| Riwayat | `transactionsView()`, `transactionHistoryRows()`, `GET /api/transactions` |
| Trading | `tradeView()`, `GET /api/trading/positions`, `POST /api/trading/open` |
| Profit/loss | Ditampilkan di posisi dan histori setelah settlement; tidak ada halaman Profit tersendiri |
| Profile | `profileView()`, `GET /api/auth/me` |
| Pengaturan akun | `accountSettingsView()`, `PATCH /api/profile`, `POST /api/profile/password` |
| Notifikasi | `notificationBell()`, `messagesView()`, `GET /api/notifications` |
| Navigasi | `globalMenu()`, header global, bottom navigation |

## 3. Temuan profit dan penggunaan saldo

### Fakta source aktual

- Saldo transaksi dan wallet dicatat sebagai unit integer di tabel `wallets`, dengan `available_units` dan `locked_units`.
- Trading saat ini menggunakan wallet `USDT`, bukan IDR.
- Harga market yang dipakai untuk hitung margin berasal dari provider market publik. Simbol trade meliputi PAXG, BTC, ETH, BNB, SOL, XRP, dan GOLD sebagai proxy PAXG.
- Margin server dihitung dengan rumus `quantity × market price ÷ leverage`, dibulatkan ke empat desimal.
- Saat posisi dibuka, saldo USDT tersedia berkurang dan saldo USDT terkunci bertambah.
- Hasil profit/loss tidak dihitung otomatis dari perubahan harga. Endpoint settlement menerima angka `profitLoss` dari Admin.
- Endpoint settlement saat ini menyetel `exit_price = NULL`.
- Saldo yang dikembalikan dihitung sebagai `margin + profitLoss`; dana margin terkunci dikurangi dan hasil dikreditkan kembali ke wallet USDT.
- Kerugian yang lebih besar daripada margin dapat menggunakan saldo tersedia pengguna. Server menolak settlement jika saldo akhir menjadi negatif.
- Posisi trading belum dikirim ke broker/exchange eksternal. Response order menandai mode `SANDBOX`; namun margin tetap didebit dari wallet USDT pengguna, bukan dari saldo demo terpisah. Settlement P/L dilakukan Admin.

### Implikasi

Halaman Profit saat ini bukan mesin kalkulasi laba/rugi otomatis. Catatan P/L merupakan hasil input saat settlement Admin. Halaman Trading lebih tepat disebut simulasi posisi internal Admin-settled, bukan broker terminal live yang mengeksekusi pesanan pasar. Karena margin memakai saldo USDT pengguna, mode `SANDBOX` tidak berarti dana virtual atau bebas risiko.

### Rekomendasi batas implementasi

- Pisahkan simulasi dari wallet IDR yang dapat ditarik.
- Setiap nilai IDR harus berasal dari kurs server yang tervalidasi dan menyimpan sumber/waktu kurs.
- Profit/loss otomatis hanya layak ditampilkan jika ada harga keluar yang otoritatif, aturan kontrak yang sah, dan perhitungan server-side yang dapat diaudit.
- Perubahan satuan dari USDT ke IDR memerlukan desain ulang kontrak, presisi unit, snapshot kurs, wallet debit/credit, settlement, histori, dan migrasi data. Mengubah label UI saja tidak aman.

## 4. Binary option dan batas produk

OJK/Satgas Waspada Investasi pada 17 Februari 2022 meminta masyarakat waspada terhadap penawaran binary option dan menyebut skema yang dibahas sebagai ilegal karena berbasis tebakan naik/turun dalam periode tertentu. Bappebti juga menyatakan tidak pernah menerbitkan izin untuk sistem binary option tersebut. Lihat siaran pers OJK dan bahan resmi Bappebti.

BINER tidak boleh mengubah simulasi posisi yang ada menjadi kontrak taruhan expiry/payout berbasis prediksi arah harga. Arah desain yang dapat diaudit adalah terminal trading profesional atau paper-trading yang terpisah dari saldo uang nyata, dengan model kontrak dan izin yang sesuai sebelum transaksi uang nyata diaktifkan.

## 5. Konsistensi wallet, ledger, dan histori

- `GET /api/wallet` menggunakan `wallets` sebagai sumber saldo.
- `GET /api/transactions` menggabungkan deposit, withdrawal, exchange, positions, dan ledger sambil menghindari penggandaan referensi transaksi.
- Exchange mendebit wallet sumber, mengkredit wallet tujuan, dan menulis ledger debit/kredit dalam batch idempotent.
- Withdrawal memindahkan saldo dari available ke locked dan menulis ledger hold.
- Trading memindahkan margin USDT dari available ke locked; settlement menutup posisi, melepaskan locked margin, mencatat P/L pada ledger, dan membuat notifikasi.

## 6. Snapshot D1 produksi (read-only)

- 2 akun pengguna dengan role `user`.
- 12 baris wallet: dua per aset BTC, ETH, HT, IDR, TEST, dan USDT.
- Total saldo semua wallet yang diperiksa bernilai nol.
- 0 ledger, deposit, withdrawal, exchange, dan posisi trading.
- 0 sesi aktif.
- 0 mismatch antara saldo wallet dan agregat ledger.

Karena belum ada histori transaksi pada snapshot ini, rekonsiliasi alur transaksi nyata belum bisa dibuktikan dari catatan produksi.

## 7. Integrasi dan operasional belum terverifikasi

- Worker settings menampilkan secret Google OAuth, tetapi belum menampilkan `DIPAY_API_KEY` dan `DIPAY_SANDBOX_API_KEY`. Uji pembayaran Dipay end-to-end belum bisa dinyatakan selesai.
- Payout bank masih manual.
- Trading tidak terhubung ke broker/exchange eksternal.
- Pengujian browser pada Android fisik dan pengujian transaksi nyata belum dilakukan.

## 8. Perbaikan UI pada revisi audit

- Volume pasar populer menggunakan `volume24h` dari API, bukan label volume hardcoded.
- Status transaksi tidak dikenal tidak lagi ditampilkan sebagai selesai.
- Pengaturan nama profil dan password tersedia pada halaman Pengaturan Akun tersendiri.
- Halaman Trading menyatakan dengan jelas bahwa implementasi sekarang merupakan simulasi internal dengan settlement Admin.

## 9. Cakupan QA

- GitHub Actions menjalankan `npm run check` dan `npm test`.
- Regresi mencakup navigasi, user pages, deposit, exchange, withdrawal, notifikasi, trading, settlement, dan konsistensi ledger.
- UI browser/Android dan transaksi end-to-end masih memerlukan pengujian perangkat serta akun yang sesuai.
