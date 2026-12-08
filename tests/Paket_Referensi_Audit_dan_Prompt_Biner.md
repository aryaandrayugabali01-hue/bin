# Paket Referensi Biner — Audit, Peta ShariaEarn, dan Prompt Eksekusi

**Sumber dokumen:** repository `aryaandrayugabali01-hue/biner`, branch `main`  
**Tanggal dokumen audit:** 16 November 2026 (WIB)  
**Tujuan file:** menyatukan dua dokumen proyek yang sudah tersedia dan prompt singkat untuk meneruskan finalisasi Biner.

> Catatan pembacaan: Bagian Audit dan Reference Map di bawah disalin dari file repository yang diminta. Status serta catatan deployment historis dipertahankan apa adanya; beberapa entri audit mencatat tahap deployment yang berbeda pada tanggal yang sama. Sebelum melakukan perubahan atau deployment baru, periksa HEAD `main` dan versi Worker yang aktif saat pekerjaan dilanjutkan.

---

# BAGIAN I — DOKUMEN AUDIT ASLI

# Biner — Audit dan Kesiapan Rilis

Tanggal pemeriksaan: 16 November 2026 (WIB)  
Repository: `aryaandrayugabali01-hue/biner`, branch `main`  
Domain: `https://biner.web.id`  
Worker: `biner`  
D1: `biner-db` (`d67caf1c-4768-4dcb-bd3e-f80a0a5b050b`), binding `DB`

## 1. Ringkasan status

**Status keseluruhan: SIAP UNTUK UJI SANDBOX TERKONTROL; BELUM SIAP UNTUK TRANSAKSI UANG NYATA.**

Source Admin, Owner, login terpisah, pengelolaan rekening, ringkasan dashboard, audit log, dan kontrol sistem sudah berada di `main` serta tercakup dalam Worker produksi. Migrasi 0001–0005 tercatat pada D1. Source utama dan source terkompresi telah dibandingkan byte-for-byte.

Kesiapan login Owner dengan kredensial yang sebenarnya, registrasi/login User pada sesi browser nyata, serta penerimaan tampilan Android masih memerlukan pengujian akun aktif. Nilai Cloudflare Secrets tidak dapat dibaca melalui API, sehingga kredensial tidak ditebak atau di-reset.

Biner tetap menggunakan `SANDBOX_TRADING`. Broker execution, payment provider, payout provider, dan custody belum dikonfigurasi. Persetujuan deposit/withdrawal hanya mengubah ledger internal; tidak mengirim atau menerima uang melalui bank.

## 2. Infrastruktur produksi

| Komponen | Hasil pemeriksaan |
|---|---|
| Repository / branch | `aryaandrayugabali01-hue/biner` / `main` |
| Worker | `biner`, deployment produksi aktif menerima 100% traffic; source backend/UI cocok byte-for-byte dengan `main` |
| Deployment ID | Diperiksa ulang pada 16 November 2026; ID dinamis mengikuti deployment terbaru |
| Worker version ID | Versi aktif terbaru, 100% traffic; source map sesuai source repository |
| Domain zone | `biner.web.id`, status Cloudflare `active` |
| DNS | AAAA `100::`, proxied |
| D1 binding | `DB` → database ID yang ditentukan |
| Worker mode | `workers_dev=false`, `preview_urls=false` |
| Secret names | `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` |

Konfigurasi Worker menggunakan custom domain dan D1 Biner yang ditentukan. Tidak ada repository, Worker, database, atau domain baru yang dibuat. Tidak ada perubahan pada ShariaEarn++ atau aplikasi lain.

Pemeriksaan HTTP langsung ke `/api/health` dari lingkungan audit tidak berhasil karena pembatasan outbound fetch. Status zone/DNS dan deployment telah diverifikasi melalui Cloudflare API. Karena itu, respons HTTP publik masih berstatus **BELUM DAPAT DIVERIFIKASI**, bukan dinyatakan gagal.

## 3. Perbandingan login dan pembatasan role

| Role | Halaman login | Cookie sesi | Masa sesi | Hasil |
|---|---|---|---:|---|
| User | `/` | `biner_session` | 7 hari | **SESUAI (SOURCE + CI)** |
| Admin | `/admin/login` | `biner_admin_session` | 2 jam | **SESUAI (SOURCE + LOGIN ADMIN TERCATAT)** |
| Owner | `/owner/login` | `biner_owner_session` | 4 jam | **BELUM DAPAT DIVERIFIKASI DENGAN KREDENSIAL AKTUAL** |

