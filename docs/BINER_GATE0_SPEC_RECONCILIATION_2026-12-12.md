# BINER v1.1 — Rekonsiliasi Final Spesifikasi Gate 0

**Tanggal pemeriksaan:** 12 Desember 2026 WIB  
**Acuan produk:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip` dan keputusan BOS/Addendum 10 pada sesi 11 Desember 2026.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Branch pemeriksaan:** `work/gate0-koin-engine-2026-12-11`  
**PR kandidat:** [#38](https://github.com/aryaandrayugabali01-hue/bin/pull/38)  
**Status Gate 0:** **NO-GO**. Dokumen ini adalah hasil code review terhadap kandidat, bukan bukti backend telah memenuhi semua invariant.

## 1. Tujuan dan keputusan pemeriksaan

Pemeriksaan ini membandingkan implementasi kandidat PR #38 dengan aturan final Koin, reservation, Admin Winrate, expiry, settlement, dan recovery. PR #38 dipilih sebagai branch kerja karena basisnya sudah mengarah ke `main` terbaru yang terverifikasi saat pemeriksaan (base SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`). PR #33–#37 merupakan kandidat lama dengan basis `main` yang lebih lama dan/atau pendekatan arsitektur yang berbeda. Jangan menggabungkan beberapa kandidat Koin secara paralel.

PR #38 **belum boleh digabung atau diaktifkan**. Ia menyediakan fondasi yang dapat dipertahankan, tetapi alur penetapan hasil saat ronde dibuka bertentangan dengan keputusan final yang mewajibkan policy efektif pada waktu expiry dan mode HYBRID_5M.

## 2. Fondasi kandidat yang dapat dipertahankan

| Area | Fakta dari branch PR #38 | Penilaian |
|---|---|---|
| Isolasi saldo | `coin_accounts` dan `coin_ledger` terpisah dari wallet/ledger lama | Pertahankan pemisahan ini |
| Provisioning | Akun Member dibuat dengan saldo `0.00`; trigger mencatat event `ACCOUNT_PROVISIONED` | Sesuai keputusan tanpa seed/bonus |
| Admin credit | Memvalidasi sesi Admin, target Member aktif, alasan, ROUND_UP 0.01, Idempotency-Key, saldo, ledger dan audit dalam D1 batch | Fondasi baik; lengkapi uji SQLite/runtime dan periksa batas nominal kredit |
| Policy | Versi Global dan Per User immutable; Per User tidak memiliki field mode/batch sendiri | Sesuai inheritance Global |
| Ledger | Trigger append-only dan idempotency unik per Member | Pertahankan; belum mencakup jurnal house/treasury |
| Reservation | Perubahan available ke reserved, ledger reserve, round, batch quota dan idempotency dilakukan dalam satu D1 batch dengan assertion jumlah perubahan | Fondasi dapat dipertahankan; snapshot dan waktu resolusi harus diubah |
| Akses | Route Member/Admin menggunakan role masing-masing | Lengkapi A/B resource ownership dan Owner/Admin separation |
| Scheduler | Worker memiliki handler settlement sweep dan Cron `* * * * *` | Hanya sweep satu-menit; tidak memenuhi SLA recovery 1.000 ms |

Fondasi di atas tidak mengubah status NO-GO selama temuan wajib pada bagian berikut belum diselesaikan.

## 3. Ketidaksesuaian wajib terhadap keputusan final

### 3.1 Durasi dan modal

- Implementasi `createRound` saat ini hanya menerima `durationSeconds === 60`.
- Kontrak final mengesahkan tepat lima durasi: `15s`, `30s`, `45s`, `60s`, dan `300s (5m)`.
- Implementasi saat ini menerima stake positif sampai batas safe-integer, tetapi belum membatasi minimum `100.00 Koin` dan maksimum `50,000.00 Koin`.
- Validasi durasi dan stake wajib berada pada server, bukan hanya kontrol UI. Simpan durasi dalam millisecond untuk snapshot waktu ronde, atau simpan keduanya dengan satuan yang eksplisit.

### 3.2 Policy dan outcome harus diputuskan pada expiry

Saat ini `findEffectivePolicy` dipanggil ketika ronde dibuat. `createRound` langsung memilih outcome probability/batch, faktor payout, profit, dan total return, lalu menyimpannya pada `coin_rounds`. Trigger migrasi mengunci outcome tersebut. Ini tidak sesuai dengan keputusan BOS terbaru.

