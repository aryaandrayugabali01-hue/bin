# BINER Member v1.1 — Gate 0 Audit

Tanggal audit: 11 Desember 2026 (WIB)  
Mode: read-only pada source, konfigurasi Cloudflare, dan D1 produksi; tanpa perubahan data, schema, atau deployment.  
Acuan: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.

## 1. Keputusan

**Gate 0: NO-GO untuk implementasi dan aktivasi produksi.** Keputusan bisnis provisioning, durasi, batas stake, decision engine, reservation, settlement, dan recovery telah diperbarui berdasarkan keputusan BOS tanggal 11 Desember 2026 dan dicatat pada Bagian 10.

Alasan Gate 0 masih terbuka:
1. Source dan D1 aktif belum memiliki model Koin, policy resolver, outcome engine, lifecycle ronde, maupun endpoint Admin Winrate.
2. Pemetaan pip_size per instrumen dan kontrak data tick live/historis pada timestamp expiry belum disahkan atau terbukti.
3. Baseline visual halaman publik belum memiliki screenshot tersimpan untuk pembandingan regresi.
4. Desain teknis final, implementasi, dan pengujian invariant atomic reservation, exactly-once settlement, DLQ/recovery, idempotency, dan isolasi akun belum tersedia.

Keputusan bisnis pada Bagian 10 menutup ketidakjelasan produk sebelumnya, tetapi tidak menggantikan kewajiban Gate 0 untuk membuktikan pemetaan dependency, baseline, keamanan, dan rancangan teknis sebelum migrasi. Tidak ada migrasi atau perubahan produksi yang dilakukan dalam audit ini.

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

Keputusan bisnis yang sudah ditetapkan BOS dicatat pada Bagian 10. Area yang masih memerlukan spesifikasi teknis atau bukti implementasi:

| Area | Status | Dampak |
|---|---|---|
| pip_size/aturan konversi harga menjadi pip per simbol | Belum diketahui | Ambang hybrid 2 pips tidak boleh dihitung dari selisih harga mentah |
| Provider market live dan dukungan tick historis bertimestamp presisi | Belum terbukti | Jalur 5 menit dan recovery belum bisa disertifikasi |
| Cara merekam freshness quote pada saat expiry | Belum dirancang | Aturan stale lebih dari 2 detik belum dapat ditegakkan secara auditabel |
| Atomic reservation, event ledger Koin, dan constraint saldo non-negatif | Belum diimplementasikan | Saldo belum aman dari race condition/double debit |
| Exactly-once settlement dan idempotency per ronde | Belum diimplementasikan | Risiko payout/refund ganda |
| DLQ, recovery worker, dan rekonsiliasi | Belum diimplementasikan | Ronde dapat tertahan dalam status teknis |
| Policy resolver Global → Per User pada waktu expiry dan batch isolation | Belum diimplementasikan | Target Admin belum dapat dipakai oleh engine |
| House/treasury Koin dan balancing settlement | Belum diimplementasikan | Tidak boleh menciptakan atau menghilangkan Koin |
| A/B ownership test pada data Koin | Belum dapat dilakukan | Isolasi data Koin belum terbukti |
| Screenshot publik sebelum perubahan | Belum tersimpan | Baseline visual belum lengkap |

## 8. Batas implementasi yang disarankan setelah Gate 0 GO

1. Tambahkan schema terpisah dengan prefix koin_* di D1 existing biner-db; jangan gunakan tabel wallets, ledger, atau positions sebagai saldo Koin.
2. Saldo memakai integer hundredths (dua desimal); account projection harus dapat direkonsiliasi dengan append-only Koin ledger. Nilai awal setiap akun adalah 0.00.
3. Provisioning/alokasi hanya melalui input manual Admin, dengan target user, nominal, alasan, actor Admin, idempotency key, dan audit event immutable. Top Up/pembayaran tetap nonaktif.
4. Policy Global dan Per User disimpan versioned dan di-resolve server-side pada expiry_timestamp sesuai aturan terbaru BOS. Catat policy context saat open dan policy_version_applied saat settlement.
5. Pisahkan decision engine dari ledger. Decision engine menghasilkan keputusan dan evidence; ledger menjalankan mutasi saldo dan posting hadiah/kerugian/refund satu kali.
6. Sediakan internal Koin house/treasury ledger account untuk menampung stake kalah dan mendanai profit/payout menang. Akun ini hanya satuan Koin non-tunai, tidak terhubung ke kas Rupiah, pembayaran, penarikan, atau konversi ekonomi.
7. Simpan snapshot kontrak immutable: duration, arah, stake, entry price, quote timestamp/source, entry/expiry timestamp milidetik, mode keputusan, policy context, dan tick/pip metadata. Simpan settlement evidence terpisah.
8. Status teknis dapat mencakup PENDING_SETTLEMENT, PROCESSING, SETTLED, VOID_REFUNDED, dan RECONCILIATION_REQUIRED. Hanya MENANG dan KALAH menjadi outcome permainan; VOID_REFUNDED mengembalikan 100% stake.
9. Untuk 5 menit, konversi selisih entry/closing ke pips memakai pip_size resmi per simbol; jangan membandingkan selisih harga mentah dengan angka 2.
10. Top Up tetap nonaktif; fixture 125000.00 tidak boleh dijadikan saldo produksi.

