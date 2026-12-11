# BINER Member v1.1 — Gate 0 Audit

Tanggal audit: 11 Desember 2026 (WIB)  
Mode: read-only pada source, konfigurasi Cloudflare, dan D1 produksi; tanpa perubahan data, schema, atau deployment.  
Acuan: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.

## 1. Keputusan

**Gate 0: NO-GO untuk implementasi fungsional Koin, lifecycle ronde, dan aktivasi Admin Winrate.**

Alasan penentu:
1. Source dan D1 aktif belum memiliki model Koin, policy resolver, outcome engine, atau lifecycle ronde.
2. Semantik provisioning/alokasi awal Koin belum ditentukan.
3. Durasi ronde dan batas nominal stake yang diizinkan belum disahkan.
4. Reservation, settlement, recovery, dan idempotency khusus Koin belum dapat dibuktikan atau diuji.
5. Baseline visual halaman publik belum memiliki screenshot yang disimpan.

Sesuai WBS acuan, pekerjaan backend/ledger Tahap 2–4 tidak boleh dilanjutkan sebelum semua butir kritis Gate 0 ditutup. Tidak ada migrasi atau perubahan produksi yang dilakukan dalam audit ini.

## 2. Baseline source dan deployment

| Komponen | Bukti |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Branch | `main` |
| Commit source | `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` |
| Pesan commit | Align Admin Winrate Control with Koin rounds |
| Waktu commit | 11 Desember 2026, 01:38 WIB |
| Worker | `biner` |
| Domain Worker | `biner.my.id` |
| Worker deployment terakhir yang terlihat | `37de8b00-b381-4313-b99f-d1671c47bffd` |
| Worker version | `921bb7a3-0e26-43e5-8f6b-85911d1364c7` (100%) |
| Waktu deployment | 11 Desember 2026, 01:39 WIB |
| D1 aktif | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Binding Worker | `DB` → UUID D1 di atas |
| Riwayat migrasi D1 | `0001_initial.sql` sampai `0022_dipay_qris_invoices.sql` |
| Role aktif | 1 Admin dan 3 User |

Binding Worker juga berisi secret Admin dan kredensial Google OAuth. Nilai secret tidak dibaca atau dicantumkan.

## 3. Auth, role, dan ownership

Source `src/index.js` menggunakan:
- Cookie sesi Member `biner_session`.
- Cookie sesi Admin `biner_admin_session`.
- Cookie sesi Owner `biner_owner_session`.
- Token cookie disimpan sebagai hash; `currentUser()` mengikat sesi ke `users.id`, memeriksa kedaluwarsa, dan mensyaratkan `users.status='ACTIVE'`.
- `requireRole()` memeriksa role server-side.
- Prefix `/api/admin/` memilih sesi Admin dan route admin melewati pemeriksaan role Admin.

**Kesimpulan:** mekanisme autentikasi dasar dan pemisahan role telah tersedia. Koin belum mempunyai resource sehingga ownership untuk saldo/ronde/ledger Koin belum dapat diuji. Pengikatan endpoint Koin kelak harus menggunakan `user.id` dari sesi server, bukan user ID dari payload browser.

## 4. Peta data D1 yang relevan

Tabel produksi yang terverifikasi antara lain:
- Identitas/sesi: `users`, `sessions`, `auth_identities`.
- Saldo lama: `wallets`, `ledger`.
- Aktivitas lama: `positions`, `deposit_requests`, `exchange_trades`, tabel withdrawal.
- Operasional: `audit_logs`, `idempotency_requests`, `user_notifications`, `system_control`.

Temuan schema:
- `wallets` memiliki `asset`, `available_units`, dan `locked_units`.
- `ledger` menyimpan delta available/locked per asset dan idempotency key.
- `positions` memakai arah `LONG/SHORT`, margin, harga, P/L, dan settlement Admin.
- `audit_logs` mempunyai trigger database yang melarang UPDATE dan DELETE.

**Tidak ditemukan** tabel Koin, ledger Koin, akun Koin, ronde Koin, batch Winrate, policy Global/Per User, maupun audit policy Koin. Karena wallet/ledger yang ada mengelola aset lama, keduanya bukan sumber saldo Koin yang dapat langsung dipakai tanpa desain dan pemisahan yang disetujui.

## 5. Peta UI dan API aktual

### Member
Source UI telah memiliki fungsi layar:
- Beranda: `memberKoinHomeView()`
- Arena: `memberKoinArenaView()`
- Ronde berjalan: `memberKoinRoundsView()`
- Log ronde: `memberKoinLogView()`
- Statistik: `memberKoinStatsView()`
- Tas Koin: `memberKoinBagView()`
- Profil: `memberKoinProfileView()`
- Notifikasi: `memberKoinNotificationsView()`
- Bantuan: `memberKoinHelpView()`

File `tests/member-koin-ui.test.mjs` memverifikasi bahwa layar tersebut masih UI-only, tidak memanggil API produksi, tidak menggunakan saldo fixture sebagai saldo nyata, dan tombol mulai ronde tetap disabled. Halaman saldo/ronde/log/statistik menampilkan state belum tersedia/empty state.