Perilaku final:
1. Pada pembukaan ronde, simpan `policy_context_at_open` yang immutable sebagai bukti konteks saat reservasi diterima.
2. Ronde masuk status `PENDING_SETTLEMENT` ketika mencapai `expiry_timestamp`.
3. Resolver mengambil Global atau Per User yang efektif **pada timestamp expiry**, bukan waktu pembukaan dan bukan waktu worker memproses.
4. Per User hanya mengubah target Winrate untuk Member tersebut. Mode distribusi, ukuran batch, dan jadwal tetap diwarisi dari Global.
5. Simpan `policy_version_applied`, target, scope, mode, batch/slot, timestamp expiry, waktu resolusi, dan alasan resolver.
6. Policy yang berubah setelah expiry tidak boleh mengubah ronde tersebut.
7. Pemilihan slot Batch Quota harus atomik terhadap policy/version stream yang efektif pada expiry.

Konsekuensinya, outcome tidak boleh dikunci saat pembukaan. Perlu pemisahan state antara reservasi, resolusi, dan settlement. Snapshot pembukaan tetap immutable, sedangkan hasil hanya ditetapkan sekali oleh resolver expiry.

### 3.3 Decision mode dan bukti harga

Kontrak final:
- `15s/30s/45s/60s`: `ADMIN_WINRATE`.
- `5m`: `HYBRID_5M`.
- Untuk `5m`, hitung `delta_pips = abs(live_closing_price - entry_price) / pip_size`.
- Jika `delta_pips >= 2`, outcome mengikuti arah harga: NAIK menang jika closing lebih tinggi; TURUN menang jika closing lebih rendah. Admin Winrate tidak dipakai pada cabang ini.
- Jika `delta_pips < 2`, gunakan Admin Winrate aktif saat expiry. Harga penutupan sintetis harus tetap dalam jarak kurang dari 2 pips dan provenance-nya harus tersimpan.
- Untuk 15–60 detik, harga sintetis untuk tampilan harus sekurang-kurangnya satu tick di atas/bawah entry sesuai hasil Admin Winrate, dengan provenance `SYNTHETIC_FOR_DISPLAY`. Harga tersebut bukan market settlement.

Kandidat PR #38 belum menyimpan quote entry/closing, tick size, pip size, provider timestamp, source, data-quality evidence, atau provenance sintetis. Ia juga belum memisahkan decision engine dari ledger. Implementasi tidak boleh mengasumsikan chart visual sebagai bukti settlement.

### 3.4 Feed dan instrumen: hasil pemetaan source

Pemeriksaan modul `src/market-data.js` pada branch kerja menemukan:
- `getLiveMarketSnapshot()` menggunakan snapshot ticker publik dan mengisi `updatedAt` dengan waktu pengambilan di server; itu bukan timestamp event dari provider.
- `getLiveTradeMarketData()` memakai Binance Kline/Ticker/Depth dan fallback Kraken OHLC/Ticker/Depth.
- Cache market chart memiliki TTL sekitar 5 detik dan fallback stale sampai 60 detik.
- Simbol yang diterima modul chart: `PAXG`, `BTC`, `ETH`, `BNB`, `SOL`, `XRP`, dan `GOLD`; `EUR/USD` tidak tersedia.
- `GOLD`/XAU diwakili proxy PAXG, bukan feed XAU/USD spot yang identik.
- Tidak ditemukan stream tick yang diarsipkan atau API historical tick yang menjamin harga tepat pada expiry.

**Kesimpulan:** sumber chart yang ada belum memenuhi bukti tick historis tepat expiry. XAU/PAXG proxy dan EUR/USD juga belum mempunyai kontrak settlement yang sah. Instrumen HYBRID_5M belum dapat diaktifkan sampai provider, simbol, timestamp, freshness, pip/tick mapping, dan historical-tick retrieval dibuktikan. Nilai `pip_size`, presisi, dan tick size masing-masing instrumen masih **belum diketahui**.

### 3.5 House/treasury dan keseimbangan ledger

Kandidat sekarang hanya menulis event ledger pada akun Member:
- Menang menambah saldo Member sebesar modal + profit.
- Kalah mengurangi reserved Member tanpa counterpart house/treasury.
- Tidak ada akun internal house/treasury dan tidak ada posting lawan untuk profit maupun stake yang kalah.

