# Rancangan Teknis BINER Member v1.1
## Provisioning Koin, saldo, reservation, ledger, dan recovery

**Status:** DRAFT proposal teknis berbasis audit source dan skema D1 aktual; seluruh schema, unit Koin, route, timing outcome, dan recovery trigger baru tetap non-final sampai cocok dengan ZIP final dan acceptance Gate 0.  
**Acuan produk:** paket BINER Member v1.1 ACUAN FINAL Gate 0, disahkan 11 Desember 2026.  
**Baseline source:** branch qa/gate0-local-d1-migration-check, commit 5639bd278ec093d806cb0e0142267f6e1bcf39da.  
**Target:** Worker biner, binding DB, database biner-db yang sudah ada.  
**Perubahan pada pekerjaan ini:** dokumen rancangan saja. Tidak ada migration, mutasi saldo, atau perubahan data produksi.

---

## 1. Keputusan arsitektur

**Satu sumber saldo:** gunakan tabel wallets dan ledger yang sudah ada. Tidak dibuat wallet Koin kedua, ledger kedua, database baru, Worker baru, ataupun repository baru.

| Domain | Komponen existing / tambahan |
|---|---|
| Identitas dan pemilik | users, sessions, auth_identities existing |
| Saldo Koin | wallets existing, satu baris per user dengan asset KOIN |
| Riwayat mutasi | ledger existing, append-only |
| Idempotensi request | idempotency_requests existing |
| Akun Koin | koin_accounts baru |
| Ronde | koin_rounds baru |
| Reservation | koin_reservations baru |
| Policy Winrate | tabel policy dan batch baru, karena belum tersedia |
| Audit | audit_logs existing, append-only |
| Recovery | scheduled handler/Cron pada Worker biner existing |

Koin tidak dimasukkan ke konstanta ASSETS yang dipakai API exchange lama. Pembuatan wallet KOIN harus menggunakan statement khusus supaya KOIN tidak ikut menjadi aset yang bisa ditukar melalui endpoint legacy.

### Alasan teknis

Skema aktual sudah mempunyai:
- saldo tersedia dan terkunci pada wallets;
- dua delta ledger untuk available dan locked;
- idempotency key unik per user;
- trigger yang melarang UPDATE dan DELETE pada ledger;
- D1 batch yang menjalankan statement secara berurutan dalam satu transaksi.

Membangun struktur saldo kedua akan menciptakan dua sumber kebenaran. Struktur Koin baru hanya untuk siklus hidup akun, ronde, reservation, dan policy; nilai saldo tetap bersumber dari wallets dan event ledger.

---

## 2. Fakta aktual yang telah diverifikasi

Audit source branch dan pembacaan D1 produksi dilakukan read-only pada 11 Desember 2026.

### 2.1 Tabel aktual

**users**
- Primary key: id.
- Role: user, admin, owner.
- Status: ACTIVE, FROZEN, CLOSED.
- Identitas pemilik diambil dari session server-side, bukan dari user_id yang dikirim browser.

**wallets**
- Primary key gabungan: user_id dan asset.
- Foreign key user_id menuju users.id.
- Kolom saldo: available_units dan locked_units, keduanya INTEGER, default 0, CHECK non-negatif.
- Tidak ada kolom total_units.

**ledger**
- Kolom: id, user_id, asset, event_type, available_delta, locked_delta, reference_type, reference_id, idempotency_key, note, created_at.
- Unique constraint pada user_id dan idempotency_key.
- Trigger ledger_no_update dan ledger_no_delete membuat event immutable.
- Tidak ada kolom saldo before/after.

**idempotency_requests**
- Primary key gabungan: user_id, operation, idempotency_key.
- Menyimpan request_hash, status PROCESSING atau COMPLETED, response_json, created_at, completed_at.
- Belum ada status FAILED atau lease/lock expiry.

**positions**
- Merupakan model kontrak lama LONG/SHORT yang memakai margin, leverage, quantity dan harga.
- Tidak dipakai ulang sebagai tabel ronde Koin.

**audit_logs**
- Memiliki actor_user_id, action, entity_type, entity_id, metadata_json, created_at.
- Trigger audit_logs_no_update dan audit_logs_no_delete melarang perubahan/penghapusan.

**system_control**
- Satu singleton untuk pause/resume aplikasi secara global.
- Bukan penyimpanan alokasi Koin dan bukan policy Winrate.

### 2.2 Pola kode existing

- UNIT bernilai 100000000 pada helper nominal existing.
- ASSETS saat ini berisi USDT, IDR, BTC, ETH, HT, TEST. KOIN tidak boleh ditambahkan ke array tersebut karena array itu juga menjadi allowlist API exchange.
- Registrasi password dan Google membuat user serta wallet legacy menggunakan env.DB.batch().
- Helper beginIdempotency() membuat tiket PROCESSING, memeriksa Idempotency-Key dan hash payload, serta replay response COMPLETED.
- Helper runIdempotentBatch() menjalankan env.DB.batch() dan mencoba melepas tiket PROCESSING saat batch melempar error.
- Source trading/withdrawal lama sudah menunjukkan perpindahan available ke locked dengan ledger delta dalam satu batch.
- Worker export saat ini belum mempunyai handler scheduled dan wrangler.jsonc belum mempunyai Cron trigger.
- Tabel policy Winrate, ronde Koin, reservation Koin, serta endpoint Koin belum tersedia.

