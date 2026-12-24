> **HISTORICAL STAGE 1 SNAPSHOT — 9–10 December 2026.** The Rise/Fall prototype, IDR simulation and earlier five-/four-tab mockups below are not current product instructions. Revision 6 (20 December 2026) supersedes these historical UI/product statements on the exact changed scope: closed-loop Koin, four Member primary tabs, strict three-role RBAC, exclusive Admin-to-User assignment, 12-symbol Market Master and gated Hybrid 5m. See [Revision 6 audit](REV6_REFERENCE_AUDIT_2026-12-21.md) and [current checkpoint](BINER_EXECUTION_STATE.md). This file is retained as historical design/QA evidence, not current acceptance.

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

## 8. Audit ulang dan perbaikan kelengkapan — 10 Desember 2026

Baseline yang diperiksa ulang: `main` pada commit `6a6e4ecc4ba3f36b022a0d25aa899b6719dc68e8`, setelah PR #9 digabung dan Worker `biner` versi 35 dideploy.

### Temuan audit ulang
- CI deployment #221 sukses: source packing, pemeriksaan sintaks, 320/320 tes, dan deploy Worker `biner` berhasil.
- PR #9 memperjelas pemisahan wallet akun lama dengan dompet simulasi IDR, serta menambahkan label riwayat dan perbaikan kontras auth.
- Kelengkapan visual Stage 1 masih memiliki gap: dashboard anggota kurang ringkasan P/L/kontrak/instrumen favorit/aktivitas; Dashboard Profit belum memiliki filter periode dan instrumen; daftar kontrak belum memuat harga masuk dan sisa waktu; Results belum memuat harga masuk/ekspirasi, durasi, payout, dan referensi; disclosure policy winrate belum tampil eksplisit pada tiket dan ringkasan konfirmasi; Winrate Control belum menunjukkan cakupan durasi, jeda pembukaan, dan aturan pembulatan batch.
- Browser Rendering Cloudflare membatasi permintaan screenshot pada saat audit ulang. Uji browser halaman Member/Admin dengan sesi aktif tetap belum diketahui; tidak ada kredensial produksi yang digunakan untuk membuat sesi uji atau mengubah data.

### Perbaikan UI yang dibuat pada branch `fix/stage1-acceptance-gaps`
- Menambah ringkasan simulasi, instrumen favorit, dan aktivitas terakhir pada Dashboard Member dengan label DATA CONTOH.
- Menambah filter lokal periode/instrumen pada Dashboard Profit tanpa API dan tanpa penyimpanan.
- Melengkapi kolom Open Contracts dan Results.
- Menampilkan disclosure hasil Admin-controlled simulation pada tiket Rise/Fall dan ringkasan konfirmasi; seluruh aksi tetap nonaktif.
- Menambah cakupan durasi, kontrol jeda pratinjau, dan aturan pembulatan/sisa batch pada Winrate Control.

### Batas dan status gerbang Tahap 1
- Perubahan UI ini tidak memanggil endpoint transaksi dan tidak mengubah wallet, saldo, ledger, kontrak, settlement, callback pembayaran, skema D1, maupun konfigurasi Worker.
- Tahap 1 belum boleh dinyatakan selesai sampai CI untuk patch ini lulus dan pengujian visual terautentikasi pada Member serta Admin di Android 360/390/430 px dan desktop dibuktikan. Browser Rendering saat audit ulang terkena rate limit; pemeriksaan tersebut belum dilakukan pada sesi ini.
- Tahap 2 belum dimulai. Urutan sumber acuan tetap mengharuskan gerbang visual Stage 1 ditutup sebelum spesifikasi produk/kontrak simulasi Tahap 2 dimulai.


## 9. Verifikasi visual Android dari pemilik proyek — 10 Desember 2026

Pemilik proyek mengirimkan bukti halaman Member setelah login melalui Android. Pemeriksaan visual memperlihatkan:
- Dashboard masih menampilkan wallet akun lama, tombol Deposit/Exchange/Withdraw, ticker dan pasar populer di alur utama. Ini mengaburkan tujuan Dashboard Simulasi pada peta halaman v1.1.
- Tab Transaksi utama membuka riwayat wallet lama, bukan hasil/aktivitas kontrak simulator.
- Trading menampilkan panel Rise/Fall nonaktif dan tepat di bawahnya modul LONG/SHORT, leverage, margin USDT, serta settlement Admin. Dua model produk bercampur dalam satu halaman.
- Profil menempatkan wallet akun lama dan aksi deposit/withdraw/transfer sebagai konten dominan walaupun sudah diberi label pemisahan.
- Logo header pada screenshot Android tampak terpotong; render ulang terhadap aset resmi masih menjadi pemeriksaan tersisa.

### Perbaikan UI yang dibuat pada branch
- Dashboard utama difokuskan ke saldo IDR virtual, P/L, kontrak, instrumen favorit, dan aktivitas simulasi; wallet lama tidak lagi menjadi CTA dashboard.
- Navigasi bawah diubah menjadi Home, Hasil, Trading, dan Profile. Riwayat wallet lama dipindahkan ke menu sekunder dengan label eksplisit.
- Trading utama dipisahkan menjadi workspace Rise/Fall dengan chart sebagai market reference dan tiket simulasi Admin Winrate. Modul LONG/SHORT/USDT tetap dipertahankan pada route sekunder legacy-trade, tidak dihapus dan tidak dijadikan jalur utama.
- Kontrol Rise/Fall tetap nonaktif pada Tahap 1. Perubahan hanya presentasi/navigasi, tanpa outcome engine dan tanpa operasi wallet.

### Status pembuktian
Screenshot membuktikan halaman Member pada konfigurasi Android yang dikirim. Ukuran CSS viewport persis belum terverifikasi; halaman Admin serta breakpoint Android 360/390/430 px dan desktop belum memiliki bukti terautentikasi. Header/logo juga harus diperiksa ulang pada hasil render setelah patch. Stage 1 belum boleh ditandai lulus berdasarkan screenshot ini saja.



## 10. Status terbaru setelah refaktor UX Member — 10 Desember 2026