Ini belum memenuhi aturan double-entry internal yang disepakati:
- Menang: locked principal dilepas ke available Member; profit dikreditkan ke Member sekali dan didebitkan dari house/treasury sekali.
- Kalah: locked stake dikonsumsi dan dikreditkan ke house/treasury sekali.
- Refund teknis: locked stake dilepas kembali 100%; tidak ada mutasi house/treasury.
- Semua posting harus seimbang, atomic, idempotent, dan terhubung ke satu settlement reference.

Akun house/treasury hanya akun ledger internal Koin. Itu bukan uang/IDR, bukan payment, bukan penarikan, dan bukan fasilitas cash-out.

### 3.6 Void dan recovery

Kandidat belum memiliki status/ledger `VOID_REFUNDED`, belum mempunyai `PENDING_SETTLEMENT`/DLQ, dan settlement sweep berjalan setiap menit. Saat ini:
- worker memproses ronde `ACTIVE` yang `settle_at <= now`;
- keterlambatan diproses di sweep berikutnya atau saat Member meminta history/detail;
- tidak ada pembuktian quote/tick sehat tepat di expiry;
- tidak ada aturan refund penuh karena stale feed.

Aturan final yang harus diimplementasikan:
1. Scheduler delay lebih dari 1.000 ms memicu mekanisme DLQ/recovery yang terukur dan tercatat.
2. Untuk 15–60s, recovery tetap menggunakan policy yang efektif pada expiry.
3. Untuk 5m, historical tick tepat pada expiry boleh dipakai hanya jika bukti feed menunjukkan feed sehat pada saat expiry.
4. Quote yang umurnya lebih dari 2.000 ms pada expiry, quote tidak valid, tidak ada bukti feed sehat, atau historical tick tidak valid menghasilkan `VOID_REFUNDED` dengan refund 100%.
5. Jika stale >2 detik tercatat pada expiry, keputusan void/refund tidak boleh ditimpa oleh tick historis yang datang belakangan.
6. `PENDING_SETTLEMENT`, `PROCESSING`, `DLQ`, `TIMEOUT`, `DISCONNECTED`, dan `RECONCILIATION_REQUIRED` adalah state teknis, bukan outcome MENANG/KALAH.
7. Void bukan outcome ketiga dan tidak dihitung dalam statistik Winrate.
8. Jika reservation committed tetapi respons hilang, pemulihan harus membaca idempotency/round authoritative terlebih dahulu; tidak boleh melakukan debit atau refund kedua.

Cron `* * * * *` pada kandidat dijalankan setiap menit menurut dokumentasi Cloudflare, sehingga tidak memenuhi SLA 1.000 ms. Pemeriksaan `wrangler.jsonc` juga hanya menemukan binding D1 dan Cron; belum ada binding Durable Objects atau Queues.

Dokumentasi Cloudflare saat pemeriksaan menyatakan:
- Durable Object Alarms dapat dijadwalkan pada presisi millisecond dan memiliki eksekusi at-least-once, tetapi alarm dapat tertunda hingga sekitar satu menit saat maintenance/failover; retry setelah kegagalan dimulai dengan backoff 2 detik dan memiliki batas retry default yang didokumentasikan. Jadi ini kandidat scheduler yang lebih tepat daripada Cron, bukan jaminan SLA 1 detik.
- Cloudflare Queues mendukung retry dan DLQ setelah batas percobaan konsumen, tetapi `delaySeconds` berupa integer detik (0–86.400), dan pengiriman bersifat at-least-once sehingga consumer harus idempotent. Queue dapat menjadi jalur retry/DLQ, bukan jam expiry millisecond.
- Desain yang perlu diuji adalah timer per round/shard (misalnya Durable Object Alarm) ditambah persistent pending state dan queue/DLQ untuk retry/reconciliation. Setiap event tetap harus menguji `expiry_timestamp` dari sumber waktu server, lalu menerapkan aturan stale-feed/void jika terlambat atau bukti tick tidak sah. Jangan menganggap scheduled alarm selalu tepat waktu.