### Admin
Navigasi Admin sudah memiliki tab `winrate` dan `winrate-analytics`. Fungsi `adminStage1Panels()` menghasilkan **Global Winrate prototype** dengan preview lokal; tombol simpan masih disabled. Form tersebut belum menyimpan policy ke D1. UI Per User dan audit-log pada gambar referensi belum diimplementasikan sebagai fungsi backend atau layar operasional.

### API lama
Route yang ditemukan meliputi autentikasi, `/api/wallet`, `/api/transactions`, deposit, withdrawal, exchange, `/api/trading/positions`, `/api/trading/open`, dan beberapa route Admin/Owner. Tidak ditemukan route `/api/koin/*`, `/api/admin/winrate/*`, atau handler resolver policy Koin.

### Halaman publik yang harus dilindungi
Worker melayani landing `/`, halaman legal `/privacy` dan `/terms` beserta alias, halaman MOU `/mou/:id`, asset statis, serta portal `/admin` dan `/owner`. Source publik tidak diubah. Screenshot baseline belum berhasil disimpan, sehingga pembandingan visual publik tetap terbuka.

## 6. Baseline CI dan regresi

Commit source aktif memiliki GitHub Actions run `48618574693`:
- Pack source: lulus.
- Install dependencies: lulus.
- `npm run check`: lulus.
- `npm test`: **370 lulus, 0 gagal, 0 skip**.
- Deploy Worker yang terkait commit aktif: lulus.

Hasil tersebut membuktikan baseline test suite source existing, bukan kelulusan invariant Koin/Winrate. Tidak ada test engine Koin karena engine tersebut belum ada.

## 7. Temuan yang masih belum diketahui

| Area | Status | Dampak |
|---|---|---|
| Sumber, aktor, nominal, dan aturan alokasi awal Koin | Belum diketahui | Tidak boleh membuat saldo default/seed produksi |
| Cara provisioning akun Koin | Belum diketahui | Belum boleh membuat akun massal |
| Durasi ronde yang disahkan | Belum diketahui | Ronde aktif tidak boleh dibuka |
| Batas minimum/maksimum stake | Belum diketahui | Validasi dan reserve Koin belum dapat difinalkan |
| Semantik available/reserved dan event ledger Koin | Belum ada | Tidak boleh menulis ledger |
| Round state, settlement, dan recovery | Belum ada | Risiko settlement ganda atau saldo macet |
| Resolver Global → Per User dan policy snapshot | Belum ada | Target Admin belum dapat dipakai oleh engine |
| Distribusi Batch Quota dan isolasi tiap scope | Belum ada | Tidak boleh mengklaim kuota batch bekerja |
| A/B ownership test pada data Koin | Belum dapat dilakukan | Isolasi data Koin belum terbukti |
| Screenshot publik sebelum perubahan | Belum tersimpan | Baseline visual belum lengkap |

## 8. Batas implementasi yang disarankan setelah Gate 0 GO

1. Tambahkan schema terpisah dengan prefix `koin_*` di database existing `biner-db`; jangan gunakan `wallets`, `ledger`, atau `positions` sebagai saldo Koin.
2. Simpan saldo sebagai integer hundredths (dua desimal), dengan sumber kebenaran yang konsisten antara account projection dan append-only coin ledger.
3. Implementasikan policy Global dan Per User sebagai versioned, server-side policy; Global menjadi fallback, Per User hanya override target user, dan Global pause tetap memblokir semua scope.
4. Simpan policy snapshot immutable pada setiap ronde yang diterima. Outcome final hanya `MENANG` atau `KALAH`; status teknis recovery dipisahkan dari outcome.
5. Top Up tetap nonaktif; angka fixture `125000.00` tidak boleh digunakan untuk saldo awal produksi.

## 9. Daftar pekerjaan untuk menutup Gate 0

| Urutan | Pekerjaan | Kriteria selesai |
|---:|---|---|
| 1 | Tetapkan provisioning dan alokasi awal | Ada keputusan sumber, aktor, nominal, batas, dan audit allocation |
| 2 | Tetapkan parameter ronde | Durasi yang didukung serta minimum/maksimum stake disahkan |
| 3 | Selesaikan desain data & lifecycle | Reservation, settle, recovery, idempotency, dan rekonsiliasi dapat diuji |
| 4 | Selesaikan kontrak Admin Winrate | Global/Per User, pause, effective time, batch quota, audit, dan snapshot terdokumentasi |
| 5 | Simpan baseline publik | Route dan screenshot pada viewport yang disepakati |
| 6 | Jalankan uji isolasi | Akun A/B tidak dapat membaca atau mengubah resource silang |

**Kesimpulan final:** fondasi repository, Worker, D1, auth, dan baseline CI diketahui. Backend Koin serta Admin Winrate belum ada. Gate 0 tetap **NO-GO**, sehingga migrasi, perubahan ledger, aktifasi tombol simpan Admin, dan pembukaan ronde belum boleh diterapkan pada branch produksi.
