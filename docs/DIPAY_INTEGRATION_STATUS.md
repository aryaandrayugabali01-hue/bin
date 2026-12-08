# Biner — Dipay QRIS Invoice Integration Status

Tanggal pemeriksaan: 9 Desember 2026

## Status saat ini

Integrasi payment provider untuk invoice dan kredit saldo masih belum aktif. Di `src/index.js`, nilai `INTEGRATION_STATUS.depositProvider` masih `NOT_CONFIGURED`. Handler callback sekarang mengakui hanya event konektivitas `event: "test"` dengan HTTP 200; event pembayaran nyata tetap fail-closed HTTP 503.

Endpoint User `POST /api/deposits` masih menjalankan alur internal: menerima deposit IDR dengan bukti transfer, membuat status PENDING, dan menunggu persetujuan Admin. Saldo tidak otomatis dikreditkan.

## Bukti dari dashboard dan credential yang diberikan pemilik

Tangkapan layar dashboard `dipayuk.com` menunjukkan:
1. API key utama memakai prefix `dp_`, sedangkan API key sandbox memakai prefix `dps_`.
2. API key dikirim melalui HTTP header bernama `apikey` dan harus dirahasiakan.
3. Tagihan sandbox tidak menambah saldo. Pengujian pembayaran dilakukan melalui tombol `Simulasi Bayar` pada detail tagihan.
4. Tanda tangan webhook uji coba disebut memakai key uji coba tersebut.
5. Biaya admin QRIS ditampilkan sebesar 0,7% per transaksi dan dapat diubah per tagihan melalui parameter API `fee_by`.
6. Pilihan biaya: Merchant (biaya dipotong dari saldo merchant) atau Pelanggan (biaya ditambahkan ke pembayaran pelanggan).
7. Halaman pengaturan callback menampilkan keterangan bahwa callback dipanggil saat tagihan lunas dan boleh dikosongkan bila hanya mengecek status lewat API.
8. Halaman pengaturan menyediakan tombol `Kirim callback uji`; keterangan layar menyebut payload callback uji berisi `event: "test"` dan instruksi verifikasi signature tersedia melalui tautan dokumentasi.
9. Profil merchant menampilkan nama `Biner`. Ini mengonfirmasi identitas tampilan merchant, bukan keberhasilan pengaturan callback atau aktivasi API.

Pemilik telah memberikan API key produksi sebelumnya dan API key sandbox pada percakapan ini. Nilai key tidak disalin ke repository atau dokumentasi. Percobaan pemasangan secret melalui koneksi Cloudflare ditolak oleh pemeriksaan keamanan sebelum perubahan dilakukan. Pemeriksaan secret Worker menunjukkan daftar kosong. Dengan demikian, kedua key **belum terverifikasi terpasang**.

Nama secret yang disiapkan untuk Worker `biner`:
- `DIPAY_API_KEY` — API key produksi.
- `DIPAY_SANDBOX_API_KEY` — API key uji coba.

Untuk memasang melalui Cloudflare Dashboard: Workers & Pages → `biner` → Settings → Variables and Secrets → Add → pilih Type `Secret`. Masukkan nama secret dan nilai key, lalu simpan. Nilai key tidak boleh dimasukkan ke source code, GitHub, atau frontend.

## Infrastruktur Biner yang sudah diperiksa

