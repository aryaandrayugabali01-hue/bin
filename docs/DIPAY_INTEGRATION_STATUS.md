# Biner — Dipay QRIS Invoice Integration Status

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

## Bukti dari tangkapan layar dashboard pemilik

Tangkapan layar dashboard di domain `dipayuk.com` menunjukkan halaman API key dan pengaturan biaya QRIS. Fakta yang tampak pada gambar:

1. Dashboard menampilkan API key utama dengan prefix `dp_` dan API key uji coba dengan prefix `dps_`. Nilai penuh kredensial tidak disalin ke dokumentasi atau source code.
2. Petunjuk dashboard menyatakan API key dikirim pada header bernama `apikey` di setiap permintaan API dan harus dirahasiakan.
3. Key uji coba digunakan untuk tagihan sandbox. Tagihan sandbox tidak menambah saldo; pengujian pembayaran dilakukan melalui tombol `Simulasi Bayar` pada detail tagihan.
4. Keterangan dashboard menyebut tanda tangan webhook uji coba memakai key uji coba tersebut.
5. Biaya admin QRIS ditampilkan sebesar 0,7% per transaksi dan dapat diubah per tagihan melalui parameter API bernama `fee_by`.
6. Pilihan biaya yang tampak:
   - `Merchant (saya)`: pelanggan membayar nominal + kode unik; saldo merchant menerima nominal setelah dikurangi biaya.
   - `Pelanggan`: pelanggan membayar nominal + biaya + kode unik; saldo merchant menerima nominal penuh.

Tangkapan layar ini mengidentifikasi dashboard sebagai pengaturan API tagihan QRIS pada `dipayuk.com`. Tangkapan layar belum memuat base URL, endpoint create invoice, request body, response schema, callback URL, header webhook, atau formula signature produksi.

## Infrastruktur Biner yang sudah diperiksa

- D1 `biner-db` tersedia dengan UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Seluruh 20 migrasi tercatat pada `d1_migrations` hingga `0020_trade_balance_snapshot.sql`; tabel inti, kolom trading, trigger ledger append-only, trigger audit append-only, dan trigger notifikasi sudah diverifikasi.
- Worker terpisah `biner` sudah diunggah dan dideploy pada akun Cloudflare; binding Worker `DB` menunjuk ke D1 `biner-db`.
- Workers.dev diaktifkan untuk host `biner.premiumdigital-id.workers.dev`; preview URLs dimatikan.
- Tidak ada zone/custom domain Biner pada akun Cloudflare saat pemeriksaan. Host Workers.dev di atas menjadi host uji sementara, bukan domain kustom.
- Respons HTTP publik belum berhasil diuji dari lingkungan ini. Status deployment control-plane berhasil, tetapi runtime end-to-end eksternal belum diketahui.

## Pemisahan dokumentasi produk

Dokumentasi publik pada `docs.dipay.id` menjelaskan beberapa produk API Dipay, termasuk QRIS MPM Issuer dan Disbursement. Dokumentasi QRIS MPM Issuer mencantumkan path `/v1.0/qr/qr-mpm-notify` dengan header SNAP seperti `X-PARTNER-ID`, `X-TIMESTAMP`, dan `X-SIGNATURE`.

Namun, tangkapan layar pemilik berasal dari dashboard `dipayuk.com` dan menunjukkan skema API key `apikey` serta parameter `fee_by`. Belum ada bukti bahwa dashboard ini menggunakan produk QRIS MPM Issuer pada `docs.dipay.id`. Karena itu, path SNAP `/v1.0/qr/qr-mpm-notify` tidak dianggap sebagai callback Biner untuk integrasi ini sampai Dipay mengonfirmasi kecocokan produknya.

Referensi publik terpisah:
- [Dipay Open API](https://docs.dipay.id/)
- [QRIS MPM Issuer — Notify](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-notify)

## Informasi API yang belum diketahui

Dari tangkapan layar dan dokumentasi yang sudah dapat diakses, hal berikut belum diketahui:
- Base URL API untuk dashboard `dipayuk.com`.
- Method dan path endpoint untuk membuat tagihan QRIS.
- Field wajib request, format nominal/kode unik, serta response yang berisi QR atau payment link.
- Nama parameter dan nilai enum resmi `fee_by` untuk pilihan Merchant/Pelanggan.
- Cara menetapkan callback URL: pengaturan dashboard atau field per permintaan tagihan.
- Nama header webhook, field payload, status pembayaran final, dan formula signature untuk webhook produksi.
- Endpoint untuk memeriksa status tagihan jika webhook gagal diterima.
- Masa berlaku tagihan dan perilaku retry webhook.
- Hostname publik Biner yang akan menerima callback.

## Rencana kontrak integrasi Biner

Setelah dokumentasi/API contract dashboard ini tersedia:
1. Backend Biner membuat invoice QRIS dari server menggunakan API key pada header `apikey`; key tidak dikirim ke browser.
2. Biner menyimpan ID invoice, reference internal, nominal, biaya, dan status PENDING sebelum menampilkan QR/payment link kepada User.
3. Callback diverifikasi menggunakan mekanisme produksi yang ditetapkan provider, dicocokkan dengan invoice/reference, nominal, dan mata uang IDR, serta diproses idempoten.
4. Saldo hanya dikreditkan satu kali setelah status pembayaran sukses terverifikasi. Callback duplikat, signature tidak valid, reference tidak cocok, atau nominal berbeda tidak boleh mengubah ledger.
5. Sandbox diuji memakai key uji coba dan tombol simulasi bayar; transaksi sandbox tidak boleh mengkredit saldo produksi.

Rute internal Biner sudah tersedia pada `POST /api/dipay/callback` dengan URL sementara `https://biner.premiumdigital-id.workers.dev/api/dipay/callback`. Endpoint ini saat ini fail-closed dan merespons HTTP 503 dengan kode `DIPAY_CALLBACK_NOT_CONFIGURED`; endpoint belum memproses payload dan tidak mengubah saldo. Jangan daftarkan sebagai callback aktif sampai Dipay mengonfirmasi kontrak webhook produksi dan cara verifikasi signature. URL ini memakai Workers.dev, bukan domain kustom Biner.

## Penyimpanan kredensial

API key produksi dan key sandbox tidak boleh dimasukkan ke source code, GitHub, dokumentasi, atau frontend. Pemeriksaan Cloudflare menunjukkan belum ada Worker Secret yang terikat pada Worker `biner`. Secret perlu ditambahkan langsung pada Worker Biner melalui Cloudflare Dashboard sebagai `DIPAY_API_KEY` dan, bila key uji tersedia, `DIPAY_SANDBOX_API_KEY`. Kredensial Admin/Owner juga belum terikat. Secret verifikasi webhook terpisah hanya ditambahkan bila dokumentasi provider menyatakan ada key/secret khusus untuk itu. Gambar yang diberikan tidak mengungkap nilai penuh sandbox key.