- User menggunakan nomor WhatsApp dan kata sandi.
- Admin memakai `ADMIN_USERNAME` dan `ADMIN_PASSWORD`; Owner memakai `OWNER_USERNAME` dan `OWNER_PASSWORD`.
- User, Admin, dan Owner menggunakan cookie serta jalur autentikasi yang berbeda.
- Cookie sesi menggunakan `HttpOnly`, `Secure`, dan kebijakan `SameSite`; token sesi disimpan dalam bentuk hash di D1.
- Logout menghapus sesi masing-masing role dan dicatat ke audit log.
- API Admin/Owner memeriksa cookie yang sesuai dan role sebelum mengakses endpoint.
- Tes otomatis `tests/role-isolation.test.mjs` memeriksa akses silang antar-cookie dan akses URL langsung tanpa sesi.
- Login Admin pernah berhasil dan tercatat sebagai `ADMIN_LOGIN`. Sesi yang tercatat masih aktif pada saat audit terakhir dan dijadwalkan kedaluwarsa pada 2026-11-16 14:19:11 UTC.
- Belum ada akun Owner yang tercatat dan belum ada event `OWNER_LOGIN`. Nama secret Owner tersedia, tetapi nilai dan keberhasilan login aktual belum dapat diverifikasi.

**Referensi ShariaEarn:** halaman Admin dan Owner memiliki login terpisah. Implementasi Biner sekarang memakai pola pemisahan tersebut dengan mekanisme sesi Cloudflare/D1 yang sesuai arsitektur Biner.

## 4. Audit fungsi Admin

| Area | Hasil | Keterangan |
|---|---|---|
| Dashboard dan ringkasan | **SESUAI (SOURCE + CI + QUERY D1)** | Jumlah User, verifikasi, akun beku, deposit/withdrawal pending dan disetujui, nilai IDR, posisi, settlement, ledger, wallet USDT/IDR |
| Daftar pengguna | **SESUAI (SOURCE)** | Daftar akun, role, status, dan saldo |
| Status pengguna | **SESUAI (SOURCE)** | Admin dapat membekukan/mengaktifkan User; role Admin/Owner dilindungi dari tindakan Admin |
| Pemeriksaan rekening | **SESUAI (SOURCE + CI + QUERY D1)** | Panel rekening, bank, nomor rekening, nama pemilik, status verifikasi, saldo dan jumlah transaksi |
| Deposit dan bukti | **SESUAI (SANDBOX SOURCE)** | Admin melihat bukti dan menyetujui/menolak permintaan |
| Withdrawal | **SESUAI (SANDBOX SOURCE)** | Admin menyetujui/menolak; saldo tertahan dilepas atau diselesaikan pada ledger |
| Trading | **SESUAI (SANDBOX SOURCE)** | Posisi terbuka dipantau dan diselesaikan Admin dengan nilai P/L |
| Penyesuaian saldo | **SESUAI (SANDBOX SOURCE)** | Perlu alasan, idempotency, ledger dan audit |
| Audit aktivitas | **SESUAI (SOURCE + CI)** | Login, logout, deposit, withdrawal, bukti, settlement, penyesuaian saldo dan tindakan sensitif dicatat |
| Feed Manager ShariaEarn | **BELUM SESUAI** | Biner belum memiliki modul feed/news dan tabel/consumer sepadan. Fitur inject feed transaksi sintetis tidak diperlakukan sebagai transaksi keuangan nyata |

Endpoint rekening Admin hanya membaca data yang sudah ada. Endpoint dashboard dan rekening telah diuji langsung pada D1 dengan hasil query berhasil tanpa perubahan data.

## 5. Audit fungsi Owner

| Area | Hasil | Keterangan |
|---|---|---|
| Owner Console | **SESUAI (SOURCE + CI)** | Halaman terpisah dan dilindungi sesi Owner |
| Ringkasan keuangan | **SESUAI (SOURCE)** | Total dan jumlah deposit/withdrawal yang disetujui |
| Pengelolaan Admin/User | **SESUAI (SOURCE)** | Pengelolaan role User/Admin; role Owner dilindungi |
| Status pengguna | **SESUAI (SOURCE)** | Owner dapat membekukan/mengaktifkan akun selain Owner |
| Pemeriksaan transaksi | **SESUAI (SOURCE)** | Filter jenis, tanggal, pencarian, status, rekening tersamarkan dan pemeriksa |
| Bukti deposit | **SESUAI (SOURCE)** | Endpoint bukti khusus Owner dan aksesnya dicatat |
| Audit log | **SESUAI (SOURCE)** | Menampilkan aktor, tindakan, IP dan lokasi Cloudflare yang tersedia |
| Kontrol sistem | **SESUAI (SOURCE + MIGRATION)** | Pause/resume aktivitas tulis User dengan alasan; tindakan Admin/Owner tetap tersedia |
| Login Owner aktual | **BELUM DAPAT DIVERIFIKASI** | Kredensial tidak dapat dibaca melalui Cloudflare API; belum ada event login Owner |

Lokasi yang dicatat berasal dari metadata request Cloudflare (`city`, `region`, `country`, `timezone`) dan IP dari `CF-Connecting-IP`. Ini adalah perkiraan lokasi jaringan, bukan GPS atau alamat rumah. Data lokasi dapat kosong pada request tertentu.