Sumber resmi: [Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/), [Durable Object Alarms](https://developers.cloudflare.com/durable-objects/api/alarms/), [Queue Retries](https://developers.cloudflare.com/queues/configuration/batching-retries/), [Queue DLQ](https://developers.cloudflare.com/queues/configuration/dead-letter-queues/), [Queue JavaScript API](https://developers.cloudflare.com/queues/configuration/javascript-apis/).

Implementasi queue/alarm belum ditambahkan karena binding/namespace tersebut belum ada pada branch/config saat diperiksa. Pemilihan atau pembuatan resource harus tetap memakai Worker `biner` dan database `biner-db` yang sudah ada; verifikasi izin dan biaya sebelum mengaktifkan resource tambahan.

## 4. Hasil validasi PR kandidat

### PR #38

GitHub Actions run `48757417640`, validation job `149888319856`:
- Pack, dependency install, apply seluruh migration ke D1 lokal, provisioning nol, dan pemeriksaan append-only ledger: **lulus**.
- `npm run check && npm test`: **gagal pada 3 regresi UI Member** (#117, #118, #122).
- Kegagalan berkaitan dengan test lama yang masih mengharapkan layar Arena preview nonaktif dan seluruh kontrol UI-only, sedangkan branch telah menghubungkan layar ke Koin API. Test tersebut perlu diperbarui menjadi acceptance test API-backed dan tetap mempertahankan pemeriksaan non-tunai, isolasi wallet legacy, role, dan konfirmasi Member.
- Job deployment produksi dilewati karena event adalah Pull Request.

### PR #37

GitHub Actions run `48809357075`, validation job `150068270754`:
- Migration ke D1 lokal serta export/restore ke SQLite lokal: **lulus**.
- Uji runtime SQLite gagal pada `tests/koin-runtime-sqlite.test.mjs:182`: hasil round yang diharapkan `MENANG` masih `null` setelah jalur recovery yang diuji.
- Kandidat ini juga memakai provisioning Owner, outcome/policy yang sudah direncanakan saat pembukaan, durasi yang dikonfigurasi bebas, dan belum memiliki HYBRID_5M, house ledger, atau void refund. Karena itu tidak dipilih sebagai basis implementasi final.
- Job deployment produksi dilewati.

PR #33–#35 juga merupakan kandidat terdahulu dengan base `main` lebih lama. Jangan cherry-pick atau menggabungkan migrasi `0023` dari beberapa kandidat karena mereka menggunakan skema Koin yang tidak kompatibel.

## 5. Acceptance sequence sebelum Gate 0 dapat GO

### A. Koreksi desain dan skema
- Ganti state machine round menjadi reservasi → expiry pending → resolver → settlement/refund.
- Simpan snapshot opening immutable, quote/tick evidence, policy applied at expiry, resolver version/reason, decision mode, payout, synthetic provenance, dan terminal technical state.
- Tambahkan akun house/treasury internal dan jurnal seimbang untuk win/loss/refund.
- Definisikan unique idempotency/reference untuk satu reservation dan satu final settlement/refund per round.
- Tambahkan constraints, indexes dan trigger yang mencegah mutasi snapshot/jurnal serta transisi state ilegal.

### B. Implementasi dan uji runtime D1 lokal
- Validasi durasi persis `15000/30000/45000/60000/300000 ms` dan stake inklusif `100.00–50,000.00 Koin`.
- Uji Global, Per User override, policy schedule boundary, policy berubah setelah pembukaan tetapi sebelum expiry, policy berubah setelah expiry, dan fallback Global.
- Uji Batch Quota dengan slot assignment atomik saat expiry dan isolasi Global/Per User.
- Uji HYBRID_5M pada batas `delta_pips < 2`, `= 2`, dan `> 2`; arah naik/turun; invalid/stale quote; no historical tick; exact-expiry tick.
- Uji payout 0.89–0.95, saldo maksimum, akun house debit/credit, dan keseimbangan setiap journal entry.
- Uji idempotensi/concurrency, commit response lost, scheduler delay, DLQ retry, technical void, refund penuh, dan recovery tanpa settlement ganda.
- Uji owner A/B, Admin vs Owner vs Member, public route unchanged, dan seluruh regresi lama yang relevan.

### C. Market-data gate
- Putuskan provider yang memenuhi timestamp event, latency/freshness, quote validity, historical tick exact expiry, retention, rate limit, dan fallback.
- Buktikan simbol produk yang benar; jangan menganggap PAXG sama dengan XAU/USD atau mengganti EUR/USD secara diam-diam.
- Tetapkan pip size, precision, tick size dan aturan seri harga untuk setiap instrumen yang disetujui.
- Simpan evidence provider raw/reference, timestamp, quality state, dan checksum/source ID agar settlement dapat diaudit.

### D. Release gate
- Semua migration diuji dari baseline 22 migration pada isolated local D1.
- `npm run source:pack`, `npm run check`, semua unit test, semua SQLite/D1 integration test, auth/role matrix, dan public/member/admin UI regression harus lulus.
- Backup/restore serta rollback diuji.
- Hanya setelah bukti itu lengkap, siapkan perubahan produksi pada Worker `biner` dan D1 `biner-db` yang sudah ada. Tidak ada resource baru.

## 6. Batas perubahan dan status saat pemeriksaan

- Branch ini belum mengubah D1 remote, Worker produksi, secrets, data Member, atau halaman publik.
- Tidak ada migration `0023` PR kandidat yang diterapkan ke production.
- UI harus diperbaiki pada area setelah login; halaman publik yang telah disetujui tetap menjadi baseline yang harus dibuktikan tidak berubah.
- Business decision yang telah ditetapkan tidak dibuka ulang. Nilai feed/pip yang belum dibuktikan dicatat sebagai **belum diketahui**, bukan diisi dengan asumsi.

**Kesimpulan: PR #38 adalah satu-satunya kandidat yang layak dijadikan basis review lanjutan karena base-nya paling baru dan sudah memiliki fondasi Admin credit/ledger/policy; tetapi implementasinya masih belum sesuai kontrak expiry, HYBRID_5M, treasury, dan technical refund. Gate 0 tetap NO-GO sampai acceptance sequence bagian 5 selesai.**


## 7. Implementation checkpoint after remediation — 12 December 2026

### 7.1 Changes now present on the working branch

| File | Change | Verification boundary |
|---|---|---|
| `src/koin-round-rules.js` | Added a pure rules module listing the five approved durations, 100.00–50,000.00 Koin minor-unit bounds, one-tick synthetic display price for ADMIN_WINRATE, and HYBRID_5M market/fallback/refund decision helpers | Unit-tested; **not yet wired into `settleRound`** |
| `src/koin-engine.js` | Added server-side duration and stake parsing/validation. Round creation returns a technical 503 before idempotency or reservation until expiry resolver, recovery and balanced house ledger are integrated | API test proves no reservation/balance query occurs |
| `migrations/0023_koin_engine.sql` | D1 now constrains `stake_minor BETWEEN 10000 AND 5000000` and `duration_seconds IN (15,30,45,60,300)` | All migrations applied successfully to isolated local D1 |
| `src/ui.js` | Member Arena displays authorized duration options and the stake range. Five-minute option is disabled while feed evidence is unverified. Start-round button is disabled; the UI no longer sends a round-create POST while engine is blocked. Member summary/history/round/policy are read from Koin APIs | UI regression tests passed |
| `tests/koin-round-rules.test.mjs` | Added boundary tests for durations, stakes, ADMIN_WINRATE, HYBRID_5M at/above/below two pips, stale/missing feed, and proof that the policy is effective at expiry | Passed in current CI |
| `tests/koin-engine.test.mjs` and `tests/member-koin-ui.test.mjs` | Added API fail-closed tests and updated obsolete UI-only expectations into API-backed/non-cash/disabled-round acceptance assertions | Passed in current CI |

The create-round API guard returns:
- `400 INVALID_DURATION` for durations outside the exact approved set.
- `400 STAKE_OUT_OF_RANGE` for stake outside the inclusive approved bounds after ROUND_UP to 0.01.
- `503 HYBRID_5M_FEED_NOT_READY` for 300 seconds until exact-expiry feed contract/evidence is implemented.
- `503 ROUND_ENGINE_NOT_READY` for 15–60 seconds until policy-at-expiry resolution, recovery, and house settlement are integrated.

These 503 responses occur before reservation/idempotency writes; a failed request cannot lock or debit Member Koin.

### 7.2 Resolver helper behavior covered by tests

- ADMIN_WINRATE requires explicit proof that the policy is effective at expiry. Without it the helper returns `RECONCILIATION_REQUIRED` with no outcome.
- For the 5-minute branch, invalid/stale quote evidence, missing exact-expiry historical tick, or feed not healthy at expiry returns `VOID_REFUNDED` with `houseLedgerMutation=false`.
- At `deltaTicks >= 2 × pipSizeTicks`, the helper selects market direction and does not use the Admin target.
- Below two pips, the helper requires both active policy and explicit expiry-effective policy evidence before using the policy ticket. Synthetic output is marked `SYNTHETIC_FOR_DISPLAY`.
- Tests use integer ticks to avoid binary floating-point comparison at the two-pip boundary. Instrument-specific pip/tick mapping itself remains unapproved and **belum diketahui**.

### 7.3 Latest CI result

Current tested branch head: `3c4e36cc920b0f796efacbbbd25df1b40894771f`.

GitHub Actions:
- Run `48876325321`; validation job `150305901635`: **success**.
- `npm run source:pack`: passed.
- Apply all migrations to isolated local D1: passed.
- Verify zero-balance Koin account provisioning and append-only ledger: passed.
- `npm run check && npm test`: **400 tests passed, 0 failed**.
- Production Worker deploy job `150306337881`: **skipped** because this is a Pull Request event.

The previous failing UI tests #117/#118/#122 are now replaced by assertions that enforce the live read APIs, non-cash boundary, approved durations, and server/UI fail-closed behavior. Their old failures are historical and superseded by this successful run.

### 7.4 Still not implemented — Gate 0 blockers

Passing the current CI does not make the Koin round engine production-ready. Specifically:
1. `settleRound` still relies on outcome/payout prepared at round opening. It does not call the new helper or resolve Global/Per User policy effective at expiry.
2. The `coin_rounds` schema still requires a final MENANG/KALAH outcome on creation and has no complete `PENDING_SETTLEMENT` → resolver → final settlement/technical refund state machine.
3. Member-only ledger postings remain; the balanced internal house/treasury journal for win/loss and no-house-mutation refund path is not implemented.
4. `VOID_REFUNDED` is not yet persisted or processed as a full 100% release from reserved to available Koin.
5. Exact expiry tick retrieval, feed timestamp contract, quote freshness evidence, approved symbol list, pip size, tick size and precision mapping are not established. Current chart/cache feed is not accepted as a settlement feed.
6. Durable retry/DLQ and measured late-scheduler recovery are not implemented. Current minute Cron does not satisfy the 1,000ms recovery requirement.

**Decision remains: GATE 0 NO-GO / PR #38 KEEP DRAFT / NO MERGE / NO PRODUCTION DEPLOY.** The current round block is a protective control, not a claim that settlement is complete. Only the existing Worker `biner`, D1 `biner-db`, repo and domain remain in scope; no new production resource or remote migration has been created.


## 8. Latest D1 and ledger validation — 12 December 2026

### 8.1 Pending/expiry state schema

Migration `0023_koin_engine.sql` has now been revised before any production application:
- A round can be inserted without a game outcome. Opening policy context is retained separately from policy fields to be resolved at expiry.
- Technical states now include `ACTIVE`, `PENDING_SETTLEMENT`, `PROCESSING`, `DLQ`, `RECONCILIATION_REQUIRED`, and terminal `VOID_REFUNDED`; terminal `SETTLED` requires MENANG/KALAH.
- D1 rejects outcomes before SETTLED, direct ACTIVE→SETTLED, mutation of accepted snapshot, mutation of resolved facts after terminal state, and deletion of round rows.
- The tested technical refund path is `ACTIVE → PENDING_SETTLEMENT → PROCESSING → VOID_REFUNDED`; refund has no game outcome and no win/profit/return amount. The actual Member reserved-balance release remains to be implemented in the settlement transaction.

### 8.2 House counter-ledger

New immutable table `coin_house_ledger` provides a signed counter-posting paired to the Member ledger:
- `ADMIN_CREDIT_ISSUANCE`: negative amount, paired to Member's positive manual credit.
- `ROUND_WIN_PROFIT_DEBIT`: negative profit amount, reserved for future round settlement.
- `ROUND_LOSS_STAKE_CREDIT`: positive lost stake, reserved for future round settlement.
- Each posting references exactly one Member ledger row, is unique by Member ledger reference/idempotency key, records actor and reason, and cannot be updated/deleted.
- Admin Credit now posts both ledger entries, account update, audit event and idempotency completion in one D1 batch. Failure rolls back both ledger entries. A replay cannot create a second house posting.
- House deltas are internal Koin book entries only. They are not cash or withdrawable amounts; this model does not infer an external funding/payment mechanism.

### 8.3 Scheduler safety

- `runKoinSettlementSweep` and member `settleDueRounds` now fail closed while `KOIN_ROUND_ENGINE_READY=false`. The previous settlement path no longer reads or settles rows while the expiry resolver and balanced round journal are incomplete.
- CI includes an assertion that the blocked scheduler returns zero and does not query D1.
- The Cron trigger still runs every minute, so the operational recovery/DLQ timing requirement is unresolved. No Queue or Durable Object resource has been provisioned.

### 8.4 Latest verification

Tested code head: `5f2e70607154802c13c4c6631c4f652664096f5d`.

GitHub Actions run `48878442625`:
- Pack source and install dependencies: passed.
- Apply all migrations in isolated local D1: passed.
- Verify zero-balance provisioning, immutable Member ledger: passed.
- Verify paired Member/house deltas sum to zero, house append-only constraint and sign guard: passed.
- Verify expiry state transitions, pending round with NULL outcome, direct terminal settlement rejected, technical refund state and immutable snapshot/resolution facts: passed.
- `npm run check && npm test`: **401 passed, 0 failed**.
- Production Worker deploy job `150313892312`: skipped (Pull Request event).

This is stronger local validation, not production activation. It does not assert that round settlement is complete.

### 8.5 Remaining integration blockers

- Implement the actual transition `ACTIVE → PENDING_SETTLEMENT`, read policy by the round's exact expiry timestamp, assign Batch Quota atomically at expiry, call the resolver once, then post the balanced Member/house settlement.
- Implement full `VOID_REFUNDED` with available += locked stake and reserved -= locked stake in one idempotent transaction; no house posting.
- Wire payout factor 89–95 to the winner's settlement and pair it to a negative house counter-entry. Wire lost stake to a positive house counter-entry. Ensure aggregate Member movements + house movements are zero for every final posting.
- Resolve and approve the asset quote contract, exact expiry tick/historical evidence, quote age/freshness, symbol mapping, pip/tick size and price precision. Values not supplied/verified remain **belum diketahui**.
- Implement supported retry/DLQ and measure scheduler lateness/technical void behavior. The existing one-minute Cron cannot prove a 1,000ms recovery guarantee.
- Complete concurrency, response-loss, Member A/B isolation, role matrix, backup/restore and rollback acceptance tests before enabling the round engine.

**Decision: GATE 0 NO-GO. PR #38 remains DRAFT; do not merge or deploy until these integration blockers pass.**


## 9. Admin Credit traceability result — 12 December 2026

Admin Credit now returns a direct cross-reference for both sides of the internal posting:
- `ledgerId`: Member's positive Koin credit ledger row.
- `houseLedgerId`: linked negative house counter-ledger row.
- `houseDeltaKoin`: signed negative Koin amount matching the house row, e.g. `-10.13`.
- Audit metadata also records signed `houseDeltaKoin` and integer `houseDeltaMinor`.

The new test ensures the returned house ID matches the stored counter-ledger entry and the signed response value agrees with the stored minor-unit amount. This supplements the prior tests for atomic Member/house posting, zero-sum movement, idempotent replay, rollback, and append-only house journal.

Latest tested head: `6b42aac11f273527e2eefd2a9293db5bdff68461`.

GitHub Actions run `48879279536`:
- Validation job `150316221923`: success.
- D1 migration and all schema/provisioning/ledger/state-transition checks: success.
- Regression suite: **401 passed, 0 failed**.
- Existing Worker deploy job `150316778559`: skipped because this event is a Pull Request.

This is the latest completed verification for code at `6b42aac`. The execution-state documentation update that follows has its own CI run; production remains untouched and Gate 0 remains **NO-GO**.


## 10. Member round response visibility — 12 December 2026

The Member round API now separates opening context from the policy actually applied:
- `ACTIVE` and `PENDING_SETTLEMENT` responses do not disclose an opening-time Winrate as the applied Winrate and do not expose an outcome.
- A `SETTLED` response exposes only the expiry-resolved fields: applied policy scope, applied target, applied mode, final outcome, and payout.
- `VOID_REFUNDED` is represented as a technical refund with the refund amount and resolver reason, without MENANG/KALAH or a third game result.

An API-level test exercises all four statuses. Latest tested code head: `3fd2d0b79e37f46bbac49201515be69c31c8f32a`.

GitHub Actions run `48879857660`:
- Validation: success.
- Regression suite: **402 passed, 0 failed**.
- Existing Worker deploy job: skipped (Pull Request event).

This closes an API disclosure issue, not the expiry settlement implementation itself. The pure resolver still needs to be wired into the real D1 settlement transaction, and the round engine remains disabled. Gate 0 remains **NO-GO**.


## 11. Expiry policy and settlement-evidence immutability — 12 December 2026

### 11.1 Final evidence lock

The resolved-facts D1 trigger now protects:
- expiry price ticks;
- expiry quote timestamp, source and age;
- final closing ticks and provenance;
- settlement ledger reference;
- applied policy versions/scope/target/mode;
- outcome, payout, resolver version/reason and resolution timestamp.

Local D1 integration attempts to alter expiry quote evidence after the terminal `VOID_REFUNDED` transition and confirms the update is rejected. This supplements the previously tested immutable opening snapshot, final outcome and refund state.

### 11.2 Policy-at-expiry resolver tests

New tests exercise `findEffectivePolicy(env,userId,expiryTimestamp)`:
- an active Per User override at expiry changes only the target Winrate;
- distribution mode and batch size continue to inherit from Global;
- an expired or absent Per User policy falls back to Global;
- an inactive Global policy is returned as disabled;
- both Global and Per User lookups receive the exact supplied expiry timestamp.

These tests verify the resolver function's time selection contract. They do not yet prove that the actual settlement transaction calls it at expiry; this integration remains outstanding.

### 11.3 Latest CI

Tested head: `80bd2ebdd5a916a0f1e39a0893ba7f5529774c9a`.

GitHub Actions run `48880483551`:
- source packing/install: passed;
- all migrations on isolated local D1: passed;
- zero provisioning and Member ledger immutability: passed;
- pending/final/refund state machine: passed;
- expiry quote evidence immutability: passed;
- house counter-ledger balance/sign/immutability: passed;
- policy-at-expiry Global/Per User resolver tests: passed;
- `npm run check && npm test`: **405 passed, 0 failed**;
- production Worker deployment: skipped (Pull Request event).

### 11.4 Batch quota timing remains a blocker

The current legacy `createRound` code still creates/consumes a Batch Quota slot during opening. The final contract requires policy and quota assignment at expiry. The old path cannot be enabled; `KOIN_ROUND_ENGINE_READY=false` and both create-round/scheduler flows are fail-closed.

The remaining engine refactor must:
1. accept a round as a reservation only, preserving immutable opening context without outcome/payout/quota assignment;
2. persist expiry and processing claim/lease state;
3. fetch policy effective at exact expiry;
4. select or create the corresponding quota stream and atomically consume one slot with settlement;
5. post Member and house ledger entries, final outcome and audit in one idempotent D1 transaction;
6. recover abandoned PROCESSING/DLQ work without duplicate settlement or refund.

No provider or instrument pip/tick assumption has been added. Existing feed data still fails the 5m exact-expiry evidence gate.

**Status remains GATE 0 NO-GO / PR #38 KEEP DRAFT / NO MERGE / NO PRODUCTION DEPLOY.**


## 12. Active product contract correction — 13 December 2026

The authoritative package was re-read directly from `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip` (SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`). The final decision and Admin Winrate specification establish the governing behavior:

- Admin Winrate Global / Per User determines every round outcome.
- The effective policy is selected and snapshotted when a round is accepted; later policy edits affect new rounds only.
- All approved durations (15s, 30s, 45s, 60s and 5 minutes) use the same Admin Winrate contract.
- Probability and Batch Quota are the only distribution modes. Per User overrides only its target user's Winrate; distribution mode and batch settings remain Global as specified.
- Market Reference is visual only. Market price, historical ticks, pip size and feed health are not outcome inputs.
- Only MENANG and KALAH are game outcomes. Technical processing/reconciliation statuses are not game outcomes.

Earlier candidate notes in sections 1–11 that describe expiry-time policy selection or `HYBRID_5M` market-direction outcomes are superseded by this correction and must not be used for implementation.

The PR #38 candidate now aligns the runtime and migration with this contract: all five durations map to `ADMIN_WINRATE`; `accepted_outcome` and immutable policy context are recorded at acceptance while the public `outcome` remains NULL until settlement; the Member round API discloses the accepted Winrate/scope/version during ACTIVE/PENDING; and settlement pairs the Member ledger movement with a signed internal house counter-entry in one D1 batch.

The engine remains fail-closed. Durable recovery/retry, technical-refund atomicity, exact-once behavior under concurrency and response loss, Member A/B isolation, role regression, backup/restore and rollback still require proof before Gate 0 can move to GO. No production migration or deployment is authorized by this correction.