### Perbaikan lanjutan
- Dashboard Member kini memakai simulator IDR virtual sebagai konten utama: saldo virtual, ringkasan kontrak/P&L, instrumen favorit dengan logo lokal, dan aktivitas simulasi contoh. CTA deposit, exchange, withdrawal, ticker pasar, dan portfolio wallet lama tidak lagi mendominasi Home.
- Navigasi bawah Member menjadi Home, Hasil, Trading, Profile. Riwayat wallet lama tetap tersedia melalui menu sekunder.
- Trading utama kini hanya workspace Rise/Fall simulator; data market tetap berlabel referensi. Modul LONG/SHORT/USDT tetap dipertahankan sebagai route sekunder legacy-trade untuk menjaga kompatibilitas fungsi lama.
- Analitik Profit sekarang memakai fixture lokal: filter rentang dan instrumen mengubah metrik, kurva kumulatif, dan tabel riwayat secara bersama. Tidak ada API atau penulisan data.
- Profil Member disusun ulang menjadi Identitas Akun, Dompet Simulasi, Menu Simulasi, dan Keamanan Akun. Detail wallet lama ditempatkan di panel terpisah yang tertutup secara default; rekening, deposit, withdraw, dan transfer tetap tersedia di dalamnya.
- Ukuran logo header disesuaikan menjadi responsif dengan containment dan posisi tengah untuk memberi ruang lebih lebar pada lebar layar ponsel.
- Menu Admin sudah memuat akses ke Dashboard, Member Management, Contract Monitoring, Contract Settings, Winrate Control, Winrate Analytics, Risk Management, Payout Configuration, Market Data, Settlement Monitoring, Audit Log, System Settings, serta modul operasional lama.
- Winrate Control Stage 1 tetap pratinjau lokal/nonaktif. Tidak menulis policy atau audit log ke database; tidak menjalankan outcome engine.

### Validasi teknis
- Commit branch saat validasi: `8e4c9526c55b315a669c365adb68ca6960dd4b8d`.
- GitHub Actions run `48424283884`: `node --test tests/*.test.mjs`, 323 tes lulus, 0 gagal, 0 skipped. Validasi build/source juga sukses.
- Job deployment Worker produksi berstatus skipped karena run berasal dari pull request. Worker produksi tidak dideploy dari PR ini.
- Tidak ada perubahan pada saldo/wallet transaksi, ledger, API transaksi, contract settlement, callback pembayaran, D1 schema/data, binding, Worker, domain, atau repositori utama.

### Gerbang visual yang masih terbuka
- Bukti Android dari pemilik proyek menunjukkan halaman Member sebelum refaktor. Hasil render baru setelah refaktor belum dapat diverifikasi lewat screenshot aktual.
- Screenshot yang tersedia berukuran 720×1600 piksel. CSS viewport/DPR yang tepat belum diketahui, sehingga tidak dapat dianggap sebagai bukti terpisah untuk 360/390/430 CSS px.
- Pengujian visual Member dan Admin yang terautentikasi pada 360/390/430 CSS px dan desktop belum lengkap. Khusus halaman Admin, bukti render setelah login belum tersedia; kredensial produksi tidak digunakan.
- Logo header sudah diperbaiki pada CSS, tetapi crop/contain hasil akhir masih perlu bukti render.

### Keputusan status
- PR #10 tetap Draft dan belum merged.
- Stage 1 belum dinyatakan lulus karena visual acceptance gate Member/Admin dan seluruh breakpoint belum tertutup, walaupun CI sudah lulus.
- Stage 2 belum dimulai sesuai ketentuan v1.1: pekerjaan engine/kontrak tidak boleh mendahului persetujuan visual Stage 1.


## 11. Perbaikan mobile QA setelah bukti Android — 10 Desember 2026

Perubahan source pada revisi ini:
- Header global memakai aset resmi logo wide dengan `object-fit: contain`, rasio aset dipertahankan, dan lebar dibatasi agar tidak memotong wordmark pada layar ponsel.
- Halaman Hasil memiliki kartu ringkasan per kontrak untuk layar ponsel. Tabel lengkap tetap tersedia pada layar lebar.
- Halaman prototype Member diberi gutter samping yang konsisten agar heading dan panel tidak menempel pada tepi layar.
- Tabel Ringkasan & Konfirmasi Rise/Fall membungkus teks Policy pada layar ponsel, bukan memaksa satu baris lebar.
- Label pair dan satuan harga referensi mengikuti provider market yang dipakai: Kraken menampilkan USD, Binance menampilkan USDT. Ini hanya label market reference, bukan perubahan aturan outcome.

Batas perubahan:
- Tidak mengubah endpoint order, wallet, saldo, ledger, settlement, pembayaran, skema/data D1, Worker binding, maupun konfigurasi domain.
- Rise/Fall dan Winrate Control tetap nonaktif sesuai Tahap 1.
- Hasil masih data contoh; kartu mobile tidak menambahkan data transaksi atau API baru.

Verifikasi render authenticated sesudah deployment belum dilakukan melalui sesi Android pemilik proyek. Karena itu screenshot baru dari perangkat tetap menjadi bukti akhir untuk memastikan crop logo, pemenggalan teks, dan area aman navigasi sudah sesuai pada ukuran viewport perangkat.


## 12. Audit akses dan tampilan Admin Portal — 10 Desember 2026

Fakta source dan produksi:
- Route publik Admin `/admin/login` dan `/admin` sudah terdaftar pada Worker. Route tersebut mengirim APP_HTML dan menjalankan portal Admin terpisah.
- Dashboard operasional Admin sudah tersedia melalui `adminView()`, dengan panel anggota, monitor kontrak, Winrate Control, Winrate Analytics, Market Data, Risk, Audit Log, serta panel operasional lain.
- Autentikasi memakai endpoint `POST /api/admin/login`, sesi cookie khusus `biner_admin_session`, dan pembatasan role `admin` pada endpoint Admin.
- Cloudflare Worker saat audit hanya menampilkan Secret `GOOGLE_CLIENT_ID` dan `GOOGLE_CLIENT_SECRET`; Secret `ADMIN_USERNAME` dan `ADMIN_PASSWORD` belum ada.
- Query D1 produksi menemukan belum ada row ber-role `admin` atau `owner`. Akun kontrol dibuat oleh aplikasi saat login pertama yang berhasil.
- Halaman `/admin/login` berhasil dirender di produksi pada viewport ponsel 360 px. Render menunjukkan form tersedia, tetapi desain awal memakai panel putih yang tidak konsisten dengan sistem visual navy v1.1.

Perbaikan source:
- Admin/Owner control login memakai logo dark resmi BINER.
- Panel login memakai navy metalik, teks cyan, aksen tombol oranye, dan responsivitas mobile sesuai design token v1.1.
- Ditambahkan tautan kembali ke halaman utama.

Batas operasional:
- `ADMIN_USERNAME` berhasil tersimpan pada Cloudflare Worker Secrets dengan nama login `bineradmin`. `ADMIN_PASSWORD` belum berhasil disimpan karena penulisan nilai password ditolak oleh pemeriksaan keamanan alat. Tidak ada password produksi yang dibaca atau direkayasa dari konfigurasi yang sudah ada.
- Karena Secret Admin belum tersedia, login Admin produksi dan dashboard sesudah autentikasi belum dapat diuji. Admin page tersedia; akun produksi aktif belum tersedia.