## 6. Audit fitur User dan akuntansi

| Fitur | Status | Batas penggunaan |
|---|---|---|
| Registrasi WhatsApp + kata sandi | **SESUAI (SOURCE + CI)** | Kode undangan wajib diisi; akun uji produksi tidak dibuat |
| Login/logout User | **SESUAI (SOURCE + CI)** | Login nyata User belum diuji karena belum ada akun User di D1 |
| Wallet dan saldo | **SESUAI (SOURCE + QUERY D1)** | Saldo internal dengan fixed-point 8 desimal untuk aset digital dan rupiah bulat untuk IDR |
| Deposit | **SESUAI (SANDBOX SOURCE)** | IDR, bukti gambar, pemeriksaan manual Admin; tidak ada verifikasi bank otomatis |
| Withdrawal | **SESUAI (SANDBOX SOURCE)** | Saldo IDR dikunci dan diproses melalui persetujuan; pencairan eksternal manual |
| Trading | **SESUAI (SANDBOX SOURCE)** | Posisi simulasi, margin terkunci dan settlement Admin; tidak mengirim order ke broker |
| Riwayat transaksi | **SESUAI (SOURCE)** | Menggunakan ledger dan status transaksi internal |
| Profil dan kata sandi | **SESUAI (SOURCE)** | Perubahan kata sandi menghapus sesi lama dan mencatat audit |
| Tampilan Android | **BELUM DAPAT DIVERIFIKASI SECARA FISIK** | Layout responsif tersedia; penerimaan perangkat Android nyata belum dilakukan |

## 7. Database dan data produksi

Migrasi berikut tercatat sudah diterapkan pada D1:

1. `0001_initial.sql`
2. `0002_idempotency.sql`
3. `0003_whatsapp_auth.sql`
4. `0004_idr_deposit_proof_trade_settlement.sql`
5. `0005_system_control.sql`

Pemeriksaan read-only terakhir:

| Data | Jumlah |
|---|---:|
| Akun User/Admin/Owner di tabel users | 1 |
| Akun Admin | 1 |
| Akun Owner | 0 |
| Session rows | 1 (aktif; kedaluwarsa 2026-11-16 14:19:11 UTC) |
| Wallet | 0 |
| Ledger | 0 |
| Deposit | 0 |
| Withdrawal | 0 |
| Posisi trading | 0 |
| Audit log | 1 |
| owner_guard | 0 |
| system_control | 1, status tidak pause |

Satu baris pengguna adalah akun kontrol Admin berstatus ACTIVE, bukan akun User yang terdaftar. Satu audit log adalah login Admin yang berhasil. Data historis dipertahankan. Tidak ada transaksi uji yang dibuat pada database produksi.

## 8. Source, build, tes dan deployment

- Branch `main` memuat implementasi Admin/Owner, endpoint rekening, ringkasan dashboard dan koreksi metadata audit.
- `src/index.js` cocok byte-for-byte dengan `src/index.js.gz.b64` setelah proses decode/decompress.
- `src/ui.js` cocok byte-for-byte dengan `src/ui.js.gz.b64` setelah proses decode/decompress.
- GitHub Actions menjalankan restore source, `npm run check`, `npm test`, migrasi remote, lalu deployment Worker. Job deploy bergantung pada job validasi.
- Deployment Worker terbaru berhasil setelah source snapshot disegarkan. Karena deploy job memiliki dependensi `needs: validate`, workflow telah melewati job validasi yang menjalankan `npm run check && npm test`; detail log dan jumlah assertion individual tidak tersedia dari konektor GitHub.
- Tes yang ditambahkan meliputi metadata audit login/perubahan password/bootstrap, endpoint/UI rekening Admin, ringkasan dashboard, dan isolasi akses role.
- Query dashboard dan rekening dijalankan langsung ke D1 dan berhasil tanpa menulis data.

## 9. Sisa pekerjaan sebelum uji penerimaan akhir

1. Pemilik masuk melalui `https://biner.web.id/owner/login` menggunakan nilai `OWNER_USERNAME` dan `OWNER_PASSWORD` yang sudah tersimpan di Cloudflare Secrets. Keberhasilan login akan membuat akun kontrol Owner di D1. Jika kredensial tidak diketahui, nilai secret harus diperbarui oleh pemilik di Cloudflare Dashboard.
2. Lakukan uji browser Android untuk login User/Admin/Owner, akses URL langsung, logout, bukti transaksi, pause/resume dan navigasi.
3. Lakukan pengujian transaksi dengan akun sandbox khusus setelah persetujuan pemilik; jangan menggunakan saldo atau transaksi nyata.
4. Jika dibutuhkan kesetaraan seluruh modul ShariaEarn, putuskan secara eksplisit apakah Feed Manager sintetis perlu diganti dengan feed pengumuman yang jujur dan relevan untuk Biner.

