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