## 13. Penyelesaian UI terautentikasi Tahap 1 — 10 Desember 2026

### Perubahan Admin setelah login
PR #14, `BINER Stage 1: complete authenticated Member and Admin UI`, telah digabung ke `main` pada commit `952376b941b375f81610318be745192129b19b94`.

- Dashboard Admin menampilkan ringkasan simulator, status policy pratinjau, batch, kontrak aktif/selesai, dan pemisahan tegas dari operasional wallet akun lama.
- Navigasi utama Admin dipusatkan pada Ringkasan, Anggota, Monitor Kontrak, dan Winrate Control. Deposit, withdrawal, trading, wallet adjustment, rekening, undangan, MOU, dan konfigurasi sekunder tetap berada di menu Lainnya.
- Winrate Analytics membedakan target policy dengan winrate aktual dan menyajikan perbandingan contoh menurut periode, instrumen, serta durasi.
- Monitor Kontrak menampilkan Contract ID, instrumen, durasi, Batch ID, Policy Version, status, dan hasil.
- Risk Management menampilkan rancangan batas eksposur, nilai dan jumlah kontrak aktif, cooldown, durasi sesi, scope, serta auto-pause.
- Audit Log menampilkan waktu, Admin, tindakan, scope, nilai sebelum/sesudah, alasan, dan Policy Version.
- Satuan Ukuran Batch diperjelas sebagai jumlah kontrak. Pratinjau menampilkan jumlah menang hasil pembulatan terdekat dan jumlah kalah sebagai sisa batch.

Seluruh angka, filter Analytics, monitor, risk, dan log pada UI Tahap 1 tetap merupakan fixture/contoh. Winrate Control belum tersimpan, belum mengubah outcome, dan tombol Simpan/Aktifkan/Jeda tetap nonaktif. Tidak ada perubahan API transaksi, wallet, saldo, ledger, settlement, callback pembayaran, skema/data D1, binding, atau kredensial.

### Validasi source dan batas publik
- GitHub Actions PR #14, run #262 `48486635523`: source packing sukses, validasi sintaks sukses, **342/342 tes lulus**, 0 gagal, 0 skipped.
- Tiga file publik/infrastruktur dibandingkan langsung dengan `main` sebelum merge dan identik: `src/public-shell.js`, `src/legal-pages.js`, dan `src/index.js`.
- Pada `src/ui.js`, fungsi `publicLandingView()`, `authView()`, serta seluruh stylesheet aplikasi sebelum blok baru Admin identik dengan baseline `main`.
- File yang berubah pada PR #14: `src/ui.js`, `tests/stage1-visual-first.test.mjs`, dan `tests/trade-ui-regression.test.mjs`.
- Tidak ada perubahan landing, Login/Registrasi, Privacy Policy, Terms, Google OAuth, maupun layout/header/footer publik.

### Status deployment dan gerbang visual
- Merge PR #14 berhasil. Pada pemeriksaan Cloudflare setelah merge, deployment Worker terbaru masih deployment `ea5518c6-1fd3-4d0a-a7dd-1263ff219c4a`, version `53345b9c-0c19-4436-88d9-59976cab870f` (version 43, traffic 100%). Belum ada bukti versi baru pasca-merge pada saat pencatatan.
- Binding `DB` tetap memakai D1 existing `biner-db`. Tidak ada D1 write atau migration.
- Visual Member terautentikasi pada perangkat pemilik dan visual Admin terautentikasi pada viewport 360/390/430 px serta desktop belum seluruhnya dibuktikan. Screenshot simulasi/test fixture bukan bukti login produksi.
- Secret `ADMIN_PASSWORD` masih belum terpasang pada Worker ketika audit sebelumnya dilakukan; kredensial produksi tidak dibaca atau dibuat selama pekerjaan ini.
- Tahap 1 belum boleh dinyatakan final diterima dan Tahap 2 tetap belum dimulai sampai deployment pasca-merge dan gerbang visual Member/Admin terautentikasi dapat dibuktikan.


## 14. Rekonsiliasi fixture Member, Results, Profit, dan Dompet — 10 Desember 2026

### Temuan audit
- Home menampilkan saldo virtual Rp12.500.000 dan P/L hari ini +Rp84.500, sementara fixture Dashboard Profit menghasilkan P/L hari ini +Rp17.500 dan P/L 30 hari +Rp197.500.
- Dompet Simulasi menampilkan saldo tersedia/tertahan yang tidak konsisten dengan total, dan saldo akhir tabel aktivitas tidak sama dengan ringkasan dompet.
- Referensi `DEMO-OPEN-001` dan `DEMO-OPEN-002` sebelumnya dipakai sekaligus sebagai kontrak aktif pada halaman Kontrak Aktif dan hasil selesai pada Home. Identitas contoh tersebut saling bertentangan.

### Perbaikan pada PR #19
- Perhitungan ringkasan fixture lokal disatukan untuk Home, Dashboard Profit, dan Dompet Simulasi.
- Fixture saat ini: alokasi awal Rp12.500.000; P/L hari ini +Rp17.500; P/L 30 hari +Rp197.500; total virtual Rp12.697.500; nilai tertahan dua kontrak aktif Rp75.000; saldo tersedia Rp12.622.500.
- Hasil selesai memakai referensi `REF-DEMO-001/002`; kontrak aktif tetap memakai `DEMO-OPEN-001/002`.
- Waktu hasil fixture dibuat relatif terhadap waktu halaman dibuka agar label hari ini tidak tertinggal tanggal tetap.
- Tabel dompet menyebut saldo tersedia dan merekonsiliasi alokasi awal, hasil kontrak selesai, hasil agregat 30 hari, dan dua reservasi kontrak aktif.

### Batas dan validasi
- Perubahan hanya menyentuh `src/ui.js`, `tests/stage1-visual-first.test.mjs`, dan dokumen audit ini.
- Seluruh angka tetap fixture lokal; tidak ada pemanggilan API baru atau penulisan ke wallet, ledger, kontrak, settlement, D1, callback pembayaran, atau konfigurasi Worker.
- GitHub Actions PR #19 run #279: source packaging sukses, `npm run check` sukses, **348/348 tes lulus**, 0 gagal.
- Deployment produksi dilewati karena perubahan masih berada pada pull request. Worker produksi tetap pada deployment yang telah ada; PR #19 belum mengubah produksi.

