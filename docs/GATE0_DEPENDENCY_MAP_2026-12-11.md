# BINER Gate 0 — Peta Dependency Aktual (11 Desember 2026)

**Mode:** source review + Cloudflare/D1 read-only inspection.  
**Repository:** `aryaandrayugabali01-hue/bin`, source branch `main`.  
**Main HEAD saat pemeriksaan:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b` (checkpoint/documentation commit).  
**Source fingerprint:** `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`. Kedua file sama dengan fingerprint source pada audit sebelumnya; commit terbaru yang diverifikasi hanya memperbarui dokumentasi/checkpoint.

## 1. Runtime dan batas arsitektur

| Komponen | Hasil verifikasi |
|---|---|
| Worker | `biner` |
| Worker deployment aktif | `96b26110-9432-4d9d-915b-2e7193fd9c54` |
| Worker version aktif | `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, version #65, traffic 100% |
| Custom domain | `biner.my.id` |
| Workers.dev | `biner.premiumdigital-id.workers.dev` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Binding | `env.DB` |
| D1 migration history | 22 migrasi, `0001_initial.sql` sampai `0022_dipay_qris_invoices.sql` |
| D1 user tables | 19 tabel aplikasi; belum ditemukan tabel Koin, round, atau Winrate policy |
| Worker secret names terpasang | `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` |
| Secret Owner/bootstrap/Dipay | Tidak muncul pada daftar binding/secret Worker yang diperiksa; nilai rahasia tidak dibaca |

Konfigurasi source `wrangler.jsonc` cocok dengan Worker dan database tersebut. Diagram Cloudflare menunjukkan binding D1 dan domain existing. Tidak ada repo, Worker, D1, atau domain baru yang dibuat.

## 2. Dependency autentikasi dan sesi

Source entry point: `src/index.js`.

- `currentUser()` membaca cookie sesi, melakukan digest token, lalu mencari pasangan `sessions` dan `users`; akun harus `ACTIVE` dan sesi belum kedaluwarsa.
- `requireUser()` menolak request tanpa sesi valid.
- `requireRole()` memvalidasi role aktor. Jalur Admin dan Owner dipisahkan oleh nama prefix API dan cookie yang berbeda.
- Cookie Member: `biner_session`; Admin: `biner_admin_session`; Owner: `biner_owner_session`.
- Tabel terkait: `users`, `sessions`, `auth_identities`, dan `auth_attempts`.
- Google OAuth memiliki route start/callback dan identitas tersimpan pada `auth_identities`.

**Batas yang terverifikasi:** autentikasi sesi dan role actor sudah ada. Ini belum membuktikan seluruh endpoint membatasi role target/resource owner secara tepat. Matriks tampering resource A/B untuk seluruh endpoint Koin belum dapat diuji karena endpoint Koin belum tersedia.

**Owner:** login Owner mengembalikan `503 CONTROL_LOGIN_NOT_CONFIGURED` ketika secret Owner tidak dikonfigurasi. Query audit sebelumnya mencatat `owner_guard=0`; akun/guard Owner produksi belum terbukti siap. Jangan menyamakan route Owner yang ada dengan kesiapan operasional Owner.

## 3. Peta route aktif

### 3.1 Publik / sebelum sesi Member

| Method | Route | Dependency / catatan |
|---|---|---|
| GET | `/api/health` | Health D1; saat ini melaporkan mode sandbox trading |
| GET | `/api/config` | Konfigurasi aplikasi legacy dan asset allowlist |
| GET | `/api/market` | Market feed legacy |
| GET | `/api/auth/google/start` | Memulai Google OAuth |
| GET | `/api/auth/google/callback` | Menyelesaikan Google OAuth |
| POST | `/api/auth/register` | Membuat akun User |
| POST | `/api/auth/login` | Membuat sesi Member |
| POST | `/api/auth/logout` | Menghapus sesi Member |
| GET | `/api/dipay/callback` | Tidak ada; callback harus POST |
| POST | `/api/dipay/callback` | Verifikasi callback provider legacy |
| POST | `/api/public/mous/:id/sign` | Bearer UUID; status pending diperiksa, expiry tidak terlihat pada handler yang ditinjau |

Route legal publik ditangani Worker pada `/privacy`, `/privacy-policy`, `/terms`, dan `/terms-of-service`. Public shell dibentuk oleh `src/ui.js`/modul public shell; halaman legal menggunakan `renderLegalPage`. Asset statis disajikan dari bundle Worker. Route `/mou/:id` menampilkan dokumen MOU berdasarkan ID.

### 3.2 Member / sesi `biner_session`

