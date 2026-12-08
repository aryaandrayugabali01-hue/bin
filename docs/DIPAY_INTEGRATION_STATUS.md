# Biner — Dipay Integration Status

Tanggal pemeriksaan: 8 Desember 2026

## Status saat ini

Integrasi payment provider belum aktif pada source Biner. Di `src/index.js`, nilai `INTEGRATION_STATUS.depositProvider` masih `NOT_CONFIGURED`.

Endpoint User `POST /api/deposits` masih menjalankan alur internal:
- asset hanya IDR;
- nominal minimum Rp2.000.000;
- menerima metode pembayaran dan bukti transfer gambar;
- menulis pengajuan deposit dengan status awal PENDING;
- mutasi menggunakan Idempotency-Key;
- saldo internal tidak otomatis dikreditkan hanya karena User mengirim bukti.

Kredensial `dp_...` yang diberikan pemilik tidak dimasukkan ke source, commit, dokumentasi publik, atau file environment contoh.

## Fakta dari dokumentasi resmi Dipay

1. [Dipay Open API](https://docs.dipay.id/) mencantumkan beberapa keluarga layanan, termasuk wallet management, QRIS payments, fund transfers, dan disbursement. Masing-masing mempunyai alur integrasi sendiri.
2. Dokumentasi [QRIS MPM Issuer — Notify](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-notify) menyebut callback Dipay ke Partner Backend dengan method POST dan path:
   `/v1.0/qr/qr-mpm-notify`.
   Header wajib yang didokumentasikan: `X-PARTNER-ID`, `X-TIMESTAMP`, `X-SIGNATURE`, `CHANNEL-ID`, dan `X-EXTERNAL-ID`.
   Body memuat `latestTransactionStatus`, `originalReferenceNo`, `originalPartnerReferenceNo`, `amount.value`, dan `amount.currency`. Response sukses yang dicontohkan adalah `responseCode=2005200`.
3. Dokumentasi [QRIS MPM Issuer — Apply OTT](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-apply-ott) menggambarkan alur pembayaran dengan B2B access token dan Authorization-Customer dari proses binding. Ini adalah alur QRIS MPM Issuer, bukan bukti bahwa credential yang diberikan mengaktifkan merchant acquiring/deposit checkout.
4. Dokumentasi [Dipay Disbursement Account](https://docs.dipay.id/open-api-disbursement--account--overview) menggunakan skema autentikasi terpisah: RSA SHA-256 untuk access token dan HMAC SHA-512 untuk layanan inquiry/transfer/status. Dokumentasi tersebut juga meminta akun enterprise Dipay dan aktivasi layanan API oleh tim Dipay.

## Callback URL

Template callback khusus produk QRIS MPM Issuer:

`https://<DOMAIN-BINER>/v1.0/qr/qr-mpm-notify`

Ini belum merupakan URL produksi yang dapat didaftarkan: domain Biner belum ditetapkan pada konfigurasi Worker dan belum terbukti bahwa produk Dipay yang dimiliki pemilik adalah QRIS MPM Issuer. Jangan mendaftarkan template ini sebagai callback deposit merchant sebelum jenis produk dikonfirmasi.

## Informasi yang belum diketahui

- Produk Dipay yang diaktifkan untuk akun pemilik: QRIS MPM Issuer, merchant acquiring, atau produk pembayaran lain.
- Arti field dan cakupan credential berawalan `dp_`: belum dipastikan apakah client ID, API token, client secret, atau credential produk lainnya.
- Sandbox/production base URL dan schema request untuk membuat transaksi deposit: belum ditemukan pada dokumentasi publik yang tersedia.
- Spesifikasi lengkap validasi `X-SIGNATURE` untuk notification QRIS MPM Issuer: belum terverifikasi dari halaman notifikasi yang dapat diakses.
- Domain publik Biner untuk host callback: belum ditetapkan.

## Aturan implementasi saat kontrak API sudah terkonfirmasi

Callback harus memverifikasi signature dan timestamp, mencocokkan partner reference dengan deposit PENDING yang dibuat Biner, memeriksa amount dan currency IDR, menolak reference duplikat, lalu mengkredit ledger secara atomik dan idempoten hanya untuk status sukses terverifikasi. Callback yang gagal validasi tidak boleh mengubah saldo.

Kredensial final harus disimpan sebagai Cloudflare Worker Secrets pada Worker khusus Biner, bukan di GitHub atau source code.