### Gerbang Stage 1 yang masih terbuka
- Secret Cloudflare `ADMIN_PASSWORD` belum terpasang. Daftar Secret hanya memperlihatkan `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, dan `GOOGLE_CLIENT_SECRET`.
- Query D1 produksi bersifat read-only: 3 user, 0 admin/owner, 0 ledger, 0 positions, 0 deposit request, 0 withdrawal request, dan 22 migration tercatat.
- Screenshot Member dan Admin setelah autentikasi pada viewport 360/390/430 CSS px serta desktop masih belum terbukti. Karena itu Stage 1 belum dinyatakan lulus dan Tahap 2 belum dimulai.


## 15. Validasi input Winrate Control — 10 Desember 2026

### Temuan dan perbaikan
- Input ukuran batch sebelumnya hanya memiliki batas HTML min/max; nilai kosong, pecahan, nol, negatif, atau lebih dari 10.000 dapat tetap menghasilkan pratinjau yang diam-diam dibatasi ke angka lain.
- Rentang waktu WIB sebelumnya diformat untuk tampilan tetapi belum divalidasi sebagai tanggal kalender yang sah atau memastikan waktu selesai tidak mendahului waktu mulai.
- Input batch dan rentang waktu kini memiliki validasi lokal: batch wajib bilangan bulat 1–10.000; tanggal/waktu diperiksa sebagai WIB (UTC+7), termasuk tanggal kalender dan urutan rentang.
- Saat input tidak valid, preview menang/kalah menampilkan tanda pisah, field ditandai aria-invalid, dan pesan validasi diumumkan melalui status live region. Preview dihitung kembali setelah nilai valid.
- Mode probabilitas/kuota, pembulatan kuota, dan status nonaktif Tahap 1 tetap tidak berubah.

### Batas dan pengujian
- Perubahan hanya pada src/ui.js, tests/stage1-visual-first.test.mjs, dan dokumen audit ini.
- Fungsi pratinjau tetap lokal, tidak memanggil API, tidak menulis ke D1, dan tidak mengaktifkan outcome engine.
- Tes baru menjalankan fungsi preview dengan DOM stub untuk kasus batch tidak valid, batch valid 100 kontrak, dan rentang tanggal terbalik.
- Tidak ada perubahan halaman publik, endpoint, Worker configuration, migrasi, saldo, ledger, kontrak, settlement, atau data produksi.
- Gerbang screenshot Member/Admin terautentikasi tetap terbuka sampai kredensial Admin produksi tersedia dan render 360/390/430 CSS px serta desktop dapat diverifikasi.


## 16. Diagnostik konfigurasi login Admin — 10 Desember 2026

### Temuan terverifikasi
- Daftar Cloudflare Worker Secrets menampilkan nama `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, dan `GOOGLE_CLIENT_SECRET`; pasangan `ADMIN_PASSWORD` dan pasangan alternatif `ADMIN_USERNAME2/ADMIN_PASSWORD2` tidak tercatat.
- Query read-only D1 `biner-db` menemukan 3 akun `user/ACTIVE` dan tidak menemukan role Admin atau Owner. Tabel `ledger`, `positions`, `deposit_requests`, dan `withdrawal_requests` masing-masing berisi 0 baris. `d1_migrations` mencatat 22 migrasi sampai `0022_dipay_qris_invoices.sql`.
- Sebelum perbaikan, jika tidak ada pasangan kredensial Admin lengkap dan tidak ada akun Admin terkelola, `controlLogin()` tetap mengembalikan `401 INVALID_CREDENTIALS` serta mencatat percobaan login gagal. Respons itu menyamarkan masalah konfigurasi sebagai kesalahan password dan dapat memicu rate limit yang tidak perlu.

### Perbaikan
- Login Admin kini mengembalikan `503 CONTROL_LOGIN_NOT_CONFIGURED` dengan nama secret yang harus dilengkapi bila tidak ada pasangan kredensial lengkap dan tidak ada akun Admin terkelola.
- Jalur login Admin terkelola yang sudah ada tetap diperiksa terlebih dahulu; akun aktif dengan password hash valid masih dapat masuk meskipun pasangan secret bootstrap tidak digunakan.
- Kesalahan konfigurasi tidak lagi dihitung sebagai percobaan password gagal.
- Notice pada portal kontrol menjadi live region `role=status` agar pesan konfigurasi dapat diumumkan pembaca layar. Perubahan ini hanya berlaku pada portal Admin/Owner; konten dan layout publik sebelum login tidak berubah.

### Validasi dan batas
- Tes runtime khusus mencakup konfigurasi Admin yang hilang (503 tanpa rate-limit), kredensial terkonfigurasi yang salah (401 dengan rate-limit), dan akun Admin terkelola aktif (login tetap diizinkan).
- Tidak ada perubahan route transaksi, migrasi, binding, atau konfigurasi Worker.
- Seluruh pemeriksaan D1 bersifat read-only; tidak ada perubahan saldo, ledger, kontrak, settlement, atau data produksi.
- Screenshot halaman setelah autentikasi tetap menjadi gerbang visual terpisah. Tahap 1 belum dinyatakan selesai dan Tahap 2 belum dimulai.

## 17. Kelengkapan scope pada riwayat Winrate Control — 10 Desember 2026

### Temuan dan perbaikan
- Tabel Riwayat Perubahan pada panel Winrate Control sudah menampilkan waktu, Admin, nilai sebelum/sesudah, alasan, dan versi kebijakan, tetapi belum menampilkan scope perubahan.
- Kolom Scope ditambahkan dengan contoh cakupan eksplisit: simulator, semua instrumen, semua durasi.
- Tes regresi memastikan scope muncul pada tabel riwayat Winrate Control, bukan hanya pada Audit Log umum.

### Batas perubahan
- Perubahan hanya menyentuh markup src/ui.js, tes tests/stage1-visual-first.test.mjs, dan dokumen audit ini.
- Tidak ada API, penyimpanan policy, outcome engine, endpoint, migration, konfigurasi Worker, halaman publik, saldo, ledger, kontrak, settlement, atau data produksi yang diubah.
- Perbaikan ini melengkapi tampilan audit Tahap 1; semua aksi Winrate Control tetap nonaktif dan lokal.

## 18. Sinkronisasi waktu tabel Results desktop — 10 Desember 2026

### Temuan dan perbaikan
- Kartu Results mobile menggunakan timestamp fixture relatif terhadap waktu halaman dibuka dan diformat dalam zona `Asia/Jakarta`.
- Tabel Results desktop masih memakai tiga timestamp literal tanggal 9 Desember 2026. Akibatnya, satu referensi kontrak yang sama dapat menampilkan waktu berbeda antara mobile dan desktop serta menjadi usang pada hari berikutnya.
- Tabel desktop sekarang dirender dari array `rows` yang sama dengan kartu mobile. Referensi, waktu WIB, instrumen, arah, nilai, harga referensi, durasi, payout, hasil, dan status berasal dari satu fixture.
- Pengujian regresi merender fungsi Results dengan timestamp WIB deterministik dan memastikan setiap timestamp/referensi muncul tepat dua kali: satu di layout mobile dan satu di layout desktop.

