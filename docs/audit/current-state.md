# BINER v1.1 — Current State Audit (Phase 0)

**Tanggal:** 2027-01-01 (WIB). Audit source, GitHub, dan Cloudflare dilakukan read-only.
**Branch:** `arena/02e8dc21-bin` — merge PR #166 v1.1 (Top Up QRIS Dipay, 12 simbol, timeframe chart) di atas konsolidasi PR #170.
**Sifat:** read-only terhadap produksi. Tidak ada Worker, D1, secret, domain, traffic, user, Koin, atau ledger produksi yang diubah.
**Keputusan keseluruhan:** **`BINER_FULL_STACK_PRODUCTION_READY = NO-GO`** (lihat `docs/release/blockers.md`).

> Batas bukti: sandbox ini tidak memiliki `CLOUDFLARE_API_TOKEN` dan tidak dapat menjangkau `https://biner.my.id` (`curl` → TLS `SSL_ERROR_SYSCALL`, HTTP 000). Semua status live di bawah diambil dari bukti GitHub/akun Cloudflare yang sudah tercatat (Run 677 branch `audit/gate0-v11`) dan tetap ditandai **BELUM DIKETAHUI** bila tidak dapat diverifikasi ulang di sini.

---

## 1. Repository & Git

| Item | Nilai | Bukti |
|---|---|---|
| Repo kanonis | `aryaandrayugabali01-hue/bin` | `git remote -v` |
| Branch kerja | `arena/02e8dc21-bin` (base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`) | `git rev-parse`/`git log` |
| HEAD lokal | `2bb3d858276fe8300d7bb60bcd81b0d9357f04e5` | `git rev-parse HEAD` |
| Commit terakhir | `chore(gate0): consolidate PR #170 Owner/auth generation and Admin assignment QA` | `git log -3` |
| PR #166 | OPEN / DRAFT / CONFLICTING, head `751a1516…` (tidak digabung) | `gh pr view 166` (sesi ini) |
| PR #170 | OPEN / Draft, head `f27ce70f…` — sudah digabung secara lokal ke branch ini dengan resolusi konflik | `git merge origin/pr170` |
| PR #175 | OPEN / DRAFT, head `b09962dc…` — guard-nya sudah diadopsi via `89802ad` | `git apply` diff terverifikasi |
| Branch audit | `origin/audit/gate0-v11` @ `805631ab…` (Run 677, `GATE0_DECISION: NO-GO`) | `git fetch`/`git show` |
| Working tree | Bersih pada saat commit dibuat (dokumen ini ditambahkan setelahnya) | `git status --short` |

### Inventaris file (tracked)

- 185 file: `tests/` 80, `migrations/` 36, `docs/` 22 (+ dokumen baru ini), `public/` 18, `src/` 12, `scripts/` 8, `.github/workflows/` 3, `wrangler.jsonc`, `package.json`, `README.md`, `AGENTS.md`, `.gitignore`, `.dev.vars.example`.
- `.github/workflows/`: `deploy.yml` (Biner CI + job deploy production terproteksi), `biner-gate0-production-restore.yml`, `g0-537-qa-acceptance.yml`.

### Migrasi (36 file)

`0001…0033` berurutan, lalu `0035_auth_session_generation.sql`, `0039_admin_user_assignments.sql`, `0040_retire_batch_quota_write_paths.sql`. Nomor `0034`, `0036`, `0037`, `0038` tidak ada (PR #170 memakai slot itu untuk top-level naming; `0038_koin_market_master_v3_symbols.sql` hanya ada di PR #166 dan tidak diambil). `tests/file-hygiene.test.mjs` mengizinkan gap bernomor; urutan unik & menaik tetap diuji.

- Migrasi yang **belum** ada di produksi: `0029`–`0033`, `0035`, `0039`, `0040` (produksi masih `0028`, lihat §4).
- `0031_seed_global_winrate_50.sql` (versi PR #170 → branch ini) memilih actor Admin ACTIVE tertua; **gagal no-op bila belum ada Admin**.
- `0039` di branch ini awalnya memakai `released_by_role='owner'` (CHECK) dan `NEW.released_by_role<>'owner'` (trigger). Diverifikasi dengan `node:sqlite`: di SQLite, CHECK yang bernilai NULL **lulus**, dan `NULL <> 'owner'` juga NULL sehingga trigger tidak RAISE. Akibatnya UPDATE rilis assignment dengan `released_by_role=NULL` lolos kedua lapis (direproduksi: baris menjadi RELEASED dengan role NULL). Diperbaiki menjadi `IS 'owner'` / `IS NOT 'owner'` seperti PR #166 (`95c7eb70…`) dan ditambah regresi rilis NULL-role serta non-owner di `tests/admin-user-assignment.test.mjs` (6/6 pass). Lihat B-05 di `docs/release/blockers.md`.
- `0040` di branch ini memakai `DROP TRIGGER IF EXISTS` + `CREATE TRIGGER` untuk `koin_policy_batches_retired_insert/update` (PR #166 `CREATE TRIGGER IF NOT EXISTS`). Perilaku idempoten setara untuk fresh DB; `DROP IF EXISTS` lebih aman untuk re-run.

---

## 2. Kualitas & test (exact HEAD lokal)

| Pemeriksaan | Perintah | Hasil |
|---|---|---|
| Syntax Worker/module | `npm run check` | PASS (`node --check` untuk `src/index.js`, `src/ui.js`, `src/koin-engine.js`, `src/admin-member-assignment.js`) |
| Source pack | `npm run source:pack` | PASS — `src/index.js` 88.185 char → `src/index.js.gz.b64` (28.045 byte); `src/ui.js` 581.972 char → `src/ui.js.gz.b64` (165.129 byte); gunzip(source) byte-identik (diverifikasi inline) |
| Migrasi lokal | `npm run db:local` | PASS — sampai `0040_retire_batch_quota_write_paths.sql` (14 command awal + 11 command pada run kedua) |
| Unit + integration (default) | `npm test` | 503 pass, 0 fail, 18 skipped (integration env-gated) |
| Unit + integration penuh | `CI=true npm test` | **523 pass, 0 fail, 1 skipped** (532.664 ms) |
| Test yang di-skip pada `CI=true` | `tests/admin-assignment-restored-d1-http.integration.test.mjs` (`BINER_RESTORED_D1_INTEGRATION=1` tidak diset) | Skip eksplisit karena membutuhkan snapshot D1 produksi yang dipulihkan; bila dipaksa pada DB kosong, test **gagal** dengan pesan `test must run against a non-empty restored production snapshot` (dijalankan manual → gagal 1/1, benar fail-closed) |

Catatan kejujuran: `CI=true npm test` dijalankan **dua kali** pada HEAD ini; kedua run 523/0/1. Tidak ada test yang dihapus atau di-skip manual. 18 skip pada `npm test` default adalah gate env yang memang disengaja repo (`BINER_D1_RESTORE_INTEGRATION`, `BINER_OWNER_D1_INTEGRATION`, `BINER_RESTORED_D1_INTEGRATION`).

Perbaikan pada merge ini (semua beralasan benar/keamanan, bukan untuk membuat hijau):
1. `src/index.js` `controlLogin`: dihapus cabang 503 `CONTROL_LOGIN_NOT_CONFIGURED` untuk Admin yang (a) menyuruh operator mengisi secret `ADMIN_USERNAME`/`ADMIN_PASSWORD` (bertentangan dengan Owner-provisioned Admin) dan (b) membocorkan keberadaan akun Admin melalui status code. Kini kredensial salah selalu `401 INVALID_CREDENTIALS`.
2. `tests/production-backup-restore-workflow.test.mjs:293`: regex literal tidak valid (SyntaxError) yang membuat seluruh file test gagal, dan escaping regex yang salah terhadap assertion exact-SHA checkout workflow.
3. `tests/owner-admin-management.test.mjs`: ekspektasi source-test memakai nama variabel lama `managedAccount`; diselaraskan ke `managed` (perilaku yang diuji—`verifyPassword(password, managed.password_hash)` dan `managed.status === 'ACTIVE'`—tetap).

---

## 3. Temuan kode (branch ini)

### 3.1 Backend / routing
- Worker route API terdaftar: `/api/health`, `/api/config`, `/api/market`, `/api/auth/{register,login,logout,me}`, `/api/auth/google/{start,callback}`, `/api/profile`, `/api/profile/password`, `/api/notifications`, `/api/admin/{login,logout}`, `/api/admin/{users,invites,audit}`, `/api/admin/users/:id/{claim,status}`, `/api/admin/koin/*` (lewat `koin-engine.js`: `overview`, `policies`, `policies/global`, `policies/per-user`, `pause`, `audit`, `batches`, `accounts/:id/provision`), `/api/owner/{login,logout,bootstrap,admins,audit,system}`, `/api/koin/{account,policy,rounds,ledger}`.
- Legacy financial/Dipay/MOU routes → `410 LEGACY_FEATURE_DISABLED` sebelum akses D1 (`isLegacyFinancialApiRoute`), termasuk `POST /api/dipay/invoices`, `GET /api/dipay/invoices/:id/status`, `POST /api/dipay/callback`.
- Pause sistem: 503 untuk semua path kecuali `/api/owner/*`.
- Login Admin/Owner melakukan preflight kapabilitas schema (`auth_epoch`, `admin_user_assignments`) dan gagal tertutup dengan `AUTH_SCHEMA_UPGRADE_REQUIRED`/`ADMIN_ASSIGNMENT_SCHEMA_REQUIRED` bila DB belum dimigrasi.
- `scheduled()` (cron) tidak lagi menelan error settlement due-round (`throw error` → gagal terlihat).
- Body JSON tidak valid pada 5 route Koin POST → `400 INVALID_JSON` deterministik.

### 3.2 Koin engine
- `validateRoundInput`: simbol `['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']`, durasi `[15,30,45,60,300]`, stake 10.000–5.000.000 cents (100,00–50.000,00 Koin), profit 85–95%, multiplier total 18500–19500 bp.
- `resolvePolicy`: GLOBAL non-PROBABILITY / `batch_size != null` → `{configured:false, reason:'GLOBAL_POLICY_MODE_RETIRED'}` (fail-closed), GLOBAL fallback, PER_USER override.
- Ledger append-only (`koin_ledger`), akun materialized (`koin_accounts`), settlement atomik lewat `koin_round_apply_settlement` (0023, diperketat 0028).
- `koin-engine.js` **tidak** merujuk market/price/ticker/quote (outcome tidak bergantung data visual).

### 3.3 Market data & UI — **dua temuan terbuka**
- **F-01 (G0-6):** `/api/market` + `src/market-data.js` memakai provider Kraken/Binance/CoinGecko untuk basis `PAXG, BTC, ETH, BNB, SOL, XRP` (simbol `*USDT` + `USDT`), TTL 5 detik, stale maksimum 60 detik. **Tidak** memasok empat simbol resmi (`BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`) dan **tidak** memasok OHLC/timeframe `1m/5m/15m/30m/1H`. Member home merender empat simbol sebagai placeholder statis (“Feed visual belum tersedia”). Jadi Market Reference belum memenuhi G0-6 dan hak tampilan/komersial provider tetap **BELUM DIKETAHUI**.
- **F-02 (kebersihan legacy UI):** `src/ui.js` masih memuat `dipayInvoice` view (QRIS Dipay, nominal Rupiah), `depositView`/`withdrawView`/`exchangeView` (IDR), dan `legacyTradeView`. Endpoint backend-nya 410 dan navigasi Member utama hanya `home/results/arena/profile` + `data-page` koin (`help`, `sim-wallet`, `contracts`, `profit`, `account-settings`, `messages`, `koin-*`). Namun ada tombol `data-page="deposit"` (4×), `"withdraw"` (2×), `"exchange"` (2×), `"trade"` (6×) di `src/ui.js` yang dapat merender surface legacy dengan saldo Rp dan UI Dipay di browser meskipun mutasinya mustahil. Ini **bertentangan dengan** A1/A3 (tanpa konversi Rupiah, Top Up nonaktif) untuk pengalaman pengguna dan harus dihapus/dikunci setelah konfirmasi bahwa tidak dibutuhkan test legacy (lihat `docs/release/blockers.md` B-11).

### 3.4 Auth/Owner/Admin
- Google OAuth pinned issuer/token/JWKS, state/nonce/PKCE S256, `email_verified`.
- Owner bootstrap: butuh `BINER_BOOTSTRAP_KEY` 64-hex/32-byte; `OWNER_USERNAME`/`OWNER_PASSWORD` untuk login langsung; dual rate limit IP+username; `env.DB.batch` atomik; cookie `biner_owner_session` 4 jam `SameSite=Strict`; `owner_guard` singleton.
- `auth_epoch` pada `users`/`sessions` (0035); guard `SESSION_GENERATION_CHANGED` pada mutasi (mis. status user, koin round) menggagalkan request yang generasinya berubah setelah `currentUser()`.
- Admin dibuat Owner via `/api/owner/admins` (PBKDF2, min panjang, audit), disable memutus sesi dan mempertahankan minimal satu Admin aktif.
- Assignment eksklusif Admin–Member (0039): unique partial index satu assignment ACTIVE per Member; trigger memvalidasi actor/target/release; trigger `koin_policy_*` menolak target yang tidak di-assign ke Admin tersebut.

---

## 4. Status live (read-only, dari bukti terakhir yang tersedia)

| Resource | Nilai terakhir terbukti | Sumber bukti | Dapat diverifikasi ulang di sandbox ini? |
|---|---|---|---|
| Worker `biner` | v89, 100% traffic, `compatibility_date` dipakai 2026-11-16; bundle `index.js` 1.204.895 byte SHA-256 `da2456a6…` | PR #170 body; Run 676/677 | Tidak (tidak ada token CF; domain tak terjangkau) |
| D1 `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`) | migrasi `0028`; 24 tabel; `users.role='owner'`=0; `owner_guard`=0; Admin aktif=0; tabel `koin_*` kosong; `auth_epoch`/`admin_user_assignments`/`koin_topup_orders` belum ada; trigger stake 100.000 Koin; trigger batch INSERT/UPDATE belum ada | Run 666–677 | Tidak |
| Secret Worker (nama saja) | tidak ada `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`; hanya nama Admin legacy + Google | Run 676/677 | Tidak |
| Domain `https://biner.my.id` | baseline publik Run 655 PASS (48/48 capture, 28/28 HTTP, 26/26 visual pair); Run 676 mencatat v89 punya teks/Quote Arena lama | Run 655/676 | Tidak (`SSL_ERROR_SYSCALL`) |
| Environment GitHub `production` | `protected` tidak terverifikasi; API rulesets 403 (butuh Pro/publik); tidak ada reviewer formal | Run 674/677 | Tidak |
| CI exact-head kandidat | Biner CI run `53054179976` @ `5483d0e8` SUCCESS (deploy SKIPPED); run `53053206835` @ `11c5019e` SUCCESS. Riwayat PR #170/G0-537/restore sebelumnya gagal pra-runner (`runner_id=0`, `steps=[]`) | GitHub Actions | Ya (status via `gh`) |
| Backup/restore | **Restore rehearsal kandidat LULUS**: workflow run `53054185785` @ `5483d0e8` SUCCESS (export snapshot 0028 read-only → restore D1 lokal → migrasi kandidat → verifikasi → suite). Retensi/plan **BELUM DIKETAHUI** | `gh run view 53054185785` | Status via `gh`; eksekusi hanya di CI |
| G0-537 Owner/Admin QA | Lokal pada exact HEAD `5483d0e8`: `node scripts/run-g0-537-qa-acceptance.mjs` → PASS (Owner singleton, Owner-created Admin, Admin login boundary, Admin-attributed Global 50.00% PROBABILITY + audit; D1 lokal sekali pakai) | stdout run ini | Ya (lokal) |

---

## 5. Yang berhasil diselesaikan pada unit kerja ini

- Merge PR #170 selesai dengan resolusi konflik yang mempertahankan kedua sisi (guard `GLOBAL_POLICY_MODE_RETIRED` + `readKoinJson` + `assignedMemberNotFound`; `scheduled()` awaited dua argumen PR #170 + rethrow).
- Tiga blocker test/runtime PR #170 diperbaiki (F-01 kontrol login, regex test restore workflow, ekspektasi test owner-admin).
- Matriks lokal penuh hijau pada exact HEAD: `source:pack`, `check`, `db:local` (sampai 0040), `CI=true npm test` 523/0/1.
- Dokumen Phase 0 dibuat: `docs/authority-register.md`, `docs/authority-conflicts.md`, `docs/audit/current-state.md`, `docs/release/blockers.md`.

## 6. Belum dikerjakan / terblokir

Lihat `docs/release/blockers.md` untuk daftar P0/P1/P2 dengan pemilik tindakan dan gate terkait.
