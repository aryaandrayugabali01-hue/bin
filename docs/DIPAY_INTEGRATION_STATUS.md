# Biner — Dipay Integration Status

Tanggal pemeriksaan: 9 Desember 2026

## Status saat ini

Integrasi payment provider belum aktif pada source Biner. Di `src/index.js`, nilai `INTEGRATION_STATUS.depositProvider` masih `NOT_CONFIGURED`.

Endpoint User `POST /api/deposits` masih menjalankan alur internal:
- asset hanya IDR;
- nominal minimum Rp2.000.000;
- menerima metode pembayaran dan bukti transfer gambar;
- menulis pengajuan deposit dengan status awal PENDING;
- mutasi menggunakan Idempotency-Key;
- saldo internal tidak otomatis dikreditkan hanya karena User mengirim bukti.

Credential berawalan `dp_` yang diberikan pemilik tidak dimasukkan ke source code, commit, dokumentasi publik, atau file contoh environment. Credential tersebut belum dipasang sebagai Worker Secret karena Worker Biner belum tersedia.

## Infrastruktur Biner yang sudah diperiksa

- D1 `biner-db` tersedia dengan UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Skema aplikasi tersedia; tabel `d1_migrations` mencatat 20 migrasi sudah diterapkan hingga `0020_trade_balance_snapshot.sql`.
- Worker `biner` belum tersedia pada akun Cloudflare yang terhubung.
- Zone/domain publik Biner belum tersedia pada daftar zone akun yang terhubung.
- Karena hostname belum ditetapkan, belum ada callback URL produksi yang dapat didaftarkan.

## Fakta dari dokumentasi resmi Dipay

1. [Dipay Open API](https://docs.dipay.id/) mencantumkan beberapa keluarga layanan, termasuk wallet management, QRIS payments, fund transfers, dan disbursement. Tiap layanan memiliki alur integrasi dan kredensial yang berbeda.
2. Dokumentasi [QRIS MPM Issuer — Notify](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-notify) menentukan method POST dan path `/v1.0/qr/qr-mpm-notify` untuk notifikasi QRIS MPM Issuer. Header yang dicantumkan: `X-PARTNER-ID`, `X-TIMESTAMP`, `X-SIGNATURE`, `CHANNEL-ID`, dan `X-EXTERNAL-ID`. Body memuat status transaksi, reference, nominal, dan mata uang; contoh response sukses adalah `responseCode=2005200`. Dokumentasi merujuk detail `X-SIGNATURE` ke bagian Notification Signature, tetapi formula verifikasi yang berlaku belum diverifikasi dari materi yang dapat diakses.
3. Dokumentasi [QRIS MPM Issuer — Apply OTT](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-apply-ott) menggambarkan alur QRIS MPM Issuer menggunakan B2B access token dan Authorization-Customer dari proses binding. Keberadaan credential `dp_` saja belum membuktikan layanan merchant deposit/checkout tersebut aktif pada akun pemilik.
4. Dokumentasi [Dipay Disbursement Account](https://docs.dipay.id/open-api-disbursement--account--overview) menggunakan skema autentikasi terpisah: RSA SHA-256 untuk access token dan HMAC SHA-512 untuk inquiry/transfer/status. Layanan ini mensyaratkan akun enterprise dan aktivasi API oleh tim Dipay.

## Callback URL

Jika produk yang diaktifkan adalah QRIS MPM Issuer, path callback menurut dokumentasi adalah:

`/v1.0/qr/qr-mpm-notify`

Template URL lengkapnya:

`https://<DOMAIN-PUBLIK-BINER>/v1.0/qr/qr-mpm-notify`

Template tersebut belum menjadi URL produksi. Hostname Biner belum ditetapkan dan produk Dipay yang diaktifkan belum diketahui. Jika akun memakai produk Dipay selain QRIS MPM Issuer, path dan format callback dapat berbeda.

## Informasi yang belum diketahui

- Produk Dipay yang diaktifkan untuk akun pemilik: QRIS MPM Issuer, merchant acquiring/deposit checkout, atau produk lain.
- Arti dan cakupan credential berawalan `dp_`: belum dipastikan apakah API key, client ID, client secret, atau credential khusus produk.
- Sandbox/production base URL dan schema request untuk membuat transaksi deposit: belum terkonfirmasi.
- Formula lengkap validasi `X-SIGNATURE` untuk notifikasi QRIS MPM Issuer: belum terverifikasi.
- Hostname publik yang akan dipakai Biner: belum ditetapkan.

## Aturan implementasi setelah kontrak API dikonfirmasi

Callback harus memverifikasi signature dan timestamp, mencocokkan partner reference dengan deposit PENDING Biner, memeriksa amount dan currency IDR, menolak reference duplikat, lalu mengkredit ledger secara atomik dan idempoten hanya untuk status sukses yang tervalidasi. Callback yang gagal validasi tidak boleh mengubah saldo.

Credential final harus disimpan sebagai Cloudflare Worker Secret pada Worker Biner, bukan di GitHub atau source code.