## 10. Kesimpulan

**Biner siap memasuki uji penerimaan sandbox terkontrol.** Admin dan Owner telah memiliki jalur autentikasi terpisah pada source dan Worker; endpoint role dilindungi; fungsi inti Admin/Owner tersedia; database dan migrasi sesuai; source utama dan source terkompresi konsisten; Worker produksi aktif menerima 100% traffic dan source map-nya cocok byte-for-byte dengan `main`.

**Biner belum boleh dinyatakan siap untuk penggunaan uang nyata.** Owner login aktual dan pengujian Android masih menunggu tindakan akun pemilik. Pembayaran, pencairan bank, custody dan broker execution belum terintegrasi.


## Final audit and production deployment confirmation (16 November 2026)

### Source and reference
- ShariaEarn ZIP fingerprint was confirmed against `docs/SHARIAEARN_REFERENCE_MAP.md`; the archived reference was not re-extracted or re-audited wholesale.
- The relevant ShariaEarn source confirms separate Admin and Owner login routes, distinct role credentials, and isolated control sessions.
- Biner keeps the existing implementation model: WhatsApp number + password for User, and separate username/password control portals for Admin (`/admin/login`) and Owner (`/owner/login`). The Worker uses separate HttpOnly, Secure cookies (`biner_session`, `biner_admin_session`, `biner_owner_session`) with hashed session tokens stored in the Biner D1 database.
- Direct Admin/Owner API routes choose the corresponding session cookie and apply role checks. Automated regression tests exercise cross-role cookie rejection and unauthenticated direct access.
- Owner Console HTML construction was corrected so the financial summary panels append to the page markup. A dedicated test parses the rendered inline browser JavaScript before deployment.
- Admin linked bank-account review is now present at `GET /api/admin/accounts` and in the Admin UI. It displays the bank/account data stored by Biner and an internal verification flag; it does not independently verify ownership with a bank.

### Latest verified repository and deployment
- Admin navigation source commit: `d4ac4e60596d759ca6f6b91b2c168f63a397376f`; Owner bootstrap UI cleanup commit: `f8352eb52605e1f3f4bfed155e7cd1b42c92d5b7`; final regression-test correction commit: `911b19c689af43282234ea38e90962695f55e76a`.
- GitHub `main` HEAD at the final application validation: `911b19c689af43282234ea38e90962695f55e76a`.
- GitHub Actions run `43869973892`: both `validate` and `deploy` jobs completed successfully.
- Validation executed `npm run check && npm test`: **36 tests passed, 0 failed**. Coverage includes packed-source byte parity, browser-script parsing, role isolation, Admin tab panels, audit metadata, and the separate Owner login/disabled-bootstrap contract.
- Admin navigation uses eight responsive tabs: Ringkasan, Deposit, Withdrawal, Trading, Saldo, Pengguna, Rekening, and Audit. Every tab has a content panel and the client switches the panels without changing API permissions.
- The obsolete “Owner Initialization” profile card and its submit handler were removed. Owner provisioning in the UI now uses only the dedicated `/owner/login` portal. With `OWNER_USERNAME` and `OWNER_PASSWORD` configured, the legacy bootstrap endpoint returns `OWNER_LOGIN_SEPARATE`; a successful first Owner login creates the control account and records `OWNER_LOGIN`.
- Deployment completed the D1 migration check first. Wrangler reported **“No migrations to apply”**, then uploaded Worker `biner`.
- Cloudflare production Worker version: **58**, version ID `b558016f-5711-45a8-8d2b-31409db63c08`, with **100% traffic** in deployment `e6711b53-77bf-47fd-837b-427bfb1dcbc9`.
- Wrangler confirmed binding `DB (biner-db)` and custom domain `biner.web.id`.
- The production workflow serializes runs by branch, cancels older in-progress runs, and ignores docs-only pushes under `docs/**`.

### Production database inspection (read-only)
- D1 database UUID remains `d67caf1c-4768-4dcb-bd3e-f80a0a5b050b`; database name remains `biner-db`.
- Migrations `0001_initial.sql` through `0005_system_control.sql` are recorded as applied.
- The Owner system-control singleton exists and `is_paused=0` (not paused).
- `PRAGMA foreign_key_check` returned no violations.
- Current user table contains one ACTIVE Admin control account. No Owner account is currently provisioned.
- Current production tables contain zero wallet rows, zero deposit requests, zero withdrawal requests, and zero trading positions. Consequently no production financial workflow can be exercised against existing transaction data. No synthetic transaction or balance was inserted in this audit.

### Readiness classification

