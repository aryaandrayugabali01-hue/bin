# BINER v1.1 — Rancangan Teknis Backend Koin dan Admin Winrate

**Tanggal:** 11 Desember 2026  
**Status:** rancangan teknis berbasis source dan D1 aktual; belum diterapkan.  
**Branch kerja:** `work/gate0-koin-engine-2026-12-11`  
**Acuan:** paket final Member v1.1, Addendum Koin, dan `docs/GATE0_DEPENDENCY_MAP_2026-12-11.md`.

## 1. Keputusan arsitektur

### 1.1 Pisahkan ekonomi Koin dari wallet/trading legacy

D1 aktif memiliki `wallets` dan `ledger` generik untuk aset legacy (USDT, IDR, BTC, ETH, HT, TEST) serta endpoint deposit, withdrawal, exchange, trading, dan settlement Admin lama. Endpoint `/api/wallet` juga menyajikan agregat aset lama. Memasukkan Koin ke tabel ini tanpa mengubah seluruh consumer akan mencampur closed-loop game dengan jalur uang/trading yang masih aktif.

**Rancangan:** buat satu model akun Koin dan satu ledger Koin otoritatif yang terpisah secara logis dari tabel wallet/ledger legacy, tetapi tetap di database D1 `biner-db` dan Worker `biner` yang sama. Jangan membuat database, Worker, repo, atau domain baru. Route Koin hanya membaca/menulis model Koin. Route legacy tidak menjadi fallback Koin.

Ledger Koin menjadi sumber event yang otoritatif. Tabel akun Koin merupakan materialized balance untuk pembacaan cepat dan wajib dapat direkonsiliasi terhadap jumlah seluruh event ledger. Satu Member mempunyai tepat satu akun Koin.

### 1.2 Satuan

- Game Koin disimpan sebagai integer minor units: 1 Koin = 100 minor units (1 minor unit = 0.01 Koin).
- Semua nominal permainan, saldo, modal, hadiah, kredit, debit, dan settlement dinormalisasi ROUND_UP ke 0.01 sebelum disimpan.
- Jangan gunakan floating-point binary untuk kalkulasi ledger. Parsing desimal menggunakan integer/BigInt.
- Konversi referensi aset berbeda: backend menggunakan konstanta tetap Rp100/Koin dan `ceil(price_idr / 100)` untuk menghasilkan harga referensi bilangan bulat Koin. Konstanta ini tidak ada pada UI dan bukan nilai tunai saldo Koin.
- Batas nilai setiap akun/round harus berada dalam safe integer range JS dan integer range SQLite; batas aplikasi ditetapkan eksplisit sebelum aktivasi.

## 2. Model data yang diusulkan pada D1 existing

Nama tabel/kolom berikut merupakan rancangan yang akan diuji pada migrasi lokal, bukan klaim bahwa tabel tersebut sudah ada.

### 2.1 `coin_accounts`

Satu baris per Member:
- `user_id` primary key dan foreign key ke `users(id)`;
- `available_minor` dan `reserved_minor` integer, keduanya tidak boleh negatif;
- `created_at`, `updated_at`;
- tidak menyimpan saldo tunai/IDR.

Akun baru dibuat dengan saldo nol. Migrasi additive melakukan backfill satu baris nol untuk akun `role='user'` yang sudah ada. Tidak ada saldo contoh 125000 Koin yang di-seed. Jumlah dan waktu alokasi awal nyata **belum diketahui**; Admin manual credit adalah satu-satunya jalur kredit yang disahkan addendum untuk tahap ini.

### 2.2 `coin_ledger`

Append-only:
- `id`, `user_id`, `event_type`;
- `available_delta_minor`, `reserved_delta_minor`;
- `available_after_minor`, `reserved_after_minor`;
- `reference_type`, `reference_id`;
- `actor_user_id`, `reason`, `idempotency_key`, `created_at`;
- unique key untuk mencegah event operasi yang sama ditulis dua kali;
- trigger menolak UPDATE/DELETE.

