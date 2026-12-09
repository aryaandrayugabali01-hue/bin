# BINER Stage 1 Visual-First: Audit Sumber dan Peta Halaman

Tanggal audit: 9 Desember 2026  
Acuan: `BINER_ACUAN_IMPLEMENTASI_v1.1` (Markdown sebagai sumber terstruktur, DOCX dan PDF sebagai salinan baca)  
Repository: `aryaandrayugabali01-hue/bin`  
Baseline `main`: `47053a69d3b7ef43ae36417e3f8dcef6460fbc93`  
Branch review pertama: `stage1-visual-first`; lanjutan pemeriksaan halaman: `stage1-page-completion`

## 1. Sumber yang diperiksa

- ZIP acuan v1.1: README paket, Markdown utama, DOCX, PDF.
- Repository: `README.md`, `package.json`, `wrangler.jsonc`, `src/index.js`, `src/ui.js`, `src/public-shell.js`, `src/legal-pages.js`, aset brand, dokumentasi audit/Dipay/domain, alur deployment, dan tes regresi terkait.
- Infrastruktur Cloudflare: Worker `biner`, binding D1 `biner-db`, domain `biner.my.id`, serta deployment aktif yang terlihat dari API Cloudflare.

## 2. Status sumber dan infrastruktur

| Komponen | Kondisi hasil audit |
|---|---|
| Repository | Existing repo, branch dasar `main`; perubahan Tahap 1 ditempatkan pada branch review |
| Worker | `biner`, Stage 1 awal aktif sebagai version 28 pada 9 Desember 2026 (traffic 100%); periksa riwayat deployment untuk rilis lanjutan |
| Domain | `biner.my.id`, domain Worker aktif dan terpasang pada service `biner` |
| Database | D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Migrasi | Repository mencatat 22 migrasi; tidak ada migrasi dijalankan |
| Deployment | Stage 1 awal telah dideploy melalui workflow `main`; lanjutan page-completion masih melalui branch review |

Tidak ada repository, Worker, database, domain, binding, atau migrasi baru yang dibuat. D1 dan konfigurasi produksi tidak ditulis.

## 3. Temuan implementasi aktual

1. UI utama adalah SPA monolitik yang dirender dari `src/ui.js`. Kerangka publik dan dokumen legal berada pada `src/public-shell.js` dan `src/legal-pages.js`.
2. Halaman publik mencakup landing, Login, Registrasi, Privacy Policy, dan Terms and Conditions. Informasi platform disajikan dalam landing; route informasi terpisah tidak terlihat pada baseline yang diperiksa.
3. Member Area telah memiliki Home/Dashboard, Trading, Transaksi, Deposit, Exchange, Withdraw, Profil, Pengaturan Akun, Pesan/Notifikasi, dan dokumen MOU. Halaman Profit terpisah belum tersedia pada baseline.
4. Trading aktual masih menggunakan pilihan LONG/SHORT, harga pasar instrumen aset, leverage, dan margin dari wallet USDT. Respons backend menyebut mode SANDBOX, tetapi audit source dan dokumentasi menyatakan margin tetap mengurangi saldo USDT pengguna dan P/L dimasukkan Admin pada settlement. Karena itu label sandbox tidak sama dengan saldo demo bebas risiko.
5. Belum ada Contract Engine Rise/Fall pada baseline. Kontrol Winrate yang dibutuhkan v1.1 juga belum memiliki halaman Admin.
6. Admin Console yang sudah ada memuat member, deposit/withdrawal, wallet adjustment, monitoring trading, rekening, arsip undangan, dan MOU. Fungsi keuangan yang ada dipertahankan.
7. Stylesheet UI mengandung beberapa lapis override visual historis. Tahap ini menambahkan satu blok token/design override terpusat untuk konsistensi visual; penghapusan menyeluruh seluruh CSS lama memerlukan refactor terpisah agar tidak memutus komponen aktif.
8. Source memakai aset brand WebP yang sudah ada di `public/brand`: logo dark/light wide dan favicon. Penggunaan pasangan aset saat ini dipertahankan.

## 4. Peta halaman

| Area | Halaman baseline | Tindakan Tahap 1 |
|---|---|---|
| Publik | Homepage / Landing | Design token dan konsistensi global |
| Publik | Informasi platform | Tetap di bagian landing yang sudah ada |
| Publik | Privacy Policy | Konten dan route dipertahankan |
| Publik | Terms and Conditions | Konten dan route dipertahankan |
| Auth | Login dan Registrasi | Flow autentikasi dipertahankan, tema diselaraskan |
| Member | Dashboard utama | Tema deep navy, surface dan aksen diselaraskan |
| Member | Trading Workspace | Rise/Fall prototype ditambahkan, seluruh aksi prototype nonaktif |
| Member | Pemilihan instrumen dan grafik | Modul market lama tetap tersedia |
| Member | Panel kontrak, nilai, durasi, payout | Form visual contoh; belum terhubung engine |
| Member | Kontrak Aktif / Open Contracts | Halaman prototype dengan fixture DATA CONTOH, tanpa engine atau endpoint transaksi |
| Member | Hasil / Results | Halaman hasil dan riwayat simulasi, seluruh nilai DATA CONTOH |
| Member | Dompet Simulasi IDR | Panel IDR virtual dan ledger contoh; terpisah dari wallet akun lama |
| Member | Pusat Bantuan | FAQ status implementasi; kanal kontak belum diketahui |
| Member | Dashboard Profit | Halaman prototype IDR dengan label DATA CONTOH |
| Member | Winrate dan statistik | Statistik contoh; belum mengklaim angka produksi |
| Member | Saldo / penggunaan saldo | Flow lama tidak diubah |
| Member | Profil, pengaturan, notifikasi | Flow lama dipertahankan dan tema diselaraskan |
| Admin | Dashboard dan Member Management | Panel lama dipertahankan |
| Admin | Contract Monitoring dan Settlement | Monitoring lama dipertahankan; panel settlement preview ditambahkan |
| Admin | Winrate Control dan Analytics | Prototype lokal, tidak tersimpan dan tidak mengubah hasil |
| Admin | Risk Management dan Payout Configuration | Panel prototype nonaktif |
| Admin | Market Data Monitoring | Panel status contoh/read-only |
| Admin | Audit Log dan System Settings | Panel contoh/read-only |
| Owner | Owner Console | Terpisah dari Admin Console; tidak diubah |