| Area | Status | Evidence / limitation |
|---|---|---|
| ShariaEarn reference map | **SESUAI** | ZIP fingerprint and map match |
| GitHub main / packed source | **SESUAI** | Latest CI passed source parity and syntax checks |
| Admin / Owner login route separation | **SESUAI (SOURCE + REGRESSION TEST)** | Separate portals, separate cookies, cross-role tests |
| Admin dashboard and controls | **SESUAI (SOURCE + CI)** | Dashboard, deposit/withdrawal review, proof, trade settlement, wallet adjustment, linked-account view, user status and audit |
| Owner console | **SESUAI (SOURCE + CI)** | Financial activity, proof viewer, user/role management, pause/resume, audit |
| D1 migrations / foreign keys | **SESUAI** | 0001-0005 applied; no foreign-key violations |
| Admin navigation parity | **SESUAI (SOURCE + CI)** | Eight responsive tabs with matching content panels; tests cover each panel and tab handler |
| Owner login UI / bootstrap | **SESUAI (SOURCE + CI)** | Obsolete bootstrap card removed; separate Owner login is the only visible provisioning path |
| Worker deployment | **SESUAI** | Version 58, 100% traffic; run 43869973892 completed validate and deploy |
| Admin credential login | **BELUM DAPAT DIVERIFIKASI** | One prior ADMIN_LOGIN audit event exists; secret values are not readable through Cloudflare API |
| Owner credential login | **BELUM DAPAT DIVERIFIKASI** | Owner secrets are configured, but no Owner row or successful Owner login exists yet |
| Live public HTTP / health endpoint | **BELUM DAPAT DIVERIFIKASI** | Inspection environment could not fetch the public hostname; Cloudflare custom-domain binding itself is enabled |
| User registration/login and Android acceptance | **BELUM DAPAT DIVERIFIKASI** | No safe test user was created; an authenticated Android session was not available |
| Deposit, withdrawal, balance, trading settlement end-to-end | **BELUM DAPAT DIVERIFIKASI** | No production wallet or transaction rows are present |
| Real payment, bank payout, custody, broker execution | **NOT ENABLED** | Integrations remain NOT_CONFIGURED; application remains SANDBOX_TRADING |

### Remaining release gate
The code validation and Worker deployment have succeeded, but **Biner is not certified for live financial use**. The final acceptance step requires the account holder to test the Owner and Admin portals with the secrets already configured in Cloudflare, and to carry out Android-based role/access checks. Do not send secret values in chat. Any real deposit/payout/broker integration must remain disabled until an actual provider is configured and tested.


## UI portal routing and Android layout audit (16 November 2026)

### Final portal behavior

The previous shared login page exposed three role buttons. Those selectors have been removed. Role identity is now read directly from the requested URL:

| URL | Portal shown | Authentication request |
|---|---|---|
| `/` | User login and registration | `/api/auth/login`, `/api/auth/register` |
| `/admin`, `/admin/`, `/admin/login` | Admin login / Admin Console | `/api/admin/login` |
| `/owner`, `/owner/`, `/owner/login` | Owner login / Owner Console | `/api/owner/login` |

The older `/admin/login` and `/owner/login` URLs remain supported as aliases. User, Admin and Owner sessions remain separate.

### UI changes

- Removed the User/Admin/Owner selector from the login page and its client click handler.
- Changed the portal kicker, page title, header status and login copy to reflect the requested portal.
- Hides User bottom navigation whenever an Admin or Owner control session is active.
- Added a direct **Keluar** action to both Admin and Owner consoles; logout returns to the same portal's login route.
- Added actual horizontal overflow handling for the Owner transaction table on narrow screens.
- Kept the eight Admin tabs horizontally scrollable on small screens.
- Adjusted the login card width and vertical spacing for mobile viewports.

### Validation performed

- Rendered Admin, Owner and User login forms separately; the portal title and expected form fields were correct, with no role selector in any form.
- Executed the browser JavaScript parser against the final rendered HTML script; syntax passed after correcting the escaped route regex.
- Exercised the URL resolver for `/admin`, `/admin/`, `/admin/login`, `/owner`, `/owner/`, `/owner/login`, and `/`; all resolved to the expected role.
- Source files in Worker content were compared with GitHub `main`; backend and UI matched exactly.
- Deployment after the correction: Worker `biner`, deployment `83cd3bea-7d8c-41c6-ae6e-1c7ad7fb5316`, version `58b5d117-43f6-44db-8829-a3e0ca8f5b87`, 100% traffic.
- The update used the Cloudflare content-only upload endpoint. D1 binding, secret bindings, observability settings, domain association and D1 contents were rechecked after deployment and remained present.
- Migration history remains 0001–0005. No D1 migration or transaction data was changed during this UI correction.

### Verification boundaries

The connected inspection runtime blocks direct HTTP requests to `biner.web.id`, so response codes for the public `/admin` and `/owner` pages could not be measured from this session. Cloudflare confirms the custom domain is enabled for Worker `biner`, and the deployed source contains the new route handling.