Event minimum: `ADMIN_CREDIT`, `ROUND_RESERVE`, `ROUND_WIN_SETTLEMENT`, `ROUND_LOSS_SETTLEMENT`, dan event kompensasi khusus hanya setelah ada keputusan baru. Ledger wajib menyimpan snapshot saldo setelah event untuk rekonsiliasi cepat, bukan menggantikan materialized account.

### 2.3 `coin_rounds`

Satu record per ronde yang telah diterima:
- identitas ronde, `user_id`, modal minor, instrumen, arah, durasi;
- status teknis `ACTIVE`, `SETTLED`, atau `RECONCILIATION_REQUIRED`;
- outcome internal `MENANG`/`KALAH` dipilih dan disimpan server saat ronde diterima, tetapi tidak pernah dikirim ke Member sebelum settlement; API hanya mengungkap hasil setelah `settle_at`;
- `accepted_at`, `settle_at`, `settled_at`;
- faktor kemenangan dan nilai kemenangan/total pengembalian bila MENANG;
- immutable policy snapshot: scope efektif, target winrate, versi Global, versi Per User bila ada, mode distribusi, batch ID bila dipakai, effective time, target user;
- referensi event reserve dan settlement, idempotency key;
- trigger menolak perubahan snapshot setelah ronde diterima.

Outcome server dipilih dan disimpan pada waktu penerimaan ronde, tidak dikirim ke client sebelum `settle_at`. Dengan begitu retry/restart tidak membuat hasil dipilih ulang. Status teknis dan hasil permainan disimpan terpisah. Tidak ada outcome DRAW/CANCEL/EXPIRED/TIMEOUT.

### 2.4 `winrate_policy_versions` dan `winrate_policy_audit`

Policy adalah versioned record yang tidak diedit in-place:
- scope `GLOBAL` atau `PER_USER`;
- `target_user_id` wajib tepat satu Member untuk PER_USER dan null untuk GLOBAL;
- `version`, `target_bps` (0–10000), mode `PROBABILITY` atau `BATCH_QUOTA`, batch size bila relevan;
- `effective_from`, `effective_until`, `enabled`, actor, reason, request ID, timestamp.
- unique `(scope, target_user_id, version)`.

Setiap perubahan membuat versi baru. `winrate_policy_audit` (atau audit log append-only existing dengan reference yang sama) mencatat before/after, actor, reason, effective time, versi, dan request correlation. Tabel audit memiliki trigger append-only.

Global pause dibuat sebagai kontrol policy Global versioned dan diaudit. Tabel `system_control` tidak dipakai karena itu adalah pause seluruh aplikasi oleh Owner, bukan pause Winrate.

### 2.5 `winrate_batches`

Batch dipisah oleh tuple `(scope, target_user_id, policy_version)`. Data:
- target winrate, ukuran batch;
- jumlah slot, wins/losses planned dan remaining;
- remainder pembulatan masuk/keluar;
- status `OPEN`, `COMPLETED`, atau `PARTIAL_CLOSED`;
- waktu mulai/selesai dan alasan penutupan.

Event assignment/outcome tiap ronde tersimpan pada `coin_rounds` dengan `batch_id`; perubahan/penutupan batch dicatat pada event audit. Batch Global tidak berbagi kuota dengan batch Per User. Policy update menutup batch lama secara parsial; ronde yang sudah diterima tetap memakai snapshot versi lama.

## 3. Resolver policy

Resolver berjalan di server saat ronde diterima:
1. Cari policy Global yang enabled dan berada pada rentang waktu efektif. Jika tidak ada atau Global paused, tolak pembuatan ronde untuk semua Member, termasuk yang mempunyai override.
2. Cari policy Per User yang enabled dan effective untuk `user_id` dari sesi. Jika ada, gunakan hanya target winrate dari versi Per User; jika tidak, gunakan target Global.
3. Mode distribusi, batch size, dan jadwal distribusi selalu berasal dari Global. Snapshot mencatat versi Global, versi Per User (bila ada), sumber target efektif, target, mode/batch/jadwal Global, dan effective time.
4. Client tidak pernah mengirim target winrate efektif sebagai nilai tepercaya.
5. Perubahan policy hanya memengaruhi ronde baru setelah effective time; snapshot yang sudah melekat pada ronde tidak berubah.

