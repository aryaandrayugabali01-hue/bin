# BINER v1.1 — Current State Audit (Phase 0)

**Tanggal:** 2027-01-01 (WIB). Audit source, GitHub, dan Cloudflare dilakukan read-only.
**Branch:** `arena/02e8dc21-bin` — PR #176 (jalur konsolidasi saat ini).
**Sifat:** read-only terhadap produksi. Tidak ada Worker, D1, secret, domain, traffic, user, Koin, atau ledger produksi yang diubah.
**Keputusan keseluruhan:** **`BINER_FULL_STACK_PRODUCTION_READY = NO-GO`** (lihat `docs/release/blockers.md`).

> Batas bukti: Cloudflare terhubung melalui sesi read-only pada audit 2027-01-01. Worker metadata, deployment versions, D1 metadata, secret-name inventory, dan SELECT D1 berhasil diperiksa. Tidak ada secret value yang dibaca; tidak ada write produksi. Halaman publik dan browser smoke exact-candidate belum diuji.

---

## 1. Repository & Git

| Item | Nilai | Bukti |
|---|---|---|
| Repo kanonis | `aryaandrayugabali01-hue/bin` | `git remote -v` |
| Branch kerja | `arena/02e8dc21-bin` (base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`) | `git rev-parse`/`git log` |
| HEAD kandidat saat audit | `7281b6c68c3e6d9e3ae796bfe26a56e0cbac263e` sebelum pembaruan authority dan regression guard pada unit kerja ini | PR #176 / GitHub branch ref |
| Commit terakhir | `docs(gate0): record exact-head CI, restore rehearsal and G0-537 local QA acceptance` | `7281b6c68c3e6d9e3ae796bfe26a56e0cbac263e` |
| PR #166 | OPEN / DRAFT / incompatible with owner decision; ditutup sebagai superseded pada unit kerja ini | GitHub PR #166 |
| PR #170 | OPEN / DRAFT; QA Owner/auth branch; integrasi yang sudah dikonsolidasikan berada di PR #176, perubahan lanjutan wajib direkonsiliasi exact-SHA | GitHub PR #170 / #176 |
| PR #175 | OPEN / DRAFT; guard BATCH_QUOTA telah diadopsi PR #176; diff tersisa harus diperiksa sebelum penutupan | GitHub PR #175 / #176 |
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
- **F-02 (fallback legacy UI, bukan blocker Member aktif):** `src/ui.js` masih menyimpan fungsi fallback lama (`depositView`, `withdrawView`, `exchangeView`, `tradeView`, `legacyTradeView`, dan state Dipay lama). Namun sebelum rendering, `render()` mengembalikan semua route Member di luar allowlist ke `home`; `memberNavTarget()` menolak route legacy; semua layar Member aktif dipetakan ke UI Koin. Regression test mengunci perilaku ini. Fungsi fallback tersisa adalah backlog P2, bukan blocker G0-7.

### 3.4 Auth/Owner/Admin
- Google OAuth pinned issuer/token/JWKS, state/nonce/PKCE S256, `email_verified`.
- Owner bootstrap: butuh `BINER_BOOTSTRAP_KEY` 64-hex/32-byte; `OWNER_USERNAME`/`OWNER_PASSWORD` untuk login langsung; dual rate limit IP+username; `env.DB.batch` atomik; cookie `biner_owner_session` 4 jam `SameSite=Strict`; `owner_guard` singleton.
- `auth_epoch` pada `users`/`sessions` (0035); guard `SESSION_GENERATION_CHANGED` pada mutasi (mis. status user, koin round) menggagalkan request yang generasinya berubah setelah `currentUser()`.
- Admin dibuat Owner via `/api/owner/admins` (PBKDF2, min panjang, audit), disable memutus sesi dan mempertahankan minimal satu Admin aktif.
- Assignment eksklusif Admin–Member (0039): unique partial index satu assignment ACTIVE per Member; trigger memvalidasi actor/target/release; trigger `koin_policy_*` menolak target yang tidak di-assign ke Admin tersebut.

---

## 4. Status live (read-only, diperiksa ulang 1 Januari 2027)

| Resource | Nilai terakhir terbukti | Sumber bukti | Dapat diverifikasi ulang di sandbox ini? |
|---|---|---|---|
| Worker `biner` | versi 89 (ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), deployment teramati v89 dengan 100% traffic. | Cloudflare GET versions/deployments, 2027-01-01 | Ya, metadata saja |
| D1 `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`) | migration terbaru 0028 (`0028_winrate_multiplier_contract.sql`); 24 tabel; owner rows=0; owner_guard=0; active admins=0; `admin_user_assignments` dan `koin_topup_orders` belum ada; Koin account/round rows=0; trigger stake live masih 100.000 Koin. | D1 metadata + SELECT aggregate + SELECT sqlite_master, 2027-01-01 (`rows_written=0`, `changed_db=false`) | Ya, read-only |
| Secret Worker (nama saja) | inventory hanya menunjukkan `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; tidak ada `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Nilai secret tidak dibaca. | Cloudflare GET `/workers/scripts/biner/secrets`, 2027-01-01 | Ya, nama saja |
| Domain `https://biner.my.id` | baseline browser Run 655 historis PASS; browser smoke exact-candidate dan public API pasca-rilis belum dijalankan dalam audit ini. | Run #655; belum ada smoke baru | Belum untuk browser/HTTP smoke |
| Environment GitHub `production` | workflow source memakai environment `production`; required reviewers/prevent-self-review live belum diverifikasi melalui endpoint yang dapat diakses. | workflow source + catatan API ruleset 403 sebelumnya | Belum |
| CI exact-head kandidat | CI run `53054179976` PASS dan restore `53054185785` PASS pada SHA parent `5483d0e8`; HEAD `7281b6` dan commit unit kerja ini wajib mendapat CI exact-head baru. | GitHub Actions | Ya |
| Backup/restore | restore rehearsal run `53054185785` PASS; schema-aware Worker rollback belum dibuktikan end-to-end; retensi Time Travel/plan tetap BELUM DIKETAHUI. | GitHub Actions workflow run | Ya, status |
| G0-537 Owner/Admin QA | QA acceptance lokal pada D1 disposable @ `5483d0e8` PASS; workflow CI khusus harus memiliki hasil final yang tercatat. | Evidence PR #176 / local QA record | Ya, evidence |

---

## 5. Yang berhasil diselesaikan pada unit kerja ini

- Merge PR #170 selesai dengan resolusi konflik yang mempertahankan kedua sisi (guard `GLOBAL_POLICY_MODE_RETIRED` + `readKoinJson` + `assignedMemberNotFound`; `scheduled()` awaited dua argumen PR #170 + rethrow).
- Tiga blocker test/runtime PR #170 diperbaiki (F-01 kontrol login, regex test restore workflow, ekspektasi test owner-admin).
- Matriks lokal penuh hijau pada exact HEAD: `source:pack`, `check`, `db:local` (sampai 0040), `CI=true npm test` 523/0/1.
- Dokumen Phase 0 dibuat: `docs/authority-register.md`, `docs/authority-conflicts.md`, `docs/audit/current-state.md`, `docs/release/blockers.md`.

## 6. Belum dikerjakan / terblokir

Lihat `docs/release/blockers.md` untuk daftar P0/P1/P2 dengan pemilik tindakan dan gate terkait.