The repository test suite includes the new `tests/portal-routing-ui.test.mjs` assertions. The GitHub connector did not expose the latest workflow step logs or an independently retrievable `npm test` summary for this push. The browser script parser and portal-render/resolver checks were therefore executed directly during this audit; a physical Android-device acceptance test remains **BELUM DAPAT DIVERIFIKASI**.


---

# BAGIAN II — SHARIAEARN REFERENCE MAP ASLI

# ShariaEarn++ Reference Map (Pinned)

This file is the stable index for the recovered ShariaEarn++ reference archive. Read this before opening the ZIP again. Re-extract or re-audit the archive only when the SHA-256 below changes or a required source file is missing.

## Archive identity

- File: `ShariaEarn_Production_Recovery_c39628d.zip`
- SHA-256: `0c3c9e781633f549d0eb3171f2a2b21cfcd516b488ae6c78044d92b7e92a12a5`
- Size: 11,267,752 bytes
- Archive entries: 369
- Recovered application source files: 95
- API route source files: 36
- Recovered source root: `recovered-project/src/`

## Authentication source of truth

| Concern | Source file | Confirmed behavior |
|---|---|---|
| User login page | `src/components/views/landing-view.tsx` | Login fields are WhatsApp phone and password |
| Login API | `src/app/api/auth/login/route.ts` | Accepts `phone` and `password`; normalizes the phone; looks up user by phone; verifies password; blocks frozen users; issues session cookie |
| Registration page | `src/components/views/register-view.tsx` | Steps: WhatsApp number, confirmation screen, password and mandatory invite-code field, success and automatic login |
| Registration API | `src/app/api/auth/register/route.ts` | Accepts `phone`, `password`, `inviteCode`; normalized phone must be at least 10 characters; password minimum is 6; phone uniqueness is checked; invite code is stored as `inviteCodeUsed` |
| Password/session | `src/lib/auth.ts` | PBKDF2-SHA256 password hashes; signed session cookie `se_session`; user session max age 7 days |

### Important implementation nuance

The recovered registration page says it will send a WhatsApp verification code, but the confirmation button only advances the page state. The recovered auth API does not send an OTP and does not expose an OTP verification endpoint. Therefore the reference implements a phone-confirmation UI step, not a verified WhatsApp OTP service. Biner must not claim an OTP was sent or a number was independently verified unless a separate WhatsApp provider is actually configured.

The recovered registration UI requires an invite code. The recovered registration API stores the supplied invite code but does not validate it against an invitation table. Biner parity follows that documented behavior; validation against a real invitation registry remains unimplemented in the reference itself.

## Other recovered feature modules

| Feature | Main source locations |
|---|---|
| App shell and landing | `src/components/app-shell.tsx`, `src/app/page.tsx`, `src/components/views/landing-view.tsx` |
| Wallet and ledger | `src/components/views/home-view.tsx`, `src/components/views/deposit-view.tsx`, `src/components/views/withdraw-view.tsx`, `src/components/views/transactions-view.tsx`, `src/lib/wallet-service.ts` |
| Exchange | `src/components/views/exchange-view.tsx`, `src/app/api/wallet/exchange/route.ts` |
| Trading | `src/components/views/trade-view.tsx`, `src/app/api/trade/open/route.ts` |
| Admin | `src/components/views/admin-view.tsx`, `src/components/admin/`, `src/app/api/admin/` |
| Owner | `src/components/views/owner-view.tsx`, `src/app/owner/page.tsx`, `src/app/api/owner/`, `src/lib/owner-auth.ts` |
| User profile and bank account | `src/components/views/profile-view.tsx`, `src/app/api/user/bind-account/route.ts` |
| Shared auth and data | `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/types.ts`, `src/lib/api-client.ts` |

## Reuse rule

1. Use this pinned map and the recovered module descriptions for routine implementation.
2. Inspect only the exact listed file when a code-level question cannot be answered from the existing map.
3. Recompute the ZIP SHA-256 only when a new archive is explicitly supplied. Do not repeat a full 369-entry archive audit for every feature.


---

# BAGIAN III — ACUAN VISUAL 9 SCREENSHOT

## Acuan visual 9 screenshot ShariaEarn (terlampir di percakapan sebelumnya)

