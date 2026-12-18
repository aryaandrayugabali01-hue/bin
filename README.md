# BINER Member v1.1

Repository ini memuat source code dan bukti teknis BINER. **Repository README ini bukan sumber keputusan produk.** Satu-satunya acuan produk aktif adalah paket final:

- File Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Nama sumber: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Revisi: 11 Desember 2026

README di dalam paket adalah otoritas tertinggi. Berikutnya: Master Plan, Keputusan Produk Final, Catatan Revisi 11 Desember, dan Spesifikasi Admin Winrate Final. Folder `99_ARSIP_NON_AKTIF` hanya arsip historis.

## Kontrak produk aktif

- BINER Member adalah permainan Koin internal closed-loop **non-tunai**. Koin tidak boleh dibeli, dijual, ditransfer, diuangkan, ditarik, atau ditukar menjadi manfaat bernilai uang.
- Tidak ada deposit, withdrawal, pembayaran, QRIS, invoice, checkout, atau Top Up aktif. Top Up hanya placeholder disabled `Segera Hadir`, tanpa modal, bottom sheet, API, atau mutasi ledger.
- UI Member tidak menampilkan Rp, IDR, kurs/nilai uang, atau badge `DATA CONTOH`. Fixture hanya untuk desain/QA terisolasi.
- Hasil terminal hanya `MENANG` atau `KALAH`. Gangguan teknis adalah status pemulihan, bukan outcome atau refund otomatis.
- Winrate Admin 0–100% menentukan distribusi MENANG/KALAH di server. GLOBAL adalah default; PER_USER mengoverride target hanya untuk satu user. Disable/expire kembali ke Global. Pause Global memblokir ronde baru untuk semua user.
- Mode distribusi adalah `PROBABILITY` dan `BATCH_QUOTA`. Batch Global dan setiap scope Per User terisolasi; urutan hasil diacak server dan sisa/partial/rounding dicatat.
- Per User minimal mengatur target Winrate. Mode, batch size, dan jadwal mengikuti Global kecuali kontrak existing dan desain Admin secara eksplisit mendukung pengaturan khusus; kemampuan aktual wajib dibuktikan pada Gate 0.
- Winrate bukan payout factor. Setelah hasil MENANG, server memilih faktor profit acak `r = 0.89–0.95` dalam langkah `0.01`. `N = M × r`; `H = M + N`. Total hadiah menjadi `1.89x–1.95x` dari modal. Faktor hanya menghitung hadiah setelah MENANG dan tidak menentukan peluang MENANG.
- Koin menggunakan dua desimal dan decimal/integer-cents arithmetic. Nilai positif dibulatkan ke atas pada nilai absolut ke 0.01; debit diberi tanda minus setelah pembulatan.
- Market Reference hanya visual dan bukan sumber outcome.
- Paket tidak menetapkan angka seed awal Global atau batas nominal minimum/maksimum ronde. Nilai tersebut tetap **BELUM DIKETAHUI**; angka pada mockup adalah fixture.

## Cakupan UI dan alur

- 9 layar utama Member, 14 state turunan Member, dan 3 layar Admin Winrate sesuai 26 artboard paket.
- Bottom navigation tepat empat tab: Beranda, Log, Arena, Profil. Hanya layar utama masing-masing tab yang disorot.
- Preview dan konfirmasi memakai satu bottom sheet. Preview tidak membuat ronde dan tidak me-reserve Koin. Hanya satu request dikirim setelah Konfirmasi & Mulai Ronde.
- Disclosure Winrate efektif dan scope GLOBAL/PER_USER wajib tampil tepat sebelum konfirmasi.
- Public pages dan auth pages yang telah disetujui tetap dibekukan.

## Baseline produksi terverifikasi — 19 Desember 2026

- Repository `aryaandrayugabali01-hue/bin`, branch `main`, HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Cloudflare Worker `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration history berakhir pada `0028_winrate_multiplier_contract.sql`.
- Aggregate production: 1 Admin dan 4 user; Owner 0 dan owner_guard 0. Tabel `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, dan `koin_policy_batches` yang diperiksa masing-masing 0 baris. Legacy wallets 18 baris.
- Metadata secret Worker hanya memperlihatkan nama/type `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, dan `BINER_BOOTSTRAP_KEY` tidak terpasang. Nilai secret tidak dibaca.

## Ketidaksesuaian source

Source `main` masih memuat interpretasi yang tidak sesuai paket aktif: seed Global 50%, batas stake 100–50.000, penonaktifan `BATCH_QUOTA`, dan total multiplier 1.85x–1.95x. Itu adalah kondisi source, bukan keputusan produk yang disahkan paket. Reconciliation harus dilakukan di branch non-production dan diuji sebelum Gate 0 dapat dipertimbangkan GO.

## Gate 0 dan rilis

**Status: NO-GO.** Public HTTP smoke status dan screenshot belum dapat diverifikasi pada sesi ini. Identitas/custody Owner produksi, secret preflight, backup/restore D1, rollback Worker, dan acceptance produksi masih memiliki bukti yang belum lengkap.

Tidak ada perubahan production Worker, D1, traffic, public/auth pages, saldo, ledger, ronde, settlement, user, sesi, atau secret dalam audit ini. CI success bukan Gate 0 GO.

## Local control routes for QA

- `/admin/login` and `/owner/login` are separate control portals; Member authentication remains separate.
- The `BINER_BOOTSTRAP_KEY` is used only for first Owner bootstrap and does not enable legacy wallet, payment, or trading routes.

## Stack dan validasi

- Runtime: Cloudflare Workers + D1.
- Worker: `biner`; database: `biner-db`; binding: `DB`; domain: `biner.my.id`.
- Source: `src/index.js`, `src/ui.js`, `src/koin-engine.js`; migrations: `migrations/`; tests: `tests/`.
- Validasi lokal/QA: `npm run source:pack`, `npm run check`, `npm test`, dan seluruh migration history hanya pada D1 lokal terisolasi.
- Deployment atau migrasi produksi tetap tunduk pada Gate 0 dan change-control paket final.