## 5. Batas keselamatan Stage 1

- Rise/Fall yang baru hanya antarmuka prototype. Tombol Rise/Fall, nilai, durasi, dan konfirmasi dinonaktifkan.
- Winrate Control menampilkan target 0–100%, mode probabilitas/kuota, cakupan, grup anggota, periode, jadwal, batch, status, versi, preview lokal, dan riwayat contoh. Tidak ada endpoint simpan/aktifkan/jeda.
- Kontrol winrate dibatasi secara eksplisit pada simulasi virtual tanpa nilai ekonomi; tidak menentukan diam-diam hasil kontrak berbasis harga pasar atau transaksi bernilai uang.
- Dashboard Profit, data analytics, tabel payout, market monitor, settlement preview, dan audit contoh diberi label DATA CONTOH/PROTOTYPE.
- Trading LONG/SHORT lama dipertahankan tanpa mengubah API, formula margin, wallet, settlement, maupun ledger. Disclosure UI menegaskan margin memakai saldo USDT wallet.
- Tidak ada pengubahan backend, skema D1, migrasi, saldo, ledger, transaksi, callback pembayaran, atau konfigurasi produksi.

## 6. Validasi dan batas hasil

- Pemeriksaan ZIP, sumber repository, serta peta halaman: selesai.
- PR #3 `BINER Stage 1 · Visual-First Member & Admin UI` digabung ke `main` pada 9 Desember 2026, commit `e8527280db5b8949a972068f1b217177df28776e`.
- PR #4 `BINER Stage 1 · Complete member prototype pages` digabung ke `main` pada 9 Desember 2026, commit `05459c9888ba08f3e036bf5b2eccef7942a44387`.
- Workflow produksi #204 (`48370161903`): validasi dan deploy sukses; tes saat rilis awal: 313/313 lulus.
- Workflow produksi #209 (`48373380522`): `source:pack`, `npm run check`, `npm test`, dan deploy sukses; seluruh 316/316 tes lulus.
- Cloudflare Worker `biner`: version 29 (`a59431e0-26a7-4e13-8126-26a6ea847207`), deployment 100%; binding `DB` tetap memakai D1 existing `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`).
- Browser Rendering memverifikasi `https://biner.my.id/` HTTP 200, title `Biner | BINER`, dan HTML produksi memuat Dashboard Profit, Kontrak Aktif, Hasil/Results, Dompet Simulasi IDR, Bantuan, Winrate Control, Rise/Fall, dan stylesheet Stage 1.
- Uji responsive browser publik sebelumnya dilakukan pada 360, 390, 430, dan 1280 px; lebar dokumen sama dengan viewport dan tidak ada horizontal overflow. Uji ini memverifikasi landing publik, bukan session-authenticated Member/Admin.
- Route anggota, menu, pemetaan view, pemisahan wallet simulasi dari wallet akun lama, dan larangan panggilan API produksi pada halaman contoh dilindungi oleh tes source-level. Sesi login anggota/Admin produksi belum diuji dengan kredensial akun aktif pada audit ini.
- Winrate Control dan Rise/Fall baru tetap berupa pratinjau/prototype nonaktif; tidak mengubah hasil kontrak, wallet, atau transaksi finansial.
- Tidak ada D1 migration, wallet write, ledger, settlement, payment callback, maupun Worker/repository/database baru pada pekerjaan visual Stage 1.
- Status PR #3 dan #4: merged.

## 7. File perubahan Tahap 1

- `src/ui.js`: design token, Dashboard Profit IDR virtual, Rise/Fall prototype nonaktif, Admin prototype, Winrate Control preview lokal, navigasi anggota/Admin, portofolio virtual Home, halaman Kontrak Aktif, Hasil/Results, Dompet Simulasi IDR, Pusat Bantuan, serta layout responsif.
- `src/legal-pages.js`: tema deep navy untuk Privacy Policy dan Terms tanpa mengubah konten hukum.
- `tests/source.test.mjs`: ekspektasi tema browser dan warna halaman diselaraskan dengan sistem desain Stage 1.
- `tests/admin-owner-controls.test.mjs`: tes batas simulasi virtual diperjelas.
- `tests/stage1-visual-first.test.mjs`: tes regresi Stage 1, legal, landing, kontrol lokal, dan batas API.
- `docs/STAGE1_VISUAL_FIRST_AUDIT.md`: hasil audit serta peta halaman.