1. `1000148068.png` — splash screen: latar hijau gelap, logo terpusat, nama aplikasi, progress bar dan status pemuatan.
2. `1000148069.png` — dashboard User bagian atas: header akun, notifikasi, portfolio, akses cepat, kartu trading dan banner.
3. `1000148070.png` — dashboard User bagian bawah: banner, ticker pasar, daftar aset populer dan bottom navigation.
4. `1000148071.png` — riwayat transaksi: pencarian, filter kategori, detail trade settled, margin, P/L, saldo kembali dan perubahan saldo.
5. `1000148072.png` — trading: harga pair, chart candlestick, timeframe, order book, Long/Short, leverage, volume posisi dan margin.
6. `1000148073.png` — profil/wallet bagian atas: nomor akun tersamar, verifikasi, estimasi aset dan rekening terikat.
7. `1000148074.png` — profil/wallet bagian bawah: Deposit, Withdraw, Transfer, riwayat, deposit IDR, exchange dan keamanan akun.
8. `1000148075.png` — Admin dashboard: ringkasan, refresh, total deposit/withdrawal, user, verified/unverified dan statistik.
9. `1000148076.png` — Admin sidebar: Dashboard, Antrian Persetujuan, Log Deposit, Log Withdraw, Pengguna, Trade Pending, Audit Trail, Rekening Member, Feed Berita, Owner Activity, Keluar Admin.


---

# BAGIAN IV — PROMPT RINGKAS UNTUK SESI CHAT BARU

# PROMPT SESI BARU — FINALISASI BINERTRADE MENGIKUTI SHARIAEARN 100%

Lanjutkan proyek Biner langsung dari kondisi repository, Cloudflare, dan D1 terakhir. Keputusan desain dan ruang lingkup sudah final. Jangan mengulang pertanyaan atau perencanaan.

## Tujuan

Jadikan Biner **semirip mungkin 100% dengan ShariaEarn** dalam desain, susunan halaman, navigasi, formulir, perilaku UI, dan alur fungsi. Ganti identitas/branding menjadi Biner. Gunakan **9 screenshot ShariaEarn yang dilampirkan pada percakapan sebelumnya** sebagai visual acceptance criteria utama, dan `docs/SHARIAEARN_REFERENCE_MAP.md` sebagai indeks source code.

Kesamaan yang diminta mencakup:
- Splash screen dan pemuatan session.
- Dashboard User: header, kartu portfolio, akses cepat Deposit/Exchange/Withdraw/Riwayat, banner, ticker, pasar populer, bottom navigation Home/Transaksi/Trade/Profil.
- Riwayat transaksi: pencarian, filter, kartu status, rincian transaksi dan settlement.
- Trading: grafik candlestick, timeframe, order book, Long/Short, leverage, jumlah posisi, margin dan tombol buka posisi.
- Profil/Wallet: nomor akun tersamar, status verifikasi, estimasi aset, rekening terikat, Deposit/Withdraw/Transfer, menu akun dan keamanan.
- Admin: dashboard statistik, refresh, sidebar/menu Dashboard, Antrian Persetujuan, Log Deposit, Log Withdraw, Pengguna, Trade Pending, Audit Trail, Rekening Member, Feed Berita, serta navigasi mobile.
- Owner: gunakan bahasa desain dan pola navigasi yang sama, ditambah seluruh fungsi Owner Biner yang telah ditetapkan.

## Referensi dan ketepatan implementasi

1. Baca laporan audit dan reference map dalam dokumen gabungan ini.
2. Gunakan file ZIP ShariaEarn yang sudah tersedia. Jangan ekstrak atau audit ulang seluruh arsip; SHA-256 arsip dan peta file sudah tercatat di reference map.
3. Periksa hanya source tertentu bila pemetaan belum menjawab kebutuhan.
4. Cocokkan setiap halaman Biner dengan screenshot ShariaEarn pasangannya sebelum dinyatakan selesai.
5. Jangan membuat UI baru berdasarkan preferensi sendiri jika pola ShariaEarn sudah tersedia.

**Makna 100%:** kesamaan tampilan dan pola pengalaman serta adaptasi alur fungsi yang relevan. Jangan menyalin konten bisnis khusus ShariaEarn yang tidak relevan (misalnya MOU/kelas), dan jangan menyalin data, aktivitas, atau klaim palsu.

## Login dan fitur User

Ikuti pola ShariaEarn:
- User: nomor WhatsApp + password.
- Registrasi: nomor WhatsApp, langkah konfirmasi UI, password, kode undangan, sukses dan login otomatis.
- Profil, wallet, deposit, withdrawal, exchange, trading, dan riwayat mengikuti struktur dan perilaku ShariaEarn.
- Admin dan Owner memiliki halaman login terpisah.

Lima kode undangan awal yang harus aktif di D1 Biner dan dapat digunakan berulang kali selama masih aktif:
- `NXSK82MHOGE0`
- `NXO5J94L0GTO`
- `NXO2VW4D6TTY`
- `NX215215F32Y`
- `NXVUKGW3RJ13`

Validasi kode dilakukan di backend dan simpan hash. Kode yang berstatus aktif boleh digunakan berulang kali oleh User yang berbeda; catat jumlah penggunaan dan waktu penggunaan terakhir. Status nonaktif menjadi satu-satunya kondisi yang menolak kode yang sebelumnya valid.