| Method | Route | Data / dependency |
|---|---|---|
| GET | `/api/auth/me` | Identitas sesi |
| PATCH | `/api/profile` | Profil akun sendiri |
| POST | `/api/profile/password` | Ubah password dan rotasi sesi |
| GET | `/api/wallet` | Wallet multi-aset lama; nilai agregat IDR/USDT dan harga referensi aset |
| GET | `/api/transactions` | Riwayat deposit/withdrawal/exchange/trade legacy |
| GET | `/api/mous` | MOU milik Member |
| POST | `/api/mous/:id/sign` | Penandatanganan MOU sesi Member |
| GET/POST | `/api/notifications` | Notifikasi milik Member |
| POST | `/api/dipay/invoices` | Pembuatan invoice QRIS legacy |
| GET | `/api/dipay/invoices/:id/status` | Status invoice milik Member |
| POST | `/api/deposits` | Deposit legacy |
| POST | `/api/withdrawals` | Withdrawal legacy |
| POST | `/api/exchange` | Pertukaran aset legacy |
| GET | `/api/trading/positions` | Posisi LONG/SHORT legacy |
| POST | `/api/trading/open` | Membuka posisi sandbox trading |
| POST | `/api/trading/positions/:id/close` | Ditolak; penyelesaian posisi legacy menunggu Admin |

Alias lama `/api/trade/open` diarahkan ke `/api/trading/open`.

### 3.3 Admin / Owner

Admin menggunakan cookie `biner_admin_session`; Owner menggunakan `biner_owner_session`. Role aktor diperiksa pada root handler Admin/Owner dan pada endpoint sensitif.

| Scope | Route / fungsi | Dependency |
|---|---|---|
| Admin | `/api/admin/trades`, `/api/admin/trades/:id/settle` | Queue dan settlement posisi USDT legacy; bukan Koin |
| Admin | `/api/admin/overview`, `/api/admin/accounts`, `/api/admin/users` | Ringkasan/akun lama |
| Admin | `/api/admin/deposits`, `/api/admin/deposits/:id/(approve\|reject)` | Deposit legacy |
| Admin | `/api/admin/withdrawals`, `/api/admin/withdrawals/:id/(approve\|reject)` | Withdrawal legacy |
| Admin | `/api/admin/positions` | Posisi trading legacy |
| Admin | `/api/admin/wallet/adjust` | Penyesuaian wallet aset legacy; target role belum dibatasi ke `user` |
| Admin | `/api/admin/mous`, detail, create, acknowledge | MOU |
| Admin | `/api/admin/users/:id/status` | Role target dibatasi sebagai User |
| Admin | `/api/admin/audit`, `/api/admin/invites` | Audit dan invite |
| Owner | `/api/owner/wallets`, `/api/owner/activity`, `/api/owner/audit` | Operasional legacy |
| Owner | `/api/owner/admins` | Buat/nonaktifkan Admin |
| Owner | `/api/owner/system` | Pause/resume aplikasi secara global; bukan Admin Winrate pause |
| Owner | `/api/owner/bootstrap` | Bootstrap legacy; belum membuktikan Owner siap |

## 4. Peta D1 aktual

