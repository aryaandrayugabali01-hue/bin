# Biner — Dipay QRIS Integration (Historical Legacy Wallet)

> **HISTORICAL / LEGACY WALLET RECORD — NOT THE ACTIVE KOIN TOP UP CONTRACT.** This 9 December 2026 document describes the retired IDR-wallet deposit integration. Its version/deployment details and wallet credit flow are not current production evidence. Active Member Koin Top Up must follow [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md) and the current Koin-specific adapter, with credit to `koin_accounts` and `koin_ledger` only. Never reactivate the legacy IDR-wallet routes from this document. The earlier test minimum of Rp2.000.000 in §Langkah uji sandbox is historical only and is not an approved Koin Top Up minimum; current minimum and merchant maximum remain BELUM DIKETAHUI pending provider/account evidence.

Tanggal pembaruan: 9 Desember 2026

## Ringkasan status

- Integrasi invoice QRIS Dipay sudah ditambahkan pada source Worker Biner.
- Worker biner versi 14 berhasil diunggah dan deployment terbaru aktif 100%.
- D1 biner-db sudah menerapkan migrasi 0022_dipay_qris_invoices.sql.
- Deposit manual lama tetap tersedia melalui POST /api/deposits.
- Deposit QRIS baru memakai POST /api/dipay/invoices.
- Callback POST /api/dipay/callback memverifikasi HMAC-SHA256 menggunakan header X-Dipay-Signature.
- Sandbox menandai invoice dibayar tanpa menambah saldo produksi.
- Kredit saldo live memakai satu transaksi D1 dan ledger idempotent.
- API key Dipay belum terpasang sebagai Worker Secret. Health API tetap menunjukkan NOT_CONFIGURED sampai secret mode yang dipilih tersedia.
- Uji transaksi sandbox belum dijalankan karena key sandbox perlu dirotasi dan dipasang terlebih dahulu.

## Kontrak merchant yang dikonfirmasi dari dokumentasi dashboard

Base URL: https://www.dipayuk.com/api

Semua endpoint yang didokumentasikan memakai metode GET. API key dikirim sebagai query parameter apikey. Respons JSON; untuk kegagalan, HTTP status bukan 200 dan pesan berada pada field error.

### Endpoint

| Endpoint | Kegunaan | Parameter utama |
|---|---|---|
| GET /profile | Profil dan saldo merchant | apikey |
| GET /create | Membuat tagihan QRIS | apikey, amount, ref, note, callback_url, fee_by, qris_type |
| GET /status | Memeriksa status tagihan | apikey, id |
| GET /invoices | Riwayat tagihan terbaru | apikey, limit, status |

Invoice /create mengembalikan id, ref, amount, total, unique_code, fee_by, fee, net, status, expires_at, pay_url, qris, dan qris_image. Pembeli membayar total nominal plus kode unik serta biaya sesuai pengaturan fee_by. Tagihan berlaku 10 menit.

### Webhook

Dipay mengirim POST JSON ketika invoice lunas. Header X-Dipay-Signature berisi HMAC-SHA256 dari body mentah menggunakan API key yang sesuai dengan mode invoice.

Contoh payload:

    {
      "event": "invoice.paid",
      "id": "INVOICE_ID",
      "ref": "BINER_REFERENCE",
      "amount": 2000000,
      "total": 2000123,
      "fee": 14000,
      "net": 2000000,
      "status": "paid",
      "sandbox": false,
      "paid_at": "2026-12-09T10:00:00+07:00"
    }

Callback Biner: https://biner.my.id/api/dipay/callback

Biner membandingkan signature, mode sandbox/live, ID invoice, reference, nominal dan total terhadap record yang dibuat di database. Callback duplikat tidak boleh menambah saldo lebih dari satu kali. Event dashboard event=test hanya menerima acknowledgement dan tidak mengubah ledger.

## Konfigurasi Worker

Worker: biner

Database binding: DB → biner-db

Nama Worker Secrets:

- DIPAY_API_KEY — API key merchant produksi.
- DIPAY_SANDBOX_API_KEY — API key sandbox.

Variabel konfigurasi non-secret:

- DIPAY_MODE — sandbox atau live; default source adalah sandbox.
- DIPAY_FEE_BY — customer atau merchant; default source adalah customer.
- DIPAY_QRIS_TYPE — qris atau qris_custom; default source adalah qris.

Default fee_by=customer menambahkan biaya pada nominal pembayaran pelanggan. Default qris_type=qris memakai QRIS umum Dipay dan tidak mengasumsikan QRIS Custom merchant sudah aktif.

### Menambahkan secret

Cloudflare Dashboard → Workers & Pages → biner → Settings → Variables and Secrets → Add → Secret.

Nilai API key yang pernah ditampilkan pada percakapan/screenshot harus dirotasi terlebih dahulu melalui dashboard Dipay. Masukkan key baru langsung ke Cloudflare Secrets. Jangan menaruh nilai key di GitHub, source code, URL publik, maupun frontend.

## Implementasi Biner

- POST /api/dipay/invoices: membuat invoice dari backend, menyimpan metadata invoice ke deposit_requests, lalu mengembalikan QR image, pay URL, nominal, total, biaya dan waktu kedaluwarsa.
- GET /api/dipay/invoices/:id/status: hanya dapat dibaca pemilik invoice; memeriksa status ke endpoint Dipay maksimal sekali tiap 15 detik per invoice.
- POST /api/dipay/callback: memverifikasi signature HMAC dari raw request body dan menyelesaikan invoice.
- POST /api/deposits: alur deposit manual lama tetap ada.
- Pembayaran live: wallet IDR dikreditkan sebesar amount yang disimpan pada invoice, setelah Dipay mengonfirmasi status paid dan semua identitas invoice cocok. Ledger menggunakan idempotency key dipay-credit-{invoiceId}.
- Pembayaran sandbox: status pembayaran dicatat sebagai paid, tetapi statusnya dibedakan pada riwayat User dan tidak menambah saldo wallet atau ledger.
- Invoice Dipay tidak dapat disetujui atau ditolak melalui tombol Admin deposit manual.
- Status expired ditampilkan pada riwayat dan pengguna dapat membuat invoice baru.

## Migrasi database

Migrasi: migrations/0022_dipay_qris_invoices.sql

D1 production biner-db telah menerapkan migrasi 0022. Kolom tambahan menyimpan invoice ID, reference, total, kode unik, fee, net, fee mode, jenis QRIS, QR payload/image, pay URL, masa berlaku, sandbox status, status pemeriksaan dan token kredit idempoten.

## Status deployment dan verifikasi

- Worker biner: versi 17.
- Version ID: 31c70270-c2ae-4bd0-a20a-77b41a5145aa.
- Deployment ID: 47919f18-aa09-4ad5-9968-d54ce7bcd91a.
- Deployment ID: b48253f4-8d72-461c-9f56-e0c7c2ab1542.
- Traffic: 100%.
- D1 binding DB: tetap menunjuk ke UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker Secrets yang terlihat: GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET; kedua secret Dipay belum ada.
- GitHub Actions PR validation: lulus (Node tests dan source check).
- Health endpoint publik belum diuji ulang dari lingkungan ini setelah deployment.

## Langkah uji sandbox

1. Rotasi API key sandbox pada dashboard Dipay, lalu pasang sebagai secret DIPAY_SANDBOX_API_KEY.
2. Pastikan variabel DIPAY_MODE=sandbox. Health API harus menunjukkan DIPAY_QRIS_SANDBOX_READY.
3. Masuk Biner, buat deposit QRIS minimal Rp2.000.000, lalu pastikan tagihan tampil dan tercatat di menu Tagihan Dipay.
4. Pada detail invoice Dipay, klik Simulasi Bayar.
5. Pastikan webhook menerima pembayaran sandbox dan riwayat Biner menunjukkan Simulasi dibayar, sementara wallet IDR dan ledger produksi tidak bertambah.

Setelah sandbox lulus, instal API key produksi yang telah dirotasi dan ubah DIPAY_MODE=live sebelum uji nominal live kecil. Jangan menganggap sandbox payment sebagai uang masuk merchant atau saldo wallet live.