Rentang waktu disimpan UTC dengan interval `[effective_from, effective_until)`. Input Admin yang menggunakan WIB harus diparse eksplisit sebagai Asia/Jakarta sebelum disimpan.

## 4. Outcome engine

### 4.1 PROBABILITY

- Target disimpan dalam basis points 0–10000.
- Gunakan CSPRNG Web Crypto dan sampling tanpa bias modulo untuk bilangan 0–9999.
- MENANG bila hasil sampel kurang dari `target_bps`; selain itu KALAH.
- Jangan gunakan `Math.random()`, market candle, arah NAIK/TURUN, atau input client untuk memilih hasil.

### 4.2 BATCH_QUOTA

Untuk target `T` basis points, batch size `B`, dan sisa pembulatan `R_in`:
`wins_planned = floor((T * B + R_in) / 10000)`
`R_out = (T * B + R_in) mod 10000`
`losses_planned = B - wins_planned`.

Pada setiap ronde, server mengambil slot MENANG/KALAH tanpa pengembalian dengan probabilitas proporsional terhadap sisa kuota (wins remaining / slots remaining), menggunakan CSPRNG. Ini menghasilkan urutan acak dengan jumlah outcome penuh sesuai quota. Update slot kuota dilakukan dengan compare-and-swap dalam batch D1 agar dua request bersamaan tidak mengonsumsi slot yang sama.

Implementasi menetapkan pembagian kumulatif dengan sisa dibawa hanya ke batch berikutnya pada aliran scope dan pasangan versi policy yang sama: `numerator = target_bps * batch_size + remainder_in`; `wins_planned = floor(numerator / 10000)`; `remainder_out = numerator mod 10000`; `losses_planned = batch_size - wins_planned`. Ini menjaga jumlah menang kumulatif sesuai target tanpa mengubah kuota batch yang sudah dibuat. Remainder Global dan setiap Per User terpisah. Batch berikutnya hanya mewarisi `remainder_out` dari batch sebelumnya yang `COMPLETED` pada pasangan versi yang sama. Ketika versi Global atau Per User efektif berubah, batch lama ditutup `PARTIAL_CLOSED`; slot sisa dan remainder tetap tercatat dan tidak dibawa ke versi baru. Batch parsial tidak dinyatakan mencapai target batch penuh. Urutan slot dalam batch dipilih acak tanpa pengembalian berdasarkan wins/losses yang tersisa.

### 4.3 Payout

Faktor dipilih hanya setelah outcome MENANG dari himpunan integer `89..95` (mewakili 0.89–0.95). Dengan modal minor `M`:
`win_minor = ceil(M * factor_integer / 100)`
`total_return_minor = M + win_minor`.
Gunakan pembagian integer/BigInt. Contoh 0.01 Koin × 0.89 dibulatkan menjadi 0.01 Koin kemenangan; total return 0.02 Koin. Pada KALAH, seluruh reserve stake dikonsumsi dan tidak ada return.

## 5. Transaksi, idempotensi, reservation, settlement

### 5.1 Kredit manual Admin

- Path yang diusulkan: `POST /api/admin/koin/credit`.
- Aktor harus sesi Admin yang valid. Target harus ditemukan dengan `role='user'`; tidak menerima target Admin/Owner.
- Amount positif dinormalisasi ROUND_UP ke 0.01; reason wajib; Idempotency-Key wajib.
- Satu D1.batch menyimpan balance update, `coin_ledger` event `ADMIN_CREDIT`, audit append-only, dan penyelesaian request idempotency.
- Replay key+payload sama mengembalikan response lama. Key sama dengan payload berbeda -> 409. Tidak ada kredit tanpa ledger/audit atau ledger/audit tanpa update akun.
- Route `/api/admin/wallet/adjust` yang lama tidak digunakan untuk kredit Koin; target role lama belum dibatasi.