### Batas dan validasi
- Perubahan hanya pada `src/ui.js`, `tests/stage1-visual-first.test.mjs`, dan dokumen audit ini.
- Data tetap fixture lokal berlabel DATA CONTOH. Tidak ada pemanggilan API, perubahan route, halaman publik, endpoint, Worker binding, migrasi, saldo, ledger, kontrak, settlement, atau data produksi.
- Validasi penuh dilakukan melalui workflow CI PR sebelum merge. Deployment produksi hanya dilakukan setelah seluruh tes lulus.

## 19. Sinkronisasi konfigurasi Admin dan deployment — 10 Desember 2026

### Verifikasi terbaru
- Repository `main` berada pada commit `c4084fb91c08f4601af4ab7a5547d11eaeb78db1`.
- Perbandingan dari commit PR #14 (`952376b941b375f81610318be745192129b19b94`) ke `main` menunjukkan 12 commit lanjutan. File yang berubah hanya `.github/workflows/deploy.yml`, `docs/STAGE1_VISUAL_FIRST_AUDIT.md`, `src/index.js`, `src/ui.js`, dan dua file tes. `src/public-shell.js` dan `src/legal-pages.js` tidak berubah pada rentang tersebut.
- GitHub Actions run #294 (`48557601575`) pada branch `main` menyelesaikan job validasi dan deployment dengan status sukses. Log tes mencatat **356 lulus, 0 gagal, 0 dibatalkan, dan 0 dilewati**.
- Cloudflare Worker `biner` memiliki deployment aktif `e2f9fa99-eae8-416e-a573-e3b431582a20`; versi `56` (`b5b1de9c-77f3-4368-a94f-40c9db4ddbed`) menerima 100% traffic.
- Catatan versi Cloudflare menyebut perubahan `Add secret: ADMIN_PASSWORD`. Daftar binding Secret kini memuat `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, dan `GOOGLE_CLIENT_SECRET`. Nilai secret tidak dibaca.
- Binding `DB` masih menunjuk ke D1 existing `biner-db` dengan UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Domain `biner.my.id` tetap terpasang pada Worker yang sama.
- Tidak ada pull request terbuka saat verifikasi ini.

### Batas pembuktian
- Keberadaan nama Secret dan deployment aktif sudah terverifikasi; kebenaran nilai password, keberhasilan login pertama, pembuatan akun Admin di D1, dan sesi dashboard setelah autentikasi **belum diketahui** karena nilai password tidak dibaca dan sesi login produksi belum dijalankan.
- Pengujian visual terautentikasi Member/Admin pada 360/390/430 CSS px dan desktop masih menjadi gerbang penerimaan.
- Perbandingan source menunjukkan file public shell dan legal tidak berubah sejak PR #14. Perubahan UI lanjutan tetap berfokus pada Member/Admin; hasil render publik tetap perlu regresi visual setelah deployment.
- Tidak ada perubahan D1, saldo, wallet, ledger, kontrak, settlement, endpoint transaksi, atau callback pembayaran dalam audit sinkronisasi ini.

### Status keputusan
- Konfigurasi awal Admin tidak lagi terhalang oleh Secret `ADMIN_PASSWORD` yang hilang.
- Tahap 1 **belum dinyatakan final diterima** sampai login Admin dan pemeriksaan visual authenticated Member/Admin dibuktikan pada perangkat serta breakpoint yang ditentukan.
- Tahap 2 tetap belum dimulai.

## 20. Bukti visual Admin setelah login — 10 Desember 2026

### Bukti yang diterima
Pemilik proyek mengirim empat screenshot Android untuk Dashboard Admin, bagian operasional akun lama, Winrate Control, dan menu Lainnya. Berkas gambar berukuran 686 × 1536 piksel; CSS viewport dan device-pixel ratio perangkat tidak tercantum.

### Hasil pemeriksaan visual
- Dashboard Admin berhasil dibuka setelah autentikasi. Header BINER, judul Dashboard Admin, notifikasi transaksi, ringkasan simulator, dan navigasi bawah terlihat.
- Ringkasan simulator menandai metrik 190 kontrak selesai, winrate aktual 63,2% (120 menang/70 kalah), batch berjalan, dan kontrak aktif sebagai `DATA CONTOH`. Policy strip menyebut `NONAKTIF`.
- Bagian `OPERASIONAL AKUN LAMA` dipisahkan dari ringkasan simulator melalui label dan keterangan yang jelas. Kartu deposit, penarikan, pengguna, dan daftar transaksi lama ditampilkan pada bagian terpisah; tidak dicampur ke metrik simulator.
- Tabel transaksi menunggu memiliki area gulir horizontal di dalam pembungkus tabel. Kolom di sisi kanan belum terlihat tanpa menggeser tabel; screenshot tidak menunjukkan bukti horizontal overflow pada keseluruhan halaman.
- Winrate Control menampilkan label `PROTOTYPE`, disclosure batas operasional simulator virtual, target 60%, mode `Probabilitas agregat`, dan status `BELUM TERSIMPAN`. Ini konsisten dengan batas Tahap 1: pratinjau lokal, bukan policy aktif.
- Menu `Lainnya` berhasil terbuka. Menu memperlihatkan modul operasional lama dan modul sekunder seperti Pengaturan Kontrak, Winrate Analytics, Risk Management, Payout Configuration, Market Data, Audit Log, dan System Settings.
- Logo di header dan navigasi bawah tampak terbaca pada screenshot yang diberikan. Tidak terlihat pemotongan logo atau kontrol utama pada empat tangkapan layar tersebut.

### Verifikasi data autentikasi dan database
- Setelah bukti login diberikan, query D1 read-only menemukan 1 akun `admin/ACTIVE` dan 3 akun `user/ACTIVE`; total empat akun konsisten dengan kartu Pengguna pada screenshot.
- Tabel `d1_migrations` tetap mencatat 22 migrasi.
- Query hanya membaca data. Tidak ada saldo, wallet, ledger, kontrak, settlement, maupun data produksi yang ditulis.

### Status gerbang visual
- **Admin authenticated:** bukti visual tersedia pada satu konfigurasi Android.
- **Winrate Control:** struktur dan disclosure utama terlihat; seluruh field bagian bawah serta alur interaksi tidak dibuktikan hanya dari screenshot.
- **Breakpoint:** ukuran gambar 686 × 1536 bukan bukti ukuran CSS viewport 360/390/430 karena DPR tidak diketahui.
- **Member authenticated:** screenshot Home, Trading, Results, Profit, Wallet simulasi, dan Profile setelah login belum diterima pada pemeriksaan ini.
- **Desktop:** bukti tampilan Admin dan Member desktop belum tersedia.

### Keputusan
- Hambatan akun Admin sebelumnya telah teratasi: Secret `ADMIN_PASSWORD` dan `ADMIN_USERNAME` terdaftar, login Admin terbukti berhasil melalui screenshot, dan D1 mencatat satu akun Admin aktif.
- Bukti ini menutup gerbang akses Admin dan memberi bukti visual mobile awal untuk Dashboard/Admin Winrate Control.
- Tahap 1 **belum dinyatakan final diterima** sampai visual Member setelah login, breakpoint CSS 360/390/430, dan desktop tervalidasi. Tahap 2 belum dimulai.

## 21. Konsistensi kalender Dashboard Profit dengan WIB — 10 Desember 2026

### Temuan
- Filter Dashboard Profit sebelumnya menghitung awal hari dan tanggal fixture harian memakai zona waktu lokal perangkat (getFullYear, getMonth, getDate).
- Label waktu hasil sudah diformat memakai Asia/Jakarta. Pada perangkat yang zona waktunya bukan WIB, batas filter dan label dapat berbeda hari sehingga baris contoh masuk ke periode yang keliru.
- Filter periode tidak menerima waktu acuan sebagai parameter, sehingga perilaku lintas-zona sulit diuji secara deterministik.

### Perbaikan pada branch fix/profit-calendar-wib-v11
- Menambahkan helper kalender profitWibDate yang membaca komponen tanggal melalui Intl.DateTimeFormat dengan timeZone Asia/Jakarta.
- Fixture harian dibuat pada pukul 12.00 WIB dan batas periode dihitung dari pukul 00.00 WIB.
- profitFilteredRows menerima parameter waktu opsional agar pengujian periode dapat memakai waktu acuan deterministik.
- Filter Hari Ini, 7 Hari, dan 30 Hari kini menggunakan kalender WIB yang sama dengan label waktu tabel.

### Tes dan batas perubahan
- Tes baru mensimulasikan perangkat dengan kalender lokal UTC ketika tanggal WIB sudah berganti, lalu memverifikasi fixture dan hasil filter Hari Ini tetap mengikuti WIB.
- File yang diubah: src/ui.js, tests/stage1-visual-first.test.mjs, dan dokumen audit ini.
- Perubahan terbatas pada perhitungan fixture lokal Dashboard Profit. Tidak ada API, route, halaman publik, wallet, saldo, ledger, kontrak, settlement, callback pembayaran, migrasi, binding, atau konfigurasi Worker yang diubah.
- PR #25 digabung ke main melalui commit `022e99784627347c83dfc2675f3d5427bcd745b4`.
- GitHub Actions #299 (`48568298454`) pada branch PR dan #300 (`48568432413`) pada main sama-sama lulus: `npm run check`, 357/357 tes, 0 gagal, 0 dilewati. Job deployment pada run #300 berhasil.
- Cloudflare Worker `biner` versi 59 (`702897f7-67ca-4476-be7e-e17a01701622`) menerima 100% trafik melalui deployment `457bf373-c385-4609-96e1-7a167f714824`.
- Tahap 1 tetap terbuka sampai seluruh bukti visual Member/Admin pada 360/390/430 CSS px dan desktop tervalidasi.


## 22. Paritas navigasi Member dengan mockup visual pemilik — 10 Desember 2026

### Temuan
- Shell Member pada branch main masih menampilkan empat tujuan: Home, Hasil, Trading, dan Profile.
- Mockup visual yang disetujui menunjukkan lima tujuan berurutan: Beranda, Trading, Riwayat, Dompet, dan Profil.
- Route sim-wallet sebelumnya hanya menandai tab Profile, sehingga Dompet Simulasi belum menjadi tujuan utama pada bottom navigation.

### Implementasi
- Bottom navigation Member menjadi lima tab sesuai urutan mockup: Beranda, Trading, Riwayat, Dompet, Profil.
- Tab Dompet langsung membuka route sim-wallet, bukan wallet akun lama.
- Pemetaan tab aktif menandai Dompet Simulasi sebagai tujuan tersendiri.
- Grid bottom navigation berubah menjadi lima kolom dengan min-width 0; menu akun lama tetap terpisah.
- Halaman publik, API, autentikasi, Admin, Owner, dan route wallet lama tidak diubah.

### Validasi dan batas
- Tes navigasi, Stage 1, dan shared-shell regression diperbarui untuk mengunci lima tujuan, urutan mockup, grid lima kolom, serta pemetaan route Dompet Simulasi. CI pertama menemukan satu assertion lama yang masih mengunci empat tab; assertion tersebut diperbarui.
- Screenshot browser pada sesi Member terautentikasi untuk 360, 390, 430 CSS px dan desktop tetap menjadi bukti QA terpisah; perubahan ini belum menutup gerbang visual Tahap 1.
- Tidak ada pemanggilan API transaksi, migrasi D1, atau penulisan data.

## 23. Rekonsiliasi navigasi Member dengan revisi mode Koin internal — 10 Desember 2026

### Acuan dan keputusan

Audit Library menemukan dokumen pemilik yang lebih baru di folder /biner: README.md, panduan.md, dan pelengkp.md. README tersebut menetapkan alur Member mode permainan/Koin internal dan menyatakan acuan teknis v1.1 tetap berlaku sepanjang tidak bertentangan. Untuk navigasi Member, revisi terbaru menetapkan empat tab primer: Beranda, Log, Arena, dan Profil. Ronde Berjalan, Statistik & Performa, Tas Koin, Notifikasi, serta Pusat Bantuan adalah halaman sekunder dan tidak menandai tab bawah. Halaman publik yang telah disetujui tetap berada di luar lingkup perubahan.

### Temuan source sebelum perbaikan

- src/ui.js pada main 7abeea349759ae9c20bc9e596709da10c96485e6 masih menampilkan lima tab Member: Beranda, Trading, Riwayat, Dompet, Profil.
- memberNavTarget() menandai Tas Koin sebagai tab primer dan memetakan beberapa halaman sekunder ke Profil.
- Override CSS Member masih memakai lima kolom.
- Drawer Member masih menampilkan tautan modul trading lama dan riwayat wallet lama.
- Halaman inbox masih memakai judul Pesan, sedangkan revisi terbaru menyebut Notifikasi.

### Implementasi pada branch fix/member-four-tab-secondary-navigation

- Bottom navigation diubah menjadi empat tab primer: home, results, trade, profile, dengan label Beranda, Log, Arena, Profil.
- memberNavTarget() hanya menandai empat halaman primer; contracts, profit, sim-wallet, messages, dan help tidak menandai tab bawah. account-settings tetap berada di bawah Profil.
- Ditambahkan memberNavigate(), memberBack(), memberBackControl(), dan stack riwayat halaman sekunder dengan batas 12 entri.
- Halaman Ronde Berjalan, Statistik & Performa, Tas Koin, Pusat Bantuan, dan Notifikasi memperoleh kontrol Kembali.
- Drawer Member menampilkan sembilan destinasi sesuai revisi terbaru dan tidak lagi menampilkan tautan legacy-trade atau transactions.
- Label inbox diubah menjadi Notifikasi.
- Override grid bottom navigation diselaraskan ke empat kolom.

### File yang diubah

- src/ui.js
- tests/user-navigation.test.mjs
- tests/stage1-visual-first.test.mjs
- tests/trade-ui-regression.test.mjs

### Batas perubahan dan audit data

Tidak ada perubahan pada halaman publik, src/index.js, API, migration, skema D1, atau data produksi. Tidak ada saldo, ledger, kontrak, posisi, atau settlement yang dibuat/diubah. Pemeriksaan D1 read-only pada 10 Desember 2026 menunjukkan 1 Admin aktif, 3 User aktif, belum ada Owner, 18 wallet row (BTC, ETH, HT, IDR, TEST, USDT), 0 ledger entry, 0 posisi, 0 deposit, 0 withdrawal, dan 22 migrasi; seluruh query mencatat rows_written: 0.

Cloudflare API menunjukkan Worker biner masih pada Version ID e576337e-452e-4f13-826e-2ce020753ef9, deployment ee1f13e9-4365-4e99-905f-4da8d95828f5, 100% trafik. Secret ADMIN_PASSWORD dan ADMIN_USERNAME tersedia. Health endpoint tidak berhasil diakses ulang pada eksekusi ini, sehingga status health HTTP tidak diklaim sebagai hasil baru.

### Status dan pekerjaan tersisa

Validasi CI untuk branch ini menunggu hasil pull request. Screenshot browser halaman Member/Admin setelah autentikasi belum diambil pada viewport CSS 360, 390, 430, dan desktop. Konten halaman Member yang lebih dalam masih memuat istilah Rise/Fall, IDR, serta fixture lama; halaman Profil juga masih memuat panel wallet lama. Migrasi konten ke mode Koin internal dan audit route/API lama merupakan pekerjaan terpisah yang belum selesai. Admin/Owner visual acceptance juga belum ditutup. Tahap 2 belum dimulai.


## 24. Member Koin visual-first migration — 11 Desember 2026

### Acuan dan batas yang diverifikasi
- Paket teknis `BINER_ACUAN_IMPLEMENTASI_v1.1.zip` tercatat di Library, tetapi file MD teknis di dalamnya tidak dapat dibaca atau dimaterialisasi pada eksekusi ini. Audit ini tidak mengklaim telah membaca ulang seluruh teks paket tersebut.
- Dokumen Member revisi yang dapat ditelusuri melalui Library menetapkan sembilan layar Member, empat tab utama, lima halaman sekunder dengan tombol kembali, istilah Koin internal, empty state tanpa angka contoh, dan layout mobile-first.
- README revisi terbaru menempatkan acuan teknis v1.1 sebagai gerbang fase, `pelengkp.md` sebagai referensi tata letak/istilah, dan `panduan.md` sebagai batas closed-loop non-tunai.
- Konflik Top Up: `pelengkp.md` menyebut kontrol Top Up, sedangkan `panduan.md` melarang top-up tunai dan README revisi menunda Top Up, invoice, provider pembayaran, dan konversi Rupiah. Implementasi mengikuti README/panduan: tidak ada alur Top Up atau pembayaran.

### Baseline produksi sebelum perubahan
- Repository `main`: `36a4188966d2a7042a33c585dc51ba9c987862e4`.
- Worker `biner`: deployment `3e152131-5548-4ec5-9d4a-3fe01980f766`, version `9f3114ef-2d43-402a-910a-ea960efba487`, trafik 100%.
- Secret names tersedia: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- D1 `biner-db`: Cloudflare API melaporkan 19 tabel aplikasi; `sqlite_master` memuat 21 entri termasuk tabel internal `_cf_KV` dan `sqlite_sequence`. Tidak ada tabel bernama Koin/coin/round/game.
- Pengguna aktif: 1 Admin, 3 Member, 0 Owner. Wallet legacy: 18 baris. Ledger: 0. Positions: 0. Deposit: 0. Withdrawal: 0. Notifikasi: 0. Migrasi: 22.
- API legacy `/api/deposits`, `/api/withdrawals`, dan `/api/trading/open` masih ada di Worker dan berada di balik sesi Member. Provider Dipay pada health/config sebelumnya berstatus `NOT_CONFIGURED`. UI Koin baru tidak memanggil endpoint tersebut; isolasi/penonaktifan endpoint legacy harus diputuskan pada tahap backend/risk yang tepat sebelum beta.
- `src/index.js` tidak memuat implementasi server-side Winrate/Outcome Engine Koin. Winrate Control Admin tetap prototype visual dan tidak dihubungkan ke API.

### Temuan dan implementasi
- Source Member lama masih merender halaman trading Rise/Fall, IDR/P&L/Profit, dan wallet legacy.
- Route `arena` ditambahkan sebagai route Koin terpisah. Route Member lama `trade` diarahkan ke `arena` agar tidak memanggil loader market/trading legacy.
- Sembilan layar Koin dipetakan hanya untuk sesi Member: Home, Arena, Ronde Berjalan, Log Ronde, Statistik & Performa, Tas Koin, Profil & Pengaturan, Notifikasi, dan Pusat Bantuan.
- Navigasi bawah: Beranda, Log, Arena, Profil. Halaman sekunder memakai tombol kembali; tab utama tidak salah aktif.
- Ditambahkan disclosure Koin internal closed-loop non-tunai, nilai kosong `—` saat data Koin belum ada, pencarian grafik, filter log/statistik/notifikasi, pratinjau lokal, empty states, dan konfirmasi logout.
- Pratinjau/seleksi hanya state lokal. Tombol konfirmasi mulai ronde tetap nonaktif; tidak ada API Koin, saldo, ledger, kontrak, atau settlement baru.
- Profil tidak menampilkan panel wallet/bank legacy; kontak email dimasking. Perangkat/Sesi dan Verifikasi tetap berstatus belum tersedia.
- CSS baru memakai namespace `.biner-koin-*` dan breakpoint 360, 390, 391–430, serta desktop. Tidak ada perubahan markup halaman publik, file legal, `src/index.js`, `wrangler.jsonc`, atau migrasi.
- Admin/Owner Console tidak diubah pada pekerjaan ini.

### Audit delapan aspek
| Aspek | Hasil |
|---|---|
| Urutan fase/acuan | PASS untuk tetap di visual-first; gerbang belum ditutup |
| Route dan navigasi | PASS secara source dan tes |
| Design tokens/komponen | PASS untuk komponen baru; audit seluruh sistem masih berjalan |
| Duplikasi/konflik CSS | PARTIAL; CSS baru scoped, audit cascade global belum selesai |
| Responsivitas | PARTIAL; breakpoint tersedia, screenshot autentikasi belum diperoleh |
| Fungsi/regresi | Menunggu CI untuk commit ini |
| Keamanan/disclosure | PASS untuk batas UI Koin; API legacy uang tetap menjadi risiko sebelum beta |
| Integritas data/deployment | Baseline read-only; tidak ada query tulis atau migrasi |

### Gerbang dan pekerjaan tersisa
- Stage 0 belum lulus: belum ada skema/endpoint Koin, spesifikasi state outcome/error final, uji isolasi dua akun Koin, dan verifikasi penuh penonaktifan endpoint uang legacy.
- Stage 1 belum dinyatakan lulus: screenshot Member/Admin pada 360, 390, 430 CSS px dan desktop setelah autentikasi belum tersedia; Owner account tidak ada untuk validasi Owner Console.
- Tahap 2 belum dimulai. Kontrak ronde, outcome server-side, saldo Koin, ledger, dan backend tetap ditahan.
- Perubahan kali ini tidak mengubah saldo, ledger, positions/kontrak, settlement, deposit/withdrawal, migrasi, atau data produksi.


## 25. Revalidasi source, deployment, dan disclosure — 11 Desember 2026

- `main` pada awal eksekusi: `36a4188966d2a7042a33c585dc51ba9c987862e4`. PR #29 berada pada branch `fix/member-koin-visual-first-2026-12-11`; validasi GitHub Actions #313 lulus dan job deploy berstatus skipped karena event pull request.
- Worker `biner`: Version 62, Version ID `9f3114ef-2d43-402a-910e-aea960efba487`, deployment `3e152131-5548-4ec5-9d4a-3fe01980f766`, 100% trafik. D1 binding tetap `biner-db`.
- Cloudflare D1 API melaporkan 19 tabel aplikasi; `sqlite_master` berisi 21 entri termasuk `_cf_KV` dan `sqlite_sequence`. Migrasi 22; 1 Admin aktif, 3 Member aktif, 0 Owner; 18 wallet legacy (BTC, ETH, HT, IDR, TEST, USDT) seluruh saldo nol; 0 ledger, 0 positions, 0 deposit, 0 withdrawal, 0 notifikasi. Seluruh query read-only mencatat `rows_written: 0` dan `changed_db: false`.
- Source `src/index.js` tidak memuat route/engine Winrate atau tabel Koin/round/game. API lama `/api/trading/open`, deposit, dan withdrawal tetap tersedia untuk modul lama; Member Koin baru tidak memanggilnya. Isolasi endpoint lama tetap wajib sebelum closed beta.
- `publicLandingView()` dan `authView()` identik byte-for-byte antara `main` dan branch PR #29. `src/legal-pages.js`, `src/index.js`, `wrangler.jsonc`, serta migrasi tidak berubah pada PR.
- Disclosure pratinjau diperjelas: hasil ronde menggunakan profil tingkat keberhasilan (winrate) yang dikonfigurasi Admin untuk permainan Koin internal, bukan settlement berdasarkan harga pasar. Pesan closed-loop menyatakan Koin tidak dapat dibeli dengan uang, dijual, ditarik, ditransfer, diperjualbelikan, atau ditukar menjadi uang/manfaat bernilai ekonomi.
- Tahap 0 backend belum lulus karena skema/API Koin, formula target, status seri/expired, idempotensi mulai ronde, isolasi dua akun, serta isolasi/penonaktifan API uang lama belum disahkan. Tahap 2–4 tetap terkunci.
- Tahap 1 visual masih terbuka: screenshot sesi Member dan Admin setelah login pada 360/390/430 CSS px dan desktop belum tersedia. Tidak ada perubahan saldo, ledger, kontrak/positions, settlement, deposit/withdrawal, migrasi, atau data produksi.


## 26. Admin Console diselaraskan dengan Mode Game Koin — 11 Desember 2026

### Perubahan visual
- Dashboard Admin mengubah ringkasan simulator menjadi Ringkasan Game Koin: Ronde selesai, Akurasi tantangan, Ronde aktif, dan jumlah tercapai/terlewat. Angka tetap diberi label fixture visual `DATA CONTOH`; operasi akun lama dipisahkan secara eksplisit.
- Winrate Control tetap memiliki target 0–100%, mode probabilitas/kuota batch, cakupan grafik, cakupan durasi ronde, kelompok pemain, jadwal WIB, ukuran batch, status, jeda ronde baru, policy version, alasan perubahan, preview, dan audit history.
- Cakupan grafik mengikuti BTC/USDT, ETH/USDT, XAU/USD, dan EUR/USD. Durasi khusus 1 menit ditampilkan sebagai acuan visual tetapi dinonaktifkan sampai durasi ronde disahkan.
- Label batch dan preview memakai istilah ronde/tercapai/terlewat. Winrate Analytics menggunakan grafik referensi dan istilah ronde.
- Disclosure Admin menyatakan kontrol hanya untuk permainan Koin internal non-tunai; tidak memengaruhi transaksi uang/manfaat ekonomi atau ronde yang sudah dimulai. Seluruh kontrol simpan/penerapan tetap nonaktif; preview tetap lokal.

### Batas implementasi
- Perubahan hanya pada `src/ui.js` dan tes `tests/stage1-visual-first.test.mjs`.
- Tidak ada route API Winrate/Koin, tidak ada perubahan `src/index.js`, D1, migrasi, wallet, ledger, positions/kontrak, settlement, deposit, atau withdrawal.
- Dashboard dan analytics Admin masih memakai angka fixture yang ditandai sebagai contoh. Owner Console belum dapat diverifikasi karena belum ada akun Owner.
- Validasi CI dan deployment menunggu hasil pull request ini. Tahap 1 tetap terbuka sampai screenshot Member/Admin terautentikasi pada 360, 390, 430 CSS px dan desktop diperoleh; Tahap 0 backend tetap belum lulus.
