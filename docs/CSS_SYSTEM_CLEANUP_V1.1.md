# BINER v1.1 — CSS dan System Cleanup Audit

Tanggal: 10 Desember 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Branch: `chore/v11-css-system-cleanup`  
Acuan: `BINER_ACUAN_IMPLEMENTASI_v1.1`

> **Historical audit snapshot, 10 December 2026.** The findings below describe the `chore/v11-css-system-cleanup` branch and the pre-13-Dec Member UI/runtime. It is retained as historical CSS cleanup evidence, not the current product specification or production status. For current runtime and product rules use `README.md`, `docs/BINER_EXECUTION_STATE.md`, and `docs/API_CONSUMER_INVENTORY.md`.

## Hasil audit

| Pemeriksaan | Sebelum | Sesudah |
|---|---:|---:|
| Blok token global `:root` dalam stylesheet aplikasi | 5 | 1 |
| Grup deklarasi CSS identik pada selector dan konteks at-rule yang sama | 201 | 0 |
| Salinan deklarasi identik yang dihapus | 0 | 232 |
| Ukuran CSS utama | 283.765 karakter | 277.452 karakter |
| Penghematan stylesheet | — | 6.313 karakter |
| Referensi token `--soft` tanpa definisi | 5 referensi | 0 |

## Perubahan

1. Lima blok `:root` historis dikonsolidasikan menjadi satu sumber token resmi BINER v1.1:
   - Background `#071629`
   - Surface `#0d223a` dan `#173a5c`
   - Cyan `#00d5e8`
   - Orange `#ff6b2c`
   - Text `#f3f7fb`, muted `#a8b7c8`
   - Success `#20b981`, danger `#ef5b63`
2. Alias kompatibilitas `--neon`, `--card`, dan `--soft` dipertahankan/didefinisikan pada token global agar aturan komponen existing tidak kehilangan nilainya.
3. Hanya deklarasi yang identik dalam selector serta konteks at-rule yang sama yang dihapus. Deklarasi berbeda, breakpoint, state, specificity, dan override komponen tetap dipertahankan.
4. Tidak ditemukan deklarasi fungsi bernama ganda pada `src/ui.js` dan `src/index.js`. Deklarasi variabel lokal dengan nama sama berada dalam scope fungsi berbeda dan bukan konflik sistem.

## Audit sistem dan duplikasi kode

- Tidak ditemukan deklarasi fungsi bernama ganda pada `src/ui.js` dan `src/index.js`.
- Tidak ditemukan import module yang diulang pada `src/index.js`.
- Pemeriksaan 49 guard handler API eksplisit tidak menemukan pasangan route dan HTTP method yang terduplikasi. Dua kecocokan teks awal untuk `POST /api/owner/system` ternyata satu guard pause/resume dan satu handler aktual, bukan dua handler.
- Ditemukan 22 migration bernomor berurutan dari `0001` sampai `0022`, tanpa nomor ganda atau celah.
- Pengulangan deklarasi variabel lokal seperti `rows`, `result`, atau `now` tersebar pada function scope berbeda, sehingga bukan deklarasi ganda dalam scope yang sama.

## Batas refactor

- Stylesheet terpisah untuk public shell, legal pages, dokumen MOU, dan HTML yang dirender dalam iframe tetap terpisah sesuai konteks tampilannya.
- Modul wallet lama dan trading LONG/SHORT tetap terisolasi pada route legacy. Simulator IDR Stage 1 tetap menjadi jalur Member utama.
- API transaksi, autentikasi, wallet, saldo, ledger, settlement, callback Dipay, seluruh migrasi D1, konfigurasi Worker, domain, dan data produksi tidak diubah.
- Tidak ada penghapusan route, tabel, histori, aset, repository, Worker, database, atau migration.

## Validasi yang harus lulus

- `npm run check`
- `npm test`
- CI pull request untuk memastikan test source dan test regresi memakai token canonical terbaru.

Hasil visual authenticated pada Android dan Admin tetap merupakan gerbang QA terpisah; cleanup CSS tidak menggantikan bukti render perangkat.


## Tambahan audit — packaging lifecycle

- `source:pack` dibutuhkan saat menjalankan `dev` dan `deploy`; hook `predev` dan `predeploy` dipertahankan agar artefak terkompresi selalu dibuat dari source terbaru untuk dua alur tersebut.
- Workflow CI sudah memiliki satu langkah eksplisit `npm run source:pack` sebelum `npm run check && npm test`. Hook `precheck` dan `pretest` menyebabkan perintah yang sama berjalan dua kali lagi pada job validasi; keduanya dihapus.
- Perintah manual `source:pack` dan alias kompatibilitas `source:restore` dipertahankan. Script database, dev, deploy, check, dan test tetap tersedia.
- Tes `tests/package-lifecycle-hygiene.test.mjs` memastikan packaging hanya sekali pada CI serta otomatis tetap berjalan pada dev/deploy.


## Tambahan audit — sisa empty CSS rules

Pemeriksaan ulang setelah deduplikasi rule identik menemukan 12 blok selector kosong dan satu wrapper media query kosong. Blok kosong tersebut tidak mempunyai deklarasi yang dapat memengaruhi computed style, sehingga seluruhnya dihapus. Tes `tests/css-empty-rule-hygiene.test.mjs` mengunci agar blok CSS kosong tidak kembali masuk ke stylesheet aplikasi.


## Pemeriksaan deduplikasi lanjutan — main terkini

Pemeriksaan dilakukan ulang pada snapshot `main` tanggal 10 Desember 2026 setelah upstream juga menghapus rule kosong dan mengurangi packaging ganda.

- Aturan stylesheet yang dipindai: 2495.
- Salinan deklarasi identik yang tersisa sebelum pass ini: 112.
- Deklarasi universal `box-sizing:border-box` yang dipusatkan pada public shell: 2.
- Rule yang habis setelah deduplikasi: 6.
- Pengurangan tambahan stylesheet aplikasi: 2,116 karakter (0.76%).
- Deduplikasi identik tersisa pada source CSS: 0.
- Deduplikasi identik tersisa setelah `PUBLIC_SHELL_CSS` digabung: 0.
- Rule kosong tersisa: 0.

Seluruh deklarasi dengan nilai berbeda tetap dipertahankan sebagai override berurutan. Source di luar blok style aplikasi pada `src/ui.js` dipertahankan, kecuali satu assertion tes Owner dinormalisasi agar tidak bergantung pada spasi kosmetik selector.

Tes baru `tests/css-cascade-dedup.test.mjs` memindai stylesheet hasil kompilasi sehingga shell bersama ikut divalidasi. CI saat snapshot main sebelum pass ini telah lulus dan deployment Worker berhasil; pass lanjutan menunggu CI berikutnya.