### 2.3 Fakta produk dan batas yang belum diketahui

Ketentuan produk final:
- Koin adalah poin game internal closed-loop non-cash.
- Top Up ditunda; deposit uang, withdrawal, transfer, exchange, jual-beli dan cash-out Koin berada di luar lingkup.
- Global adalah policy default semua akun. Per User aktif hanya mengoverride target winrate user target; mode, batch size, dan jadwal tetap mengikuti Global.
- Mode Winrate: PROBABILITY dan BATCH_QUOTA. Kuota batch Global dan setiap user override dihitung terpisah.
- Hasil final hanya MENANG atau KALAH.
- Kemenangan mengembalikan modal dan menambahkan nilai kemenangan; kekalahan menghilangkan seluruh modal.
- Faktor kemenangan dipilih per ronde menang dari 0.89 sampai 0.95 dengan langkah 0.01.
- ROUND_UP ke 0.01 adalah aturan final untuk nominal Koin.
- Preview tidak memutasi saldo. Sesudah backend menerima ronde, Member tidak dapat membatalkannya.
- Gangguan teknis bukan hasil permainan dan tidak boleh otomatis menjadi KALAH.

Hal yang belum ditetapkan acuan:
- Nilai dan mekanisme alokasi awal produksi per akun.
- Algoritma distribusi dan seed/entropy final untuk PROBABILITY.
- Aturan pembulatan sisa kuota batch serta cara pengacakan urutan slot batch.
- Detail implementasi generator outcome dan waktu persis penguncian faktor kemenangan.

Angka 125000.00 Koin pada mockup adalah fixture QA, bukan saldo awal produksi. Nilai alokasi awal dan mekanisme grant produksi tetap belum diketahui. Karena itu provisioning teknis membuat saldo awal 0.00 Koin.

---

## 3. Representasi Koin dan kontrak saldo

### 3.1 Satuan integer

**Proposal, belum dikunci:** kandidat satuan menggunakan 100000000 unit untuk satu Koin dan 1000000 unit untuk 0.01 Koin. ZIP final memberi contoh skala sumber 100 (12.697.500 menjadi 126975.00 Koin) dan secara eksplisit memerintahkan verifikasi satuan per sumber data. Karena itu pemetaan 1e8/1e6 pada tabel di bawah belum boleh dianggap kontrak Koin sebelum dibuktikan terhadap tipe/semantik field existing dan direkonsiliasi dengan contoh skala 100.

| Nominal layar | Nilai integer wallet |
|---:|---:|
| 0.01 Koin | 1000000 |
| 1.00 Koin | 100000000 |
| 10.00 Koin | 1000000000 |
| 125000.00 Koin | 12500000000000 |

Aturan parser Koin:
1. Input dibaca sebagai string desimal, bukan floating-point.
2. Parser Koin khusus membatasi dua angka desimal dan nominal positif.
3. Hasil parsing berupa integer aman/BigInt yang tervalidasi terhadap batas kolom INTEGER.
4. Semua nominal Koin wajib merupakan kelipatan 1000000 unit.
5. Pembulatan ROUND_UP dilakukan pada nilai absolut ke 0.01 sebelum tanda debit diterapkan.
6. Parser lama dan perilaku aset legacy tidak diubah.

Contoh final: 0.001 menjadi 0.01; 1.231 menjadi 1.24; 1.230 tetap 1.23; debit 0.001 menjadi -0.01.

### 3.2 Definisi saldo tunggal

Untuk satu akun Koin:

- Koin tersedia = wallets.available_units.
- Koin dipakai/terkunci = wallets.locked_units.
- Total Koin = available_units + locked_units.
- Reservation memindahkan available ke locked, sehingga tidak mengurangi total.
- MENANG mengembalikan modal yang di-reserve dan mengkredit nilai kemenangan.
- KALAH mengonsumsi seluruh modal yang di-reserve.
- Total tidak disimpan sebagai kolom ketiga. Total dihitung dari dua kolom authoritative.

Invariant:
1. available_units >= 0.
2. locked_units >= 0.
3. total = available + locked.
4. locked_units harus sama dengan jumlah reservation KOIN berstatus HELD.
5. Wallet KOIN harus cocok dengan agregat delta ledger KOIN, dimulai dari saldo nol saat akun Koin diprovision.
6. Setiap perubahan saldo harus memiliki event ledger yang berkaitan dalam transaksi D1 yang sama.
7. Semua query Member difilter menggunakan user_id dari session server-side.

### 3.3 Perhitungan payout tanpa floating-point

Simpan semua nilai Koin sebagai unit integer. Hitung payout dalam centi-Koin:

- stake_cents = stake_units / 1000000.
- payout_factor_bp bernilai 8900, 9000, 9100, 9200, 9300, 9400, atau 9500.
- profit_cents = ceil(stake_cents × payout_factor_bp / 10000).
- profit_units = profit_cents × 1000000.
- total_reward_units = stake_units + profit_units.

Contoh modal 10.00 dan faktor 0.90 menghasilkan profit 9.00 dan total hadiah 19.00. Modal 0.01 dan faktor 0.89 menghasilkan profit 0.01 setelah ROUND_UP dan total 0.02.

