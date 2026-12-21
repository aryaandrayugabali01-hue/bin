# BINER Koin Top Up via Dipayuk.com

Tanggal amendment: 22 Desember 2026

## Keputusan produk yang berlaku

- 1 Koin = Rp100.
- Top Up tersedia di Member Area melalui QRIS Dipayuk.com.
- Callback URL: https://biner.my.id/api/dipay/callback.
- `fee_by=merchant` mengikuti pilihan Merchant pada dashboard: biaya QRIS 0,7% ditanggung merchant; pembeli membayar nominal tagihan ditambah kode unik.
- `qris_type` sengaja tidak dikirim agar Dipay menerapkan pengaturan QRIS merchant: QRIS Custom bila aktif, selain itu QRIS umum.
- Koin hanya dikreditkan ke akun setelah pembayaran live terverifikasi. Jumlah Koin berasal dari nilai `amount` invoice, bukan `total` yang mencakup kode unik.
- Pembayaran sandbox boleh menandai invoice simulasi dibayar, tetapi tidak mengubah saldo Koin atau ledger produksi.
- Koin tidak dapat ditransfer, dijual, atau dicairkan menjadi uang.
- Integrasi ini memakai `koin_accounts` dan `koin_ledger`; wallet IDR/deposit lama tetap pensiun.

## Kontrak API Dipayuk.com

Sumber: https://www.dipayuk.com/docs (diakses 22 Desember 2026).

- Base URL: https://www.dipayuk.com/api
- `GET /create`: `amount`, `ref`, `note`, `callback_url`, `fee_by`, `qris_type`.
- `GET /status`: memeriksa invoice melalui `id`.
- `POST` webhook: event `invoice.paid`, header `X-Dipay-Signature` berupa HMAC-SHA256 dari raw body menggunakan API key mode terkait.
- Invoice berlaku 10 menit.
- Sandbox menggunakan API key berawalan `dps_` dan webhook ditandatangani memakai key sandbox. Sandbox tidak menambah saldo merchant.

**Catatan autentikasi:** halaman dokumentasi mencontohkan API key sebagai query parameter `apikey` pada GET, sedangkan halaman Integrasi & Akun pada dashboard yang diberikan dalam screenshot menginstruksikan API key dikirim melalui header `apikey`. Implementasi mengirim key melalui header dan parameter query sebagaimana dua instruksi tersebut, dari Worker ke Dipay saja; key tidak dikirim ke browser, tidak disimpan di source code, dan tidak ditampilkan pada log aplikasi. Koneksi provider harus diverifikasi dengan key Sandbox baru sebelum mengaktifkan live mode.

## Konversi Rupiah ke Koin

Koin disimpan dalam satuan perseratus. Karena 1 Koin = Rp100, nilai integer Rupiah langsung menjadi jumlah `koin_cents`:
- Rp10.000 → 100,00 Koin (`10000` cents).
- Rp15.000 → 150,00 Koin (`15000` cents).
- Rp50.000 → 500,00 Koin (`50000` cents).

Kode unik dan biaya merchant tidak menambah Koin. Nilai `amount` adalah dasar kredit; `total` adalah total pembayaran pembeli.

## Endpoint BINER

- `POST /api/koin/topups`: membuat invoice berdasarkan sesi Member dan `Idempotency-Key`.
- `GET /api/koin/topups?limit=20`: daftar invoice milik Member yang sedang login.
- `GET /api/koin/topups/:id/status`: memeriksa status provider. Identitas invoice dicocokkan sebelum settlement.
- `POST /api/dipay/callback`: verifikasi signature dan cocokkan invoice sebelum settlement.
- Semua endpoint Member dibatasi ke `user_id` sesi; invoice ID milik pengguna lain tidak dapat dibaca.

## Settlement dan ledger

Migrasi `0034_koin_topup_dipayuk.sql`:
1. Menambahkan event `TOPUP_CREDIT` ke append-only `koin_ledger` dengan mempertahankan seluruh riwayat sebelumnya.
2. Membuat `koin_topup_invoices` dengan invoice ID/ref unik dan idempotency key per user.
3. Settlement live dijalankan oleh trigger D1 pada transisi PENDING ke PAID: akun Koin bertambah dan satu baris event TOPUP_CREDIT dicatat dalam transaksi yang sama.
4. Kunci idempotensi reservasi dibuat sebelum request invoice ke Dipay, untuk mencegah dua invoice provider dari pengiriman berulang dengan kunci yang sama.
5. Callback/status berulang tidak memberi kredit kedua.
6. Sandbox hanya memperbarui status invoice dan tidak mengubah akun/ledger.

## Konfigurasi Cloudflare Worker

Worker `biner`, binding `DB` → `biner-db`.

Worker Secrets:
- `DIPAY_SANDBOX_API_KEY`: key uji coba baru dari dashboard Dipayuk.com.
- `DIPAY_API_KEY`: key merchant produksi yang sudah dirotasi.

Variable:
- `DIPAY_MODE=sandbox` untuk pengujian, atau `live` setelah sandbox dan preflight lulus.

Jangan gunakan key yang terlihat dalam screenshot. Rotasi key tersebut di dashboard, lalu masukkan key baru langsung sebagai Worker Secret. Nilai secret tidak ditempatkan di GitHub atau frontend.

## Acceptance test

1. Health/config menunjukkan Koin Top Up ENABLED dan provider DIPAYUK_QRIS.
2. Top Up dengan amount Rp15.000 membuat invoice 150,00 Koin dan menampilkan QRIS Dipayuk.
3. Invoice sandbox dibayar lewat tombol Simulasi Bayar di dashboard Dipayuk; callback diterima, tetapi saldo/ledger produksi tidak berubah.
4. Uji callback signature salah, invoice ID/ref/amount/total tidak cocok, dan sandbox/live key tertukar; semua harus ditolak.
5. Invoice live yang paid menambah Koin sebesar amount/100 tepat satu kali; callback duplikat dan pemeriksaan status berulang tidak menambah saldo lagi.
6. User A tidak dapat membaca invoice User B.
7. Wallet IDR dan endpoint deposit lama tetap tidak aktif.

## Status

Kode dikerjakan pada branch `feat/member-koin-topup-dipay-20261222`. Belum merge atau deploy. Kredensial Sandbox/Live belum diverifikasi melalui transaksi provider; kesiapan provider live belum diketahui.