Routing:
- `/` = User.
- `/admin` atau `/admin/login` = Admin.
- `/owner` atau `/owner/login` = Owner.
Tidak ada pemilih role di halaman login. Pertahankan session terpisah dan pemeriksaan role di backend.

PENTING berdasarkan source ShariaEarn yang dipetakan:
- UI registrasi menampilkan langkah konfirmasi WhatsApp, tetapi source API yang dipulihkan **belum mengirim atau memverifikasi OTP**. Jangan mengklaim OTP aktif tanpa provider sungguhan.
- Kode undangan wajib di UI, tetapi API ShariaEarn yang dipulihkan **hanya menyimpan kode dan belum memvalidasinya terhadap tabel undangan**. Untuk Biner, aktifkan lima kode undangan yang sudah ditentukan pemilik, izinkan penggunaan berulang selama kode aktif, validasi server-side dan simpan hash. Penggunaan berulang harus tercatat melalui penghitung penggunaan dan waktu terakhir digunakan.
- Password minimum pada source registrasi ShariaEarn adalah 6 karakter; ikuti perilaku referensi kecuali ada keputusan keamanan yang tercatat dan diterapkan konsisten.

## Admin dan Owner

Tiru struktur, urutan menu, dashboard, kartu statistik, tabel, sidebar, dan tampilan mobile ShariaEarn. Pertahankan fungsi Biner yang sudah dibangun dan disepakati:
- Admin memeriksa/menyetujui/menolak deposit dan withdrawal, mengelola User, rekening, trade pending, saldo sesuai kewenangan, serta audit.
- Owner memonitor transaksi dan aktivitas User/Admin, melihat bukti transaksi, IP dan estimasi lokasi jaringan, mengelola User/Admin/kode undangan, audit, serta PAUSE/RESUME aplikasi.
- Lokasi dari Cloudflare adalah estimasi jaringan, bukan GPS/alamat rumah.
- Pastikan seluruh halaman Owner dilindungi session dan endpoint Owner.

## Identitas dan data

Ganti nama/logo/teks ShariaEarn menjadi Biner pada UI. Bersihkan label simulasi/demo/sample setelah fungsi dan sumber datanya ditangani secara benar.

Jangan membuat saldo, transaksi, profit, order, volume atau harga palsu. Market data harus dari provider yang benar-benar terhubung dan menunjukkan waktu pembaruan. Jangan menampilkan LIVE bila datanya tidak aktual.

Audit terakhir menyatakan Biner masih `SANDBOX_TRADING`; payment provider, payout/bank transfer provider, custody, dan broker execution belum dikonfigurasi. Jangan menyebut transaksi uang nyata atau eksekusi broker sudah aktif sebelum integrasi tersebut benar-benar tersedia, dikonfigurasi, dan diuji. Selesaikan seluruh bagian yang bisa dikerjakan tanpa integrasi eksternal dan catat blocker secara spesifik.

## Infrastruktur yang dikunci

- GitHub: `aryaandrayugabali01-hue/biner`, branch `main`
- Domain: `https://biner.web.id`
- Cloudflare Worker: `biner`
- D1: `biner-db`, binding `DB`

Tidak boleh membuat repo, Worker, database, domain, atau arsitektur baru. Jangan mengubah ShariaEarn. Pertahankan data dan migrasi yang sudah ada.

## Prioritas kerja

1. **UI parity:** samakan semua halaman User, Trading, Transaksi, Profil, Admin dan Owner dengan 9 screenshot; cocokkan detail dan responsivitas Android.
2. **Function parity:** pastikan semua tombol, formulir, menu, API dan status benar-benar bekerja serta menggunakan data backend yang konsisten.
3. **Audit fixes:** selesaikan temuan audit sebelumnya, terutama status rekening, validasi file bukti, perhitungan P/L backend, PAUSE, idempotency, dan perlindungan audit log.
4. **Uji dan deploy:** jalankan check/test, uji role dan alur utama, pastikan source yang diuji sama dengan commit yang di-deploy ke Worker `biner`.

Jangan mengulang audit 54 poin dari awal. Gunakan laporan audit sebagai baseline dan verifikasi ulang hanya item yang berubah atau belum terbukti. Gunakan reference map sebagai indeks tetap agar ZIP tidak perlu diperiksa berulang.

## Output wajib

Lanjutkan implementasi, bukan hanya membuat rencana. Laporkan secara ringkas:
- Halaman/fungsi yang berhasil disamakan dan diuji.
- Temuan audit yang sudah diperbaiki.
- Item PASS / FAIL / BLOCKED.
- Kebutuhan layanan eksternal yang belum tersedia.
- Commit dan status deployment.

Jangan mengklaim siap produksi uang nyata selama payment, payout, custody, dan broker execution belum aktif dan diuji. Target langsung adalah menyelesaikan adaptasi ShariaEarn secara menyeluruh, mempertahankan infrastruktur Biner, dan meminimalkan pekerjaan ulang.