Winrate menentukan MENANG/KALAH. Faktor payout hanya menghitung hadiah setelah hasil MENANG. Arah NAIK/TURUN dan Market Reference tidak menentukan outcome.

---

## 4. Provisioning akun Koin

### 4.1 Row akun Koin

Tambahkan tabel koin_accounts:

~~~sql
CREATE TABLE IF NOT EXISTS koin_accounts (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','SUSPENDED','RECONCILIATION_REQUIRED')),
  provisioned_at TEXT NOT NULL
    DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_reconciled_at TEXT,
  recovery_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL
    DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
~~~

Satu User hanya mempunyai satu row akun Koin dan satu wallet dengan asset KOIN.

### 4.2 Jalur provisioning

**Registrasi password**
- Pertahankan INSERT users, enam wallet legacy, dan audit yang sekarang.
- Tambahkan INSERT wallet KOIN dengan available=0 dan locked=0.
- Tambahkan INSERT koin_accounts status ACTIVE.
- Kedua statement Koin masuk ke env.DB.batch() yang sama dengan pembuatan user.

**Registrasi Google**
- Tambahkan wallet KOIN dan koin_accounts ke batch yang sekarang membuat user/auth_identity/wallet legacy.
- Pastikan statement mengambil user_id dari identity yang benar-benar berhasil dibuat, bukan ID user request yang belum terkonfirmasi.

**Akun lama**
- Migration additive melakukan backfill wallet KOIN 0/0 dan koin_accounts untuk semua users role user.
- Status akun Koin mengikuti users.status: ACTIVE jika user ACTIVE, SUSPENDED jika user FROZEN atau CLOSED.
- Gunakan INSERT OR IGNORE agar backfill dapat dijalankan ulang tanpa kredit ganda.
- Backfill tidak mencatat ledger kredit karena tidak ada saldo yang diberikan.

**Akun baru dan akun lama**
- Seluruh Member yang memenuhi role user mempunyai row akun dan wallet KOIN.
- Akun admin/owner tidak menerima wallet KOIN Member.
- Tidak ada transfer saldo dari USDT, IDR, atau aset legacy lain ke KOIN.

### 4.3 Provisioning bukan alokasi saldo

Akun teknis dapat diprovision dengan saldo 0.00. Pemberian saldo terpisah melalui grant server-side yang terotorisasi, idempotent dan diaudit.

Event grant:
- KOIN_INITIAL_ALLOCATION untuk alokasi awal.
- KOIN_MANUAL_GRANT untuk pemberian manual berikutnya.
- available_delta positif, locked_delta nol.
- reference_type KOIN_ACCOUNT atau KOIN_GRANT.
- idempotency_key unik dan stabil untuk grant.
- Audit mencatat actor, alasan, penerima, nominal, dan reference.

Owner grant hanya boleh diaktifkan sesudah Owner authentication benar-benar diprovision dan diuji. Baseline saat ini belum membuktikan Owner login siap. Tidak ada grant produksi melalui browser/client.

---

## 5. Policy Winrate yang disnapshot pada ronde

Tabel policy tidak ditemukan pada D1. Tabel baru harus menyimpan sekurang-kurangnya:
- policy scope GLOBAL atau PER_USER;
- target_user_id untuk Per User;
- target_winrate basis points;
- mode PROBABILITY atau BATCH_QUOTA;
- batch_size untuk Kuota Batch;
- effective_from, active/paused status;
- policy version;
- actor, reason, created_at dan audit reference.

Resolver server:
1. Jika Global pause, tolak ronde baru semua akun.
2. Jika terdapat policy Per User aktif untuk user tersebut, gunakan policy itu.
3. Jika tidak, gunakan Global aktif.
4. Member menerima winrate efektif dan sumber policy GLOBAL/PER_USER sebelum konfirmasi.
5. Client tidak boleh mengirim atau memaksa effective_winrate, scope, version, mode, batch ID, outcome atau faktor payout.

Setiap ronde menyimpan snapshot immutable berupa scope, target winrate, policy version, Global policy version, Per User policy version bila ada, mode distribusi dan batch size dari konfigurasi Global, batch ID bila Kuota Batch, serta outcome server yang telah ditentukan untuk ronde tersebut. Per User hanya mengoverride target winrate; mode, batch size, dan jadwal mengikuti Global. Perubahan policy hanya berlaku pada ronde baru. Ronde yang telah diterima tetap memakai snapshot lama.

### 5.1 PROBABILITY

Hasil sampel setiap ronde mengikuti target winrate policy efektif. Outcome harus diambil oleh engine server-side dan disimpan permanen saat ronde diterima, agar Worker restart tidak menghasilkan undian ulang.

Kontrak hasil harus menyimpan versi algoritma serta bukti draw/entropy yang cukup untuk audit. Pemakaian Web Crypto/random source, distribusi sampel, seed/entropy, batas bias modulo, dan mekanisme verifikasi statistik harus dibuktikan pada Gate 0. Detail ini belum dapat diklaim tersedia pada source saat ini.

### 5.2 BATCH_QUOTA

Kuota MENANG/KALAH ditetapkan di dalam batch sesuai target. Batch Global dan setiap scope Per User dipisahkan. Setiap ronde menyimpan policy batch ID dan slot/urutan yang telah dialokasikan.

Batch harus mengunci kuota dan slot secara atomik saat ronde diterima, agar request paralel tidak mengambil slot yang sama. Slot outcome diacak oleh server dan tidak bisa dipilih client.

Aturan pembulatan sisa kuota, penutupan batch parsial, dan cara pengacakan slot harus disimpan sebagai versi algoritma/policy dan diuji. Jangan mengasumsikan pembulatan atau distribusi yang belum tertulis pada acuan. Engine tidak boleh mengklaim target kuota tepat sebelum aturan sisa batch tersebut ditetapkan dan teruji.

---

## 6. Model ronde dan reservation

### 6.1 Status teknis dan hasil

Pisahkan status teknis dari hasil:
- Ronde aktif: ACTIVE.
- Ronde terminal: SETTLED dengan outcome MENANG atau KALAH.
- Kondisi teknis: PROCESSING, TIMEOUT, DISCONNECTED, ERROR, RECONCILIATION_REQUIRED berada pada metadata/operational state yang tidak menggantikan outcome.

Tidak ada outcome seri, draw, batal, atau expired. Batal hanya menutup preview sebelum backend menerima ronde. Setelah acceptance, parameter ronde tidak berubah.

### 6.2 Tabel ronde

~~~sql
CREATE TABLE IF NOT EXISTS koin_rounds (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  reference_symbol TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('NAIK','TURUN')),
  stake_units INTEGER NOT NULL
    CHECK (stake_units > 0 AND stake_units % 1000000 = 0),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds > 0),
  started_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE','SETTLED','RECONCILIATION_REQUIRED')),
  outcome TEXT NOT NULL CHECK (outcome IN ('MENANG','KALAH')),
  policy_scope TEXT NOT NULL CHECK (policy_scope IN ('GLOBAL','PER_USER')),
  policy_version INTEGER NOT NULL CHECK (policy_version > 0),
  target_winrate_bp INTEGER NOT NULL
    CHECK (target_winrate_bp BETWEEN 0 AND 10000),
  distribution_mode TEXT NOT NULL
    CHECK (distribution_mode IN ('PROBABILITY','BATCH_QUOTA')),
  policy_batch_id TEXT,
  outcome_engine_version TEXT NOT NULL,
  outcome_evidence_json TEXT NOT NULL,
  payout_factor_bp INTEGER,
  profit_units INTEGER NOT NULL DEFAULT 0 CHECK (profit_units >= 0),
  total_reward_units INTEGER NOT NULL DEFAULT 0 CHECK (total_reward_units >= 0),
  create_idempotency_key TEXT NOT NULL,
  settled_at TEXT,
  created_at TEXT NOT NULL
    DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, create_idempotency_key),
  UNIQUE(id, user_id),
  CHECK (
    (outcome = 'MENANG'
      AND payout_factor_bp BETWEEN 8900 AND 9500
      AND payout_factor_bp % 100 = 0
      AND profit_units > 0
      AND total_reward_units = stake_units + profit_units)
    OR
    (outcome = 'KALAH'
      AND payout_factor_bp IS NULL
      AND profit_units = 0
      AND total_reward_units = 0)
  )
);