## 9. Daftar pekerjaan untuk menutup Gate 0

| Urutan | Pekerjaan | Kriteria selesai |
|---:|---|---|
| 1 | Tetapkan mapping pip dan data feed | pip_size per simbol, provider live, event timestamp, freshness, dan akses tick historis tersedia serta diuji |
| 2 | Finalisasi kontrak API/schema Koin | Prefix koin_*, constraint balance, provisioning manual, immutable round snapshot, ledger, audit, dan idempotency dirancang |
| 3 | Implementasikan reservation dan decision engine | Atomic available → locked, durasi/decision mode tervalidasi, policy Global/Per User di-resolve pada expiry, hybrid 5 menit teruji |
| 4 | Implementasikan settlement dan recovery | Win/loss/refund exactly-once, house Koin ledger, DLQ, historical tick recovery, stale-feed void/refund, dan rekonsiliasi lulus |
| 5 | Simpan baseline publik dan jalankan regresi | Route serta screenshot viewport disimpan; halaman publik tetap identik; seluruh test existing lulus |
| 6 | Uji isolasi serta operational safety | Akun A/B tidak dapat mengakses silang; role Admin, audit log, pause, race-condition dan fault-injection lulus |

**Kesimpulan final:** keputusan bisnis provisioning, durasi, batas stake, jalur keputusan, dan lifecycle telah ditetapkan pada Bagian 10. Backend Koin serta Admin Winrate belum diimplementasikan. Gate 0 tetap **NO-GO untuk migrasi dan aktivasi produksi** sampai mapping pip/feed, kontrak teknis, baseline publik, serta bukti invariant/isolasi selesai.


## 10. Addendum Keputusan Bisnis BOS — 11 Desember 2026

**Status:** keputusan bisnis disahkan BOS dalam instruksi 11 Desember 2026. Addendum ini adalah revisi terbaru terhadap ketentuan produk v1.1 yang bertentangan. Keputusan Koin non-cash, larangan Top Up, penarikan, transfer, dan penukaran, presisi dua desimal, faktor kemenangan 0.89–0.95, serta scope Global/Per User tetap berlaku sepanjang tidak diubah secara eksplisit di sini.

### 10.1 Provisioning dan saldo awal Koin

- Satu-satunya sumber provisioning/alokasi Koin adalah input manual Admin dari panel Admin.
- Nominal provisioning/alokasi awal setiap akun adalah **0.00 Koin**. Tidak ada seed saldo otomatis, bonus pendaftaran otomatis, atau penggunaan saldo fixture sebagai saldo nyata.
- Input manual wajib mengikat target akun, nominal, alasan, actor Admin, timestamp, reference, idempotency key, dan audit event immutable.
- Input manual Admin adalah penerbitan poin permainan internal, bukan pembelian/deposit/pembayaran Member.
- Koin dan house/treasury tetap closed-loop non-cash. Seluruh jurnal hanya dalam unit Koin; tidak ada rekening kas Rupiah, nilai tukar, payout uang, atau manfaat ekonomi.

### 10.2 Durasi dan batas nominal ronde

Durasi yang diperbolehkan:
- 15s = 15.000 milidetik.
- 30s = 30.000 milidetik.
- 45s = 45.000 milidetik.
- 60s = 60.000 milidetik.
- 5m = 300.000 milidetik.

Stake per ronde: minimum **100.00 Koin**, maksimum **50,000.00 Koin**, inklusif. Validasi dilakukan server-side. Nilai memakai integer cents/decimal arithmetic dan ROUND_UP ke 0.01 sesuai ketetapan produk.

### 10.3 Decision engine dan policy Winrate

Decision engine dipisahkan dari ledger. Engine memutuskan outcome dan menyimpan evidence; ledger menerapkan mutasi saldo berdasarkan keputusan final. Browser tidak pernah menentukan outcome.