- D1 `biner-db` tersedia dengan UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Seluruh 20 migrasi tercatat pada `d1_migrations` hingga `0020_trade_balance_snapshot.sql`.
- Worker `biner` tersedia dan binding `DB` menunjuk ke D1 `biner-db`.
- Workers.dev aktif pada `https://biner.premiumdigital-id.workers.dev`; preview URLs nonaktif.
- Zone Cloudflare `biner.my.id` (ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`) berstatus `active`.
- Nameserver yang ditetapkan Cloudflare: `marty.ns.cloudflare.com` dan `sharon.ns.cloudflare.com`.
- Custom Domain `biner.my.id` terpasang pada Worker `biner`, `enabled: true`, sertifikat TLS tercatat dengan ID `f64f715b-313d-4aa6-aadb-e45c9df54e29`.
- DNS zone memiliki record AAAA proxied `100::`.
- Worker versi 3 aktif 100% dengan binding `DB` tetap menunjuk ke D1 `biner-db`.
- Secret Worker saat pemeriksaan masih kosong; `DIPAY_API_KEY` dan `DIPAY_SANDBOX_API_KEY` belum terpasang.

## Pemisahan dokumentasi produk

Dokumentasi publik `docs.dipay.id` menjelaskan beberapa produk API, termasuk QRIS MPM Issuer dan Disbursement. QRIS MPM Issuer mencantumkan path `/v1.0/qr/qr-mpm-notify` dan header SNAP seperti `X-PARTNER-ID`, `X-TIMESTAMP`, serta `X-SIGNATURE`.

Namun, dashboard pemilik pada `dipayuk.com` memperlihatkan skema API key `apikey` dan parameter `fee_by`. Belum ada bukti bahwa dashboard tersebut menggunakan produk QRIS MPM Issuer SNAP. Path SNAP tidak dipakai sebagai callback Biner.

Referensi publik terpisah:
- [Dipay Open API](https://docs.dipay.id/)
- [QRIS MPM Issuer — Notify](https://docs.dipay.id/open-api-user--qris-mpm-issuer--qris-mpm-issuer-notify)

## Informasi API yang belum diketahui

- URL dokumentasi yang tepat dari tautan pada halaman dashboard `dipayuk.com`.
- Base URL API untuk dashboard `dipayuk.com`.
- Method dan path endpoint untuk membuat tagihan QRIS.
- Field request, format nominal/kode unik, serta response QR atau payment link.
- Nilai enum resmi parameter `fee_by` untuk pilihan Merchant/Pelanggan.
- Nama header webhook, field payload lengkap, status pembayaran final, dan formula signature produksi.
- Format kunci verifikasi signature dan aturan timestamp/replay protection.
- Endpoint pemeriksaan status tagihan bila webhook gagal diterima.
- Masa berlaku tagihan dan kebijakan retry webhook.

## Rencana kontrak integrasi Biner

Setelah kontrak API dashboard tersedia:
1. Backend Biner membuat invoice QRIS dari server menggunakan API key pada header `apikey`; key tidak dikirim ke browser.
2. Biner menyimpan ID invoice, reference internal, nominal, biaya, dan status PENDING sebelum menampilkan QR/payment link kepada User.
3. Callback diverifikasi memakai mekanisme produksi provider, dicocokkan dengan invoice/reference, nominal, dan mata uang IDR, serta diproses idempoten.
4. Saldo dikreditkan satu kali setelah pembayaran sukses terverifikasi. Callback duplikat, signature tidak valid, reference tidak cocok, atau nominal berbeda tidak boleh mengubah ledger.
5. Sandbox diuji memakai key sandbox dan tombol simulasi bayar; transaksi sandbox tidak boleh mengkredit saldo produksi.

URL callback Biner:
`https://biner.my.id/api/dipay/callback`

Status handler saat ini:
- `POST` dengan payload `{ "event": "test" }` dijawab HTTP 200 (`{ "ok": true, "received": true, "event": "test" }`). Event uji ini tidak mengakses D1 dan tidak mengubah saldo atau ledger.
- `POST` dengan event pembayaran nyata tetap dijawab HTTP 503 (`DIPAY_CALLBACK_NOT_CONFIGURED`) tanpa mengubah saldo sampai kontrak signature, invoice reference, nominal, dan mata uang diverifikasi.
- Method selain POST dijawab HTTP 405.

Dipay harus diujikan ulang melalui tombol `Kirim callback uji` setelah URL ini disimpan. Lulus konektivitas tidak berarti pembayaran otomatis telah aktif.

## Status penautan domain

- [x] Zone Cloudflare `biner.my.id` dibuat dan aktif.
- [x] Nameserver Cloudflare ditetapkan: `marty.ns.cloudflare.com` dan `sharon.ns.cloudflare.com`.
- [x] Custom Domain hostname `biner.my.id` ditautkan ke Worker `biner`.
- [x] Cloudflare mengembalikan `enabled: true` untuk Worker Domain.
- [ ] Pengujian browser HTTPS dan tombol callback Dipay perlu diulang dari sisi merchant untuk mengonfirmasi akses publik end-to-end.

Automasi pemeriksaan domain berjalan setiap jam dan hanya akan memberi tahu pemilik ketika zone, nameserver, serta kesiapan penautan sudah terverifikasi.