CREATE INDEX IF NOT EXISTS idx_koin_rounds_user_status
  ON koin_rounds(user_id, status, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_koin_rounds_recovery
  ON koin_rounds(status, ends_at);
~~~

Outcome dan faktor kemenangan ditentukan server dan disimpan ketika ronde diterima. API tidak membocorkan outcome/faktor kepada Member sampai ends_at dan settlement selesai. Ini memastikan recovery membaca keputusan yang sama, bukan menghitung outcome kedua kali.

### 6.3 Tabel reservation

~~~sql
CREATE TABLE IF NOT EXISTS koin_reservations (
  id TEXT PRIMARY KEY,
  round_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  amount_units INTEGER NOT NULL
    CHECK (amount_units > 0 AND amount_units % 1000000 = 0),
  status TEXT NOT NULL DEFAULT 'HELD'
    CHECK (status IN ('HELD','RELEASED','CONSUMED')),
  created_at TEXT NOT NULL
    DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  resolved_at TEXT,
  resolution_key TEXT,
  FOREIGN KEY (round_id, user_id)
    REFERENCES koin_rounds(id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_koin_reservations_user_status
  ON koin_reservations(user_id, status);
~~~

Satu ronde memiliki tepat satu reservation. Amount harus sama dengan stake pada round. State hanya bergerak HELD ke RELEASED untuk MENANG atau HELD ke CONSUMED untuk KALAH. Reservation terminal tidak boleh dikembalikan ke HELD atau dipindahkan dari RELEASED ke CONSUMED.

Tambahkan trigger BEFORE INSERT/UPDATE untuk menolak:
- reservation yang owner/stake-nya berbeda dari ronde;
- reservation HELD tanpa wallet KOIN yang sesuai;
- locked balance yang lebih kecil dari nilai reservation saat diselesaikan;
- perpindahan status yang tidak sesuai state machine;
- perubahan parameter atau policy snapshot ronde setelah diterima.

Trigger integritas akhir harus memeriksa bahwa perubahan reservation, wallet, ledger dan status ronde memiliki pasangan event yang tepat. Constraint/trigger yang melanggar invariant harus memakai RAISE(ABORT) supaya seluruh D1 batch rollback.

---

## 7. Event ledger Koin

Ledger existing tetap append-only. Setiap event Koin menggunakan asset KOIN dan reference yang mengarah ke grant, ronde, atau rekonsiliasi.

| Event | available_delta | locked_delta | Perubahan total |
|---|---:|---:|---:|
| KOIN_INITIAL_ALLOCATION | +grant | 0 | +grant |
| KOIN_MANUAL_GRANT | +grant | 0 | +grant |
| KOIN_ROUND_RESERVE | -stake | +stake | 0 |
| KOIN_ROUND_STAKE_RELEASE | +stake | -stake | 0 |
| KOIN_ROUND_WIN_PROFIT | +profit | 0 | +profit |
| KOIN_ROUND_LOSS_CONSUME | 0 | -stake | -stake |
| KOIN_RECONCILIATION_ADJUSTMENT | signed | signed | koreksi |

Semua nilai di atas adalah unit integer wallet.

### 7.1 Event penerimaan ronde

- Wallet available dikurangi stake.
- Wallet locked ditambah stake.
- Reservation dibuat HELD.
- Ledger KOIN_ROUND_RESERVE mencatat available_delta=-stake dan locked_delta=+stake.
- Total Koin tidak berubah.

### 7.2 Settlement MENANG

Dalam satu batch:
- locked dikurangi stake;
- available ditambah kembali stake;
- ledger KOIN_ROUND_STAKE_RELEASE: available +stake, locked -stake;
- available ditambah profit;
- ledger KOIN_ROUND_WIN_PROFIT: available +profit;
- reservation menjadi RELEASED;
- ronde menjadi SETTLED/MENANG.

Perubahan bersih total Koin = +profit. Modal tidak boleh dikreditkan dua kali.

### 7.3 Settlement KALAH

Dalam satu batch:
- locked dikurangi stake;
- available tidak ditambah;
- ledger KOIN_ROUND_LOSS_CONSUME: available 0, locked -stake;
- reservation menjadi CONSUMED;
- ronde menjadi SETTLED/KALAH.

Perubahan bersih total Koin = -stake. Tidak ada pengembalian modal atau kredit hadiah.

### 7.4 Idempotency key ledger

Gunakan key stabil:
- koin-grant:<grant_id>
- koin-round-reserve:<round_id>
- koin-round-release:<round_id>
- koin-round-profit:<round_id>
- koin-round-loss:<round_id>
- koin-reconcile:<adjustment_id>

Unique constraint existing pada user_id/idempotency_key menjadi lapisan anti-duplikasi. Gunakan reference_type KOIN_GRANT, KOIN_ROUND, atau KOIN_RECONCILIATION dengan reference_id yang sama dengan sumber event.

Koreksi tidak mengedit ledger lama. Koreksi selalu berupa event kompensasi baru yang mencatat actor, alasan, reference, dan audit log.

---

## 8. Transaksi atomik D1

Semua mutasi wallet, round, reservation, ledger, idempotency response, dan audit dilakukan melalui env.DB.batch() pada D1 yang sama. Dokumentasi Cloudflare menyatakan batch menjalankan statement berurutan dalam satu transaksi dan me-rollback seluruh batch jika statement gagal. Jangan menulis BEGIN/COMMIT manual.

**Perhatian penting:** UPDATE yang cocok dengan nol row tetap merupakan statement sukses, bukan rollback. Karena itu setiap prasyarat saldo/ownership/status harus diperiksa dengan conditional SQL, statement turunan harus diguard, dan trigger harus melempar ABORT pada transisi yang tidak valid. Pemeriksaan meta.changes di JavaScript saja setelah batch selesai tidak cukup untuk membatalkan perubahan yang sudah commit.

### 8.1 Penerimaan ronde / reserve

Urutan desain:
1. Verifikasi session User, koin_accounts ACTIVE, user ACTIVE, policy efektif, nominal, durasi, instrumen, dan saldo available.
2. Buat tiket idempotency menggunakan helper existing dengan operation koin-round-create dan request hash kanonis.
3. Dalam satu batch, conditional UPDATE wallet KOIN: available -= stake dan locked += stake, dengan syarat saldo mencukupi, akun masih ACTIVE, dan tiket masih PROCESSING.
4. INSERT round dengan snapshot policy/outcome yang sudah ditentukan server hanya jika conditional wallet update berhasil.
5. INSERT event KOIN_ROUND_RESERVE menggunakan key deterministik round ID.
6. INSERT reservation HELD yang memeriksa owner, amount, wallet dan event reserve.
7. Set idempotency COMPLETED dengan response penerimaan ronde hanya setelah reservation dan ledger cocok.
8. INSERT audit KOIN_ROUND_CREATED.

Jika saldo tidak cukup, tidak boleh ada round/reservation/ledger; Worker melepas tiket PROCESSING dan mengembalikan 409. Constraint, FK, atau trigger gagal menyebabkan seluruh batch rollback. Batch sukses baru dianggap diterima setelah semua perubahan yang wajib diverifikasi.

### 8.2 Settlement

Settlement dapat dipanggil oleh Cron atau pembacaan status ronde yang telah jatuh tempo. Keduanya menjalankan fungsi yang sama:
1. Reservation harus HELD, ronde ACTIVE, dan ends_at telah tercapai.
2. Tentukan transisi terminal berdasarkan outcome yang sudah tersimpan, bukan undian baru.
3. Conditional transition reservation ke RELEASED atau CONSUMED; trigger memeriksa wallet locked mencukupi.
4. Update wallet sesuai hasil.
5. Insert ledger release/profit atau loss dengan key deterministik.
6. Update ronde menjadi SETTLED hanya jika reservation dan event ledger yang diwajibkan telah ada.
7. Append audit settlement.

Unique event key dan state transition menjaga settlement hanya satu kali. Bila kondisi ronde/reservation/wallet/ledger tidak cocok, settlement dibatalkan dan akun masuk RECONCILIATION_REQUIRED.

### 8.3 Penanganan request duplikat

- User + operation + Idempotency-Key + payload sama: kembalikan response yang tersimpan.
- Key sama tetapi payload berbeda: 409 IDEMPOTENCY_KEY_REUSED.
- Request PROCESSING yang masih baru: 409 in progress.
- Unique(user_id, create_idempotency_key) pada ronde mencegah satu kunci membuat dua ronde.
- Settlement memakai round ID dan key event deterministik, bukan key baru setiap retry.

---

## 9. Recovery dan rekonsiliasi

### 9.1 State durable

Sebelum server mengirim respons accepted, database menyimpan:
- round ID dan pemilik;
- stake, arah, reference symbol, durasi, started_at, ends_at;
- policy snapshot lengkap;
- outcome dan versi engine;
- evidence draw/slot untuk audit;
- payout factor/profit jika outcome MENANG;
- reservation HELD;
- ledger reserve;
- wallet available/locked;
- idempotency response.

Countdown browser hanya tampilan. ends_at dan state database adalah otoritas.

### 9.2 Worker restart atau koneksi putus

- ACTIVE + HELD tetap tersimpan di D1 meskipun Worker restart.
- Ronde yang belum mencapai ends_at tidak disettle.
- Ronde yang sudah due disettle menggunakan outcome tersimpan dan settlement key sama.
- Jika settlement batch telah commit namun respons HTTP hilang, retry membaca SETTLED dan mengembalikan hasil yang sama.
- Jika settlement batch belum commit, transaksi batch sebelumnya telah rollback seluruh perubahan; recovery mengulang settlement dengan key yang sama.
- Jangan menghasilkan outcome/faktor baru saat retry.

### 9.3 PROCESSING yang tertinggal

idempotency_requests saat ini tidak mempunyai lease expiry atau FAILED. Tambahkan recovery khusus operasi Koin untuk PROCESSING yang lebih tua dari ambang operasional 5 menit.

**koin-round-create**
- Jika round, reservation HELD dan ledger reserve lengkap serta konsisten, rekonstruksi response dari D1 dan lengkapi tiket idempotency.
- Jika tidak ada round, reservation, atau ledger untuk request itu, tidak ada mutasi yang commit pada batch atomik; hapus tiket PROCESSING yang stale agar retry aman.
- Jika hanya sebagian record ada atau jumlahnya tidak konsisten, jangan mengulang debit. Set akun RECONCILIATION_REQUIRED dan tahan mutasi.

**koin-round-settle**
- Jika round SETTLED dan ledger/reservation cocok, return hasil tersimpan.
- Jika round ACTIVE, reservation HELD dan sudah due, jalankan settlement yang sama.
- Jika reservation terminal tetapi round belum SETTLED, atau event ledger tidak cocok dengan outcome, tandai RECONCILIATION_REQUIRED.

Setiap batch mutasi Koin harus memeriksa status tiket idempotency PROCESSING pada statement debit/settlement. Ini mencegah batch lama yang terlambat berjalan setelah recovery menutup tiket.

### 9.4 Rekonsiliasi saldo

Bandingkan tiga proyeksi:
1. wallets KOIN: available_units dan locked_units.
2. reservation HELD: SUM(amount_units) per user harus sama dengan locked_units.
3. ledger KOIN: SUM(available_delta) dan SUM(locked_delta) harus sama dengan saldo wallet sejak provisioning saldo nol.

Jika berbeda:
- set koin_accounts.status = RECONCILIATION_REQUIRED;
- catat nilai ledger, wallet, reservation, round/reference dan alasan di audit_logs;
- blokir create round dan grant akun tersebut;
- izinkan pembacaan read-only untuk investigasi;
- Owner meninjau bukti lalu menerbitkan KOIN_RECONCILIATION_ADJUSTMENT jika koreksi memang sah.

Dilarang mengedit/menghapus ledger, menebak hasil ronde, menghapus reservation, atau mengubah wallet langsung tanpa event koreksi. Recovery bukan mekanisme untuk menciptakan saldo.

### 9.5 Cron pada Worker existing

Tambahkan scheduled handler dan Cron trigger pada Worker biner yang sama:
- jadwal satu menit;
- sweep ronde ACTIVE dengan ends_at <= waktu server, dibatasi per invocation;
- settlement dengan fungsi idempotent yang sama dengan API Member;
- recovery stale PROCESSING Koin;
- rekonsiliasi akun yang baru dimutasi atau belum selesai diperiksa.

GET detail ronde milik Member juga boleh memicu settlement jika ends_at telah lewat. Cron adalah pemicu retry, bukan sumber outcome. Tidak ada infrastruktur baru.

---

## 10. Kontrak API minimum

Route berikut adalah rancangan baru, belum tersedia di source baseline.

| Method | Route | Auth | Perilaku |
|---|---|---|---|
| GET | /api/koin/wallet | User | available, locked, total, status, as_of |
| GET | /api/koin/ledger | User | ledger KOIN milik session aktif |
| GET | /api/koin/rounds | User | ronde milik session aktif |
| GET | /api/koin/rounds/:id | User | detail ronde; hasil hanya sesudah due dan settlement |
| POST | /api/koin/rounds | User | validasi, idempotency, reservation dan create |
| POST | /api/owner/koin/grants | Owner | grant terotorisasi dengan reason dan idempotency |
| POST | /api/owner/koin/reconcile/:userId | Owner | tindakan rekonsiliasi yang diaudit |

Semua User query mengambil user_id dari session. Jangan menerima user_id dari body sebagai sumber identitas. Owner grant/reconcile baru dibuka setelah Owner authentication siap; kondisi saat baseline belum membuktikan Owner siap.

Tidak ada route Top Up, deposit, withdrawal, transfer, exchange, atau cash-out Koin. UI Top Up tetap Segera Hadir/nonaktif.

---

## 11. Rencana migration additive

Migration berikutnya setelah 0022 adalah:

**0023_koin_accounts_rounds_reservations.sql**

Isi migration:
1. Buat koin_accounts.
2. Backfill wallets asset KOIN dengan 0/0 untuk role user.
3. Backfill status koin_accounts mengikuti users.status.
4. Buat koin_rounds dan index.
5. Buat koin_reservations dan index.
6. Buat tabel policy/version/batch dan audit linkage sesuai mode Winrate.
7. Buat trigger untuk owner/stake match, state transition, immutable snapshot dan reservation/wallet consistency.

Sifat migration:
- additive; tidak DROP/RENAME tabel lama;
- tidak mengubah saldo atau ledger asset lama;
- tidak mengkonversi USDT/IDR/BTC/ETH/HT/TEST ke KOIN;
- tidak menyisipkan saldo fixture 125000.00;
- aman dijalankan ulang untuk backfill;
- diuji pada D1 lokal fresh dan database fixture yang berisi akun lama;
- production D1 tidak dimigrasikan dalam pekerjaan rancangan ini.

Penting: migration tabel policy saja belum cukup untuk membuka POST round. Policy CRUD, resolver Global/Per User, PROBABILITY/BATCH_QUOTA engine, snapshot, dan audit harus selesai serta diuji.

---

## 12. Acceptance test Gate 0

### Provisioning
- Registrasi password membuat tepat satu row wallets KOIN dan satu koin_accounts.
- Registrasi Google membuat struktur yang sama.
- Backfill akun lama idempotent, saldo tetap 0/0.
- Akun non-Member tidak memperoleh wallet KOIN.
- Retry registrasi tidak menciptakan wallet ganda.
- KOIN tidak muncul di allowlist exchange legacy.

### Saldo dan presisi
- Total selalu available + locked.
- 0.01 Koin sama dengan 1000000 unit internal.
- ROUND_UP teruji untuk nilai positif dan debit.
- Floating-point tidak dipakai untuk mutasi.
- Tidak ada saldo available/locked negatif.
- Rekonsiliasi ledger cocok dengan wallet dan reservation.

### Reservation dan ronde
- Preview/Batal tidak membuat round, reservation, ledger, atau perubahan saldo.
- Satu konfirmasi yang diterima memindahkan stake available ke locked tepat satu kali.
- Request paralel tidak membuat available negatif.
- Idempotency replay tidak membuat round/reservation kedua.
- Payload berbeda dengan key sama ditolak.
- Parameter, policy snapshot, outcome dan factor tidak berubah setelah accepted.
- Outcome final hanya MENANG/KALAH.

### Settlement
- MENANG mengembalikan stake dan mengkredit profit satu kali.
- KALAH mengonsumsi stake sepenuhnya dan tidak mengembalikan modal.
- Faktor kemenangan hanya salah satu dari 0.89 sampai 0.95 dalam langkah 0.01.
- Formula modal 0.01, faktor 0.89 menghasilkan profit 0.01 setelah ROUND_UP.
- Retry, dua pemanggilan settlement paralel, dan Worker restart tidak menggandakan event.

### Winrate
- Global berlaku ke semua akun tanpa override aktif.
- Per User aktif override hanya user target.
- Batch Global dan Per User terisolasi.
- PROBABILITY dibuktikan secara statistik terhadap target dan engine version.
- BATCH_QUOTA dibuktikan sesuai batch size, aturan sisa, dan pengacakan slot yang disahkan.
- Pause Global mencegah ronde baru, tetapi tidak menahan settlement ronde yang sudah diterima.
- Member melihat target efektif dan sumber policy sebelum konfirmasi.

### Recovery dan isolasi
- Restart sebelum commit tidak menghasilkan mutasi parsial.
- Restart setelah commit tetapi sebelum response mengembalikan ronde yang sama.
- Stale PROCESSING dipulihkan tanpa duplikasi.
- Mismatch wallet/reservation/ledger membekukan mutasi dan membuat audit.
- Reconciliation adjustment append-only; ledger lama tetap immutable.
- Akun A tidak dapat membaca/mengubah saldo, ronde, reservation, ledger atau statistik akun B.
- Auth, Admin, Owner, legacy API isolation, dan seluruh halaman publik tetap lulus regresi.

---

## 13. Status rancangan dan Gate 0

**Draft proposal teknis: tersusun, tetapi belum disahkan sebagai kontrak implementasi.**

**Gate 0 keseluruhan tetap NO-GO sampai implementasi dan bukti invariant selesai.** Skema Koin, endpoint, policy persistence, outcome engine, Cron, dan saldo produksi belum aktif pada baseline.

Urutan implementasi:
1. Migration 0023 additive dan validasi pada D1 lokal.
2. Provisioning akun/wallet KOIN nol pada password, Google, dan akun lama.
3. API wallet, ledger, rounds dan reservation dengan idempotency.
4. Settlement MENANG/KALAH dan recovery Cron.
5. Policy Global/Per User, PROBABILITY dan BATCH_QUOTA, termasuk snapshot dan audit.
6. Acceptance concurrency/replay/restart/reconciliation, isolasi akun, auth/Admin/Owner, dan regresi halaman publik.

### Referensi struktur dan dokumentasi

- Baseline audit source/runtime: docs/GATE0_BASELINE.md.
- Cloudflare D1 Worker API, batch transaction: https://developers.cloudflare.com/d1/worker-api/d1-database/
- Cloudflare D1 SQL statements: https://developers.cloudflare.com/d1/sql-api/sql-statements/
- Cloudflare D1 best practices: https://developers.cloudflare.com/d1/best-practices/query-d1/
- Ketentuan produk: BINER Member v1.1 ACUAN FINAL Gate 0, README utama dan 02_KEPUTUSAN_PRODUK_FINAL.md.


## 14. Audit kesesuaian dengan ZIP final — 2026-12-11

Dokumen ini berada di bawah otoritas `README.md` pada paket `BINER_Member_v1.1_ACUAN_FINAL_Gate0`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Jika ada perbedaan, ZIP final berlaku. Item berikut adalah proposal teknis, bukan keputusan produk:

1. **Unit Koin:** angka 1e8 per Koin/1e6 per centi-Koin belum disahkan. README dan kontrak data memberi contoh skala sumber 100 dan melarang konversi database secara membabi buta. Audit tipe dan semantik setiap kolom sumber harus selesai lebih dulu.
2. **Alokasi awal:** 125000.00 Koin adalah fixture, bukan saldo produksi. Saldo provisioning 0.00 adalah default aman sementara, tetapi sumber grant, nominal, actor, dan otorisasi final tetap BELUM DIKETAHUI.
3. **Outcome timing:** menyimpan outcome saat ronde diterima adalah proposal recovery. ZIP mengunci policy snapshot saat ronde diterima dan mewajibkan hasil server-side, tetapi timing final pemilihan outcome/faktor belum dinyatakan eksplisit. Jangan menganggap desain timing ini sudah disahkan.
4. **Stale PROCESSING threshold:** 5 menit pada Bagian 9.3 adalah angka proposal. ZIP tidak menetapkan ambang waktu; nilai operasional harus dibuktikan/ditetapkan sebelum implementasi.
5. **Cron:** jadwal satu menit pada Bagian 9.5 adalah proposal. ZIP mewajibkan pemulihan berdasarkan record server, tetapi tidak menetapkan interval Cron. Worker existing harus diperiksa dan jadwal tidak boleh diasumsikan.
6. **Nama tabel, route dan migration:** `koin_accounts`, `koin_rounds`, `koin_reservations`, endpoint `/api/koin/*`, dan migration `0023` adalah rancangan kandidat. Kontrak data ZIP menyatakan nama tabel/field/route/payload bukan nama final dan harus diputuskan dari audit Tahap 0.
7. **Wallet/ledger reuse:** penggunaan `wallets` asset KOIN dan `ledger` existing adalah kandidat satu sumber saldo, bukan keputusan final yang telah lolos dampak. Harus dibuktikan bahwa legacy wallet, exchange, deposit, withdrawal, UI, Admin dan consumer lain tidak dapat memperlakukan KOIN sebagai aset ekonomi atau menampilkan jalur transaksi yang dilarang.
8. **Owner grant/reconciliation:** route Owner tidak dapat diaktifkan sampai provisioning dan role enforcement Owner terbukti. Baseline aktif belum menunjukkan Owner credential/bootstrap binding maupun owner_guard record.
9. **Reservation dan ledger invariants:** perpindahan available/locked, event ledger, idempotency, dan state transition di dokumen ini adalah usulan implementasi yang harus diuji pada D1 lokal/QA. Belum ada tabel atau mutasi Koin production.
10. **Cron/GET settlement:** pemicu Cron atau GET detail adalah opsi rancangan, bukan kontrak final. Kedua pemicu, jika dipakai, wajib memanggil satu settlement idempotent yang sama.

Sampai semua item tersebut dibuktikan dan Gate 0 mendapat GO, dokumen ini hanya bahan desain untuk tahap setelah Gate 0. Tidak ada migration, provisioning, saldo, ledger, round, outcome atau Worker production yang diubah oleh dokumen ini.