| Kelompok | Tabel |
|---|---|
| Identity/session | `users`, `sessions`, `auth_identities`, `auth_attempts` |
| Saldo/ledger legacy | `wallets`, `ledger`, `idempotency_requests` |
| Ekonomi legacy | `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `positions` |
| Admin/sistem | `audit_logs`, `system_control`, `owner_guard`, `invite_codes`, `trade_open_rate_limits` |
| Pengalaman akun | `mou_documents`, `user_notifications` |
| Infrastruktur | `d1_migrations`; `_cf_KV` adalah tabel internal Cloudflare |

Temuan penting:
- `wallets` dan `ledger` saat ini adalah model aset legacy dengan kolom asset, available/locked units, dan event legacy. Mereka tidak otomatis menjadi ledger Koin yang sudah tervalidasi.
- `idempotency_requests` generik tersedia; belum ada operasi Koin yang memakainya.
- `audit_logs` generik tersedia dengan trigger immutable dari migrasi lama; belum ada policy audit Winrate.
- `system_control` menyimpan pause seluruh aplikasi oleh Owner. Ini tidak boleh dipakai sebagai pengganti pause Global pada Admin Winrate.
- Tidak ditemukan tabel atau object bernama/bertema coin, koin, round, ronde, winrate, policy, quota, reservation, atau outcome pada inventory schema yang diperiksa.
- Riwayat migrasi produksi berisi 22 migrasi dan berakhir di `0022_dipay_qris_invoices.sql`.

## 5. Kontrak Koin v1.1 yang belum mempunyai dependency aktif

| Kebutuhan produk | Dependency yang ada | Status |
|---|---|---|
| Saldo Koin tersedia/terpakai | Wallet generic legacy saja | Belum dipetakan/diimplementasikan sebagai Koin |
| Ledger Koin immutable | Ledger asset legacy | Belum ada event Koin tervalidasi |
| Provisioning/alokasi awal | User creation ada; alokasi Koin belum dibuktikan | Belum diketahui |
| Reservation modal ronde | Generic wallet locked units | Belum ada round reservation |
| Round create/status/history | Tidak ada route round | Tidak ada |
| Outcome server-side MENANG/KALAH | Tidak ada engine Koin | Tidak ada |
| Policy Winrate Global | Preview UI saja | Tidak ada persistence/resolver |
| Policy Winrate Per User | Preview UI saja | Tidak ada persistence/resolver |
| Probability / Batch Quota | Kalkulasi preview frontend | Belum menjadi server policy |
| Policy snapshot per ronde | Tidak ada round/policy schema | Tidak ada |
| Admin policy audit | Audit umum tersedia | Event Winrate tidak ada |
| Recovery/idempotent settlement | Generic idempotency ada | Belum ada state machine ronde Koin |

Sembilan layar Member dan panel Winrate yang ada merupakan kerangka UI/pratinjau; tidak boleh dihubungkan ke endpoint wallet/trading lama hanya agar tombol tampak berfungsi.

## 6. Temuan risiko dan tindak lanjut

| Issue | Severity | Evidence-based action |
|---|---|---|
| Wallet adjustment legacy menerima target `body.userId` tanpa validasi `users.role='user'` pada query mutasi | MEDIUM | Perketat target role server-side; uji User/Admin/Owner/unknown. Jangan gunakan route ini untuk kredit Koin sebelum perbaikan dan kontrak Koin tersendiri |
| Owner secrets tidak terpasang; Owner login dapat 503; `owner_guard` kosong pada query audit sebelumnya | HIGH | Verifikasi prosedur Owner recovery/bootstrap sebelum operasi Owner |
| Public MOU bearer UUID tidak menunjukkan expiry check pada handler | MEDIUM | Tetapkan expiry/revocation dan uji lifecycle |
| Password register minimum 6, password change minimum 10 | LOW | Selaraskan aturan dan tes |
| Main push dapat deploy Worker secara otomatis; tidak ada approval environment/manual gate dalam workflow yang ditinjau | HIGH | Gunakan branch/PR dan rancang kontrol deployment sebelum merge produksi |
| Live public HTTP smoke/screenshot tidak tersedia dalam bukti audit | HIGH/PARTIAL | Catat baseline browser/HTTP dan regression setelah perubahan |
| D1 restore/Worker rollback drill belum dibuktikan | HIGH | Siapkan backup, restore/rollback runbook dan lakukan drill sebelum migrasi produksi |

## 7. Pengujian yang tersedia dan celahnya

- `tests/member-koin-ui.test.mjs`: memastikan UI Koin local preview, empty states, dan interaksi nonaktif; bukan tes engine.
- `tests/stage1-visual-first.test.mjs`: menguji field/preview Winrate dan tombol simpan yang tetap nonaktif; tidak membuktikan persistence.
- `tests/role-isolation.test.mjs`: menolak sesi/role tertentu; belum merupakan matriks resource ownership A/B untuk semua API.
- `tests/admin-settlement-runtime.test.mjs`: menguji settlement posisi trading USDT legacy; bukan settlement Koin.
- `tests/public-landing-regression.test.mjs`: regresi source halaman publik; belum menggantikan HTTP smoke dan screenshot live.

**Hasil eksekusi test saat sesi ini:** belum dijalankan secara lokal karena source repository belum di-checkout ke runtime. Test suite pada commit sebelumnya yang dilaporkan CI bukan bukti baru dari sesi ini. Dokumentasi ini tidak menyatakan test lokal lulus.

## 8. Keputusan baseline

- **Gate 0: NO-GO.**
- Tidak ada source aplikasi, migrasi remote, data produksi, credential, atau deployment yang diubah dalam audit read-only.
- Semua route/data legacy tetap perlu dipetakan dan diisolasi dengan regresi sebelum penghapusan atau migrasi.
- Langkah implementasi pertama setelah baseline: rancang ledger/saldo Koin, reservation dan recovery di D1 lokal, serta resolver policy Global/Per User; baru lanjut ke migrasi additive dan API Koin.