### 5.2 Reservation ronde

- Path yang diusulkan: `POST /api/koin/rounds`.
- Server mengambil Member dari cookie/session; `user_id` tidak diterima dari body.
- Validasi modal, durasi, simbol/market reference, arah, policy, saldo tersedia, dan idempotency key.
- Saat diterima, satu transaksi D1 mengurangi available, menambah reserved, menambah ledger `ROUND_RESERVE`, menyimpan round + immutable snapshot + outcome internal, mengonsumsi quota batch bila berlaku, dan menandai idempotency selesai.
- Pratinjau di browser tidak menahan/mengurangi Koin dan tidak membuat ronde.
- Semua update memakai conditional SQL dan memeriksa `meta.changes`; kegagalan satu langkah membuat seluruh batch rollback.

### 5.3 Settlement dan recovery

- Setelah `settle_at`, round diselesaikan satu kali melalui transaksi D1.
- MENANG: available bertambah sebesar modal + nilai kemenangan, reserved berkurang sebesar modal.
- KALAH: available tidak bertambah, reserved berkurang sebesar modal; modal menjadi sink permainan.
- Ledger event settlement, status round, notifikasi, audit, dan idempotency ditulis atomik.
- Unique reference `(round_id, settlement event)` dan status gate mencegah settlement ganda.
- Timeout/disconnect/Worker restart bukan outcome. Jika settlement belum commit, round tetap ACTIVE dan scheduler/permintaan berikutnya merekonsiliasi status server lalu retry dengan hasil tersimpan yang sama.
- Jika saldo/reservation/ledger mismatch, jangan melakukan hasil baru atau debit/kredit spekulatif. Tandai `RECONCILIATION_REQUIRED`, simpan incident/audit event, dan tahan round sampai rekonsiliasi terkontrol.

**Pemulihan otomatis:** Worker saat ini tidak memiliki schedule yang terkonfirmasi pada baseline. Sebelum membuat settlement otomatis untuk Member offline, verifikasi schedule Cloudflare aktif; bila tidak ada, tambahkan Cron Trigger pada Worker `biner` yang sama dan handler `scheduled` hanya setelah local tests dan approval perubahan deployment. Sebagai fallback UX, setiap request ringkasan/round juga dapat memanggil reconcile hanya untuk Member pemilik.

## 6. Route contract yang diusulkan

### Member

| Method | Route | Tujuan |
|---|---|---|
| GET | `/api/koin/summary` | Available, reserved, total, statistik ringkas |
| GET | `/api/koin/history` | Ledger milik sesi Member |
| GET | `/api/koin/winrate/effective` | Target efektif dan sumber GLOBAL/PER_USER |
| GET | `/api/koin/rounds` | Ronde aktif/riwayat milik Member |
| POST | `/api/koin/rounds` | Terima ronde, reservation, snapshot dan outcome |
| GET | `/api/koin/rounds/:id` | Detail ronde yang dimiliki sesi Member |

### Admin

| Method | Route | Tujuan |
|---|---|---|
| GET | `/api/admin/koin/winrate` | Baca Global/per-user policy dan version |
| PUT | `/api/admin/koin/winrate` | Buat policy version baru dengan reason/idempotency |
| POST | `/api/admin/koin/winrate/pause` | Pause/resume Global policy |
| GET | `/api/admin/koin/winrate/audit` | Riwayat perubahan policy |
| POST | `/api/admin/koin/credit` | Kredit manual ke satu Member |
| GET | `/api/admin/koin/rounds` | Analitik ronde Koin dan hasil aktual |

Semua route harus menggunakan sesi dan role yang tepat. Admin hanya dapat mengubah policy dan memberi kredit; Member hanya dapat membaca data miliknya dan membuat ronde sendiri. Owner role tidak otomatis mewarisi endpoint Admin.