| Durasi | Mode keputusan | Aturan |
|---|---|---|
| 15s | ADMIN_WINRATE | Hasil MENANG/KALAH mengikuti policy Winrate efektif pada waktu expiry |
| 30s | ADMIN_WINRATE | Hasil MENANG/KALAH mengikuti policy Winrate efektif pada waktu expiry |
| 45s | ADMIN_WINRATE | Hasil MENANG/KALAH mengikuti policy Winrate efektif pada waktu expiry |
| 60s | ADMIN_WINRATE | Hasil MENANG/KALAH mengikuti policy Winrate efektif pada waktu expiry |
| 5m | HYBRID_5M | Jika pergerakan absolut mencapai sekurang-kurangnya 2 pips, hasil mengikuti arah market live; jika kurang dari 2 pips, fallback ke policy Winrate |

Untuk durasi 5 menit:
- Ambil entry_price dari quote live tervalidasi saat server menerima pembukaan dan live_closing_price pada expiry_timestamp.
- Hitung delta_pips = abs(live_closing_price - entry_price) / pip_size. Ambang adalah pip, bukan selisih harga mentah.
- Jika delta_pips >= 2: CALL/NAIK menang bila closing lebih tinggi dari entry; PUT/TURUN menang bila closing lebih rendah dari entry. Pada kondisi ini Winrate Admin diabaikan.
- Jika delta_pips < 2: fallback ke ADMIN_WINRATE. Closing price sintetis untuk visual harus tetap berjarak kurang dari 2 pips dari entry dan diberi provenance synthetic, bukan quote market.
- Untuk durasi 15–60 detik, closing price penampil boleh diselaraskan minimal satu tick di atas/bawah entry sesuai outcome Winrate, tetapi wajib diberi provenance SYNTHETIC_FOR_DISPLAY. Harga ini bukan harga pasar dan bukan dasar settlement.
- Policy Global menjadi default; policy Per User aktif hanya mengoverride target akun tersebut. Resolver tetap server-side.

Mode Probability dan Batch Quota tetap mengikuti spesifikasi Admin Winrate. Slot Batch Quota harus dialokasikan atomik per policy version/scope/batch agar settlement paralel tidak melampaui kuota. Ronde selesai tidak dihitung ulang ketika konfigurasi berubah.

**Waktu pembacaan Winrate — revisi eksplisit:** aturan lama bahwa policy snapshot saat ronde diterima tidak berubah selama ronde berjalan direvisi untuk pemilihan policy settlement. Saat open, simpan immutable policy_context_at_open sebagai bukti konfigurasi ketika kontrak diterima. Saat expiry, resolver membaca policy Global/Per User yang efektif tepat pada expiry_timestamp, lalu menyimpan policy_version_applied, target, mode, scope, batch identity, dan alasan resolver pada settlement evidence. Perubahan policy dengan effective time setelah expiry tidak memengaruhi ronde. Dengan demikian perubahan policy di antara open dan expiry dapat memengaruhi outcome sesuai keputusan terbaru BOS; evidence saat open tetap dipertahankan.

### 10.4 Snapshot Reservation pada detik ke-0

Saat server menerima pembukaan, simpan kontrak immutable sekurang-kurangnya:
- round_id, user_id dari sesi terautentikasi, dan idempotency_key.
- duration_type (15s, 30s, 45s, 60s, 5m), direction (CALL/NAIK atau PUT/TURUN), dan stake_units.
- entry_price, entry_quote_timestamp_ms, entry_source, symbol, serta metadata pip_size/tick size yang digunakan.
- entry_timestamp_ms dan expiry_timestamp_ms dengan presisi milidetik.
- decision_mode (ADMIN_WINRATE atau HYBRID_5M).
- policy_context_at_open: policy version, target efektif yang ditampilkan, sumber Global/Per User, mode Probability/Batch Quota, dan batch metadata.
- reservation status, status teknis, dan hash/catatan request untuk audit.

**Atomic reservation:** satu transaksi D1 atomik harus (a) memverifikasi saldo tersedia mencukupi, (b) memindahkan stake dari available ke locked/reserved, (c) membuat round dan reservation record, dan (d) mencatat event ledger/idempotency. Saldo tidak boleh negatif. Retry dengan idempotency key yang sama mengembalikan round yang sama, bukan membuat penguncian kedua. Kegagalan sebelum round diterima tidak membuat round dan tidak mengurangi saldo.

### 10.5 Settlement dan posting ledger

Formula hadiah menang yang tetap berlaku dari keputusan produk v1.1: faktor kemenangan dipilih server per ronde menang dari 0.89–0.95 dengan langkah 0.01; nilai kemenangan = stake × faktor; total hadiah = stake + nilai kemenangan. Faktor kemenangan bukan Winrate.

| Outcome | Perubahan Koin Member | Perubahan Koin house/treasury |
|---|---|---|
| MENANG | Release stake dari locked kembali ke available satu kali; kredit nilai kemenangan satu kali | Debit nilai kemenangan satu kali |
| KALAH | Konsumsi seluruh stake dari locked satu kali | Kredit stake kalah satu kali |
| VOID_REFUNDED | Release/refund 100% stake locked kembali ke available satu kali | Tidak ada mutasi |

