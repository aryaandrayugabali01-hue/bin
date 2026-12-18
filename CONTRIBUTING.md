# Contributing to BINER

## Product authority and change control

1. Baca paket aktif `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` dan verifikasi SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` sebelum pekerjaan produk.
2. README di dalam paket adalah otoritas tertinggi. Ikuti rantai otoritas dokumen yang tercantum di dalamnya. `99_ARSIP_NON_AKTIF`, dokumen repository lama, prompt lama, mockup lama, dan asumsi tidak mengubah ketentuan aktif.
3. Perlakukan source, migration, fixture, dan dokumen repository sebagai bukti implementasi, bukan keputusan produk. Catat konflik sebagai mismatch; jangan mengangkat nilai kode atau default migration menjadi aturan produk.
4. Catat branch, full commit SHA, working tree, Worker version/traffic, dan D1 binding sebelum perubahan. Lanjutkan dari progress ledger Gate 0 terbaru.

## Local validation

Gunakan Node.js 20 atau lebih baru.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:local
npm run source:pack
npm run check
npm test
```

Gunakan kredensial lokal/QA unik pada `.dev.vars`. Jangan commit `.dev.vars`, `.env`, API token, password, secret value, atau data produksi.

## Pull requests

- Batasi perubahan pada ruang lingkup yang diperlukan dan tambahkan regression test untuk invariant yang berubah.
- Pertahankan Worker, D1, binding, domain, model identitas, halaman publik, dan data historis existing.
- Cantumkan command test, hasil, file yang berubah, dampak migration, dan risiko tersisa.
- Jangan mengubah migration yang sudah diterapkan. Tambahkan migration hanya setelah Gate 0 GO, validasi D1 lokal, dan recovery plan terdokumentasi.
- CI success bukan bukti penerimaan produksi. Rilis produksi memerlukan keputusan Gate 0 eksplisit dan workflow release yang disetujui.
- Jangan menjalankan remote migration, mutasi data produksi, perubahan secret, provisioning Owner, atau deployment Worker di luar release process yang disetujui.