## 7. Migration dan pengujian lokal

Migration yang diusulkan: `0023_koin_engine.sql`, additive-only:
- buat tabel akun/ledger/round/policy/batch/audit;
- backfill akun nol untuk Member existing;
- buat foreign key, check constraint, unique idempotency/reference, index owner+created;
- pasang trigger immutable pada ledger, policy audit, dan snapshot ronde;
- tidak drop, rename, update, atau menyalin saldo legacy.

Uji pada D1 lokal sebelum deploy:
1. schema migration dari baseline 22 migrasi, ulang apply idempotent/known migration state;
2. precision/ROUND_UP: 0.001→0.01; 1.231→1.24; 1.230→1.23; debit 0.001→-0.01;
3. credit Admin: role aktor, role target, reason, negative/zero, key replay, key reuse conflict, atomic rollback;
4. reservation: saldo cukup/tidak cukup, duplicate request, concurrent start, batch quota contention;
5. payout: seluruh faktor 0.89–0.95, kemenangan, kekalahan, nilai modal kecil, safe-integer bound;
6. policy: Global default, Per User override satu akun, fallback disable/expire, Global pause precedence, schedule boundary, version snapshot;
7. batch: exact quota, random order, remainder carry, isolated Global/Per User, partial close on policy change;
8. recovery: failure before/after transaction, Worker retry, settlement exactly once, reconciliation-required path;
9. ownership A/B, Member vs Admin vs Owner, hidden internal policy, route role target;
10. regression legacy routes, auth, public pages, market reference, mobile UI, and all existing tests.

## 8. Ketidaksesuaian UI Winrate lama yang harus dibersihkan

Source UI Admin yang ada saat baseline masih menyediakan preview field `Cakupan Grafik`, `Cakupan Durasi Ronde`, dan `Kelompok Pemain`. Spesifikasi final secara eksplisit melarang penambahan scope instrumen/grafik, durasi, atau kelompok pada UI final. Kontrol ini adalah sisa preview/prototype, bukan policy contract. Pada implementasi UI Admin berikutnya, hapus dari UI final dan dari payload/API policy; scope hanya `GLOBAL` dan satu target `PER_USER`.

`PER_USER` hanya mengubah target winrate. Mode, ukuran batch, dan jadwal distribusi diwariskan dari Global. Test yang sebelumnya mengharuskan kontrol scope grafik/durasi/kelompok harus diubah mengikuti spesifikasi final; jangan mempertahankan UI lama sebagai alasan mengubah ketentuan produk.

## 9. Hal yang belum diketahui / blocker sebelum implementasi penuh

- Alokasi awal sebenarnya: nominal, waktu pemberian, dan apakah hanya melalui kredit Admin. Mockup 125000 Koin adalah fixture, bukan seed produksi.
- Status target (misalnya akun FROZEN) yang boleh menerima kredit manual.
- Batas atas modal, saldo, kredit manual, dan batas panjang durasi ronde.
- Provider/simbol yang benar-benar mempunyai harga IDR tepercaya untuk seluruh instrumen. Source `getLiveAssetRateIdr()` yang ditinjau hanya menangani subset aset; konversi XAU/EUR ke IDR belum dibuktikan.
- Schedule/cron Worker aktif dan dukungan backup/restore D1.
- Penggunaan D1 local di runtime ini: source repository tidak berhasil di-checkout karena host GitHub tidak dapat di-resolve dari container. Oleh sebab itu rancangan belum diuji dengan `wrangler d1 --local` dan belum boleh dianggap tervalidasi.

## 10. Gate teknis

**Status: DESIGN READY FOR IMPLEMENTATION REVIEW; NOT IMPLEMENTED; GATE 0 NO-GO.**

Implementasi baru dapat dimulai pada branch ini setelah file source/migration lengkap tersedia di workspace uji. Tidak ada migrasi remote, perubahan source aplikasi, secret, atau deployment produksi yang dilakukan oleh rancangan ini.