House/treasury adalah akun internal pembukuan poin Koin, bukan rekening bank, kas Rupiah, atau wallet yang dapat dicairkan. Kedua sisi jurnal harus balance. Posting ledger dan perubahan balance projection atomik/idempotent dengan reference ke round; satu round hanya boleh memiliki satu keputusan final dan satu set posting.

### 10.6 Recovery, feed failure, dan DLQ

- Saat expiry_timestamp_ms tercapai, round masuk PENDING_SETTLEMENT dan diproses settlement worker.
- Keterlambatan lebih dari 1.000 ms dari expiry memicu recovery melalui DLQ/queue retry. Recovery memproses record authoritative yang sama dan tidak membuat round, payout, atau refund duplikat.
- Untuk 15s–60s, recovery menggunakan policy yang efektif pada expiry_timestamp_ms, bukan konfigurasi pada saat worker pulih. Resolver, batch allocation, dan outcome wajib idempotent.
- Untuk 5m, jika worker terlambat tetapi feed menyediakan tick historis tervalidasi pada expiry_timestamp_ms, gunakan tick dengan event timestamp expiry, bukan harga saat recovery berjalan.
- Jika pada waktu expiry quote live lebih tua dari 2.000 ms, tidak ada quote valid sesuai freshness contract, atau tick historis tepat tidak tersedia/terverifikasi, round menjadi VOID_REFUNDED dan 100% stake dikembalikan. Sistem tidak boleh memaksa hasil dari harga basi.
- Jika outage feed stale >2 detik tepat saat expiry telah tercatat, keputusan void/refund berlaku. Tick historis hanya boleh dipakai pada kasus keterlambatan worker ketika evidence menunjukkan feed valid saat expiry.
- Error, timeout, disconnect, PENDING_SETTLEMENT, PROCESSING, DLQ, dan RECONCILIATION_REQUIRED adalah status teknis, bukan outcome permainan. Jangan mengubah kondisi teknis menjadi KALAH.
- Kegagalan sebelum round diterima tidak mengurangi available balance. Jika commit reservation berhasil tetapi respons client hilang, periksa idempotency/round authoritative sebelum retry atau refund.
- Recovery mencatat reason code, input quote/tick, policy version, actor sistem, retry count, dan referensi ledger dalam audit event.

VOID_REFUNDED bukan outcome permainan ketiga: outcome permainan tetap hanya MENANG/KALAH. UI riwayat boleh menjelaskan bahwa ronde dibatalkan sistem dan Koin dikembalikan penuh; metrik Winrate tidak memasukkan ronde void/refunded.

### 10.7 Matriks lifecycle final

| Durasi/kondisi | Sumber keputusan | Syarat hasil | Recovery |
|---|---|---|---|
| 15s, 30s, 45s, 60s | Admin Winrate | Policy efektif tepat pada expiry; Global fallback dan Per User override | DLQ; policy/batch di-resolve pada expiry; exactly-once |
| 5m, delta >= 2 pips | Live market | Arah closing live terhadap entry menentukan CALL/PUT | Gunakan tick historis expiry hanya bila feed terbukti valid saat expiry; jika stale >2 detik atau tick tidak valid/hilang, void dan refund 100% |
| 5m, delta < 2 pips | Admin Winrate fallback | Policy efektif tepat pada expiry; closing sintetis dalam rentang <2 pips | DLQ memakai tick historis expiry; jika evidence tick tidak valid/hilang, void dan refund 100% |

### 10.8 Hal yang secara eksplisit belum diketahui

1. pip_size setiap simbol/instrumen, aturan precision decimal, tick size, serta daftar simbol yang disetujui untuk HYBRID_5M.
2. Provider live yang menjadi sumber kebenaran, kontrak event timestamp, SLA freshness, dan ketersediaan API tick historis untuk expiry.
3. Apakah provider menjamin tick tepat pada expiry atau menyediakan resolusi tick/candle yang disetujui untuk recovery. Ticker yang tersedia pada repository belum membuktikan kemampuan historical lookup.
4. Mekanisme DLQ/queue retry yang tersedia pada Worker existing dan retensi quote/tick untuk audit.
5. Nominal minimum/maksimum stake dan pilihan durasi telah final pada addendum ini; batas tambahan per instrumen belum diketahui dan tidak boleh diasumsikan.

**Status Gate 0 setelah addendum:** keputusan bisnis utama lengkap untuk provisioning, durasi, stake, decision modes, reservation, settlement, dan recovery. Gate 0 tetap NO-GO untuk migration/deployment karena mapping pip/feed historis, kontrak schema/API, baseline halaman publik, dan bukti invariant/isolasi belum selesai.
