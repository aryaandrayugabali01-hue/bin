# BINER Koin Engine — Implementasi Gate 0

Tanggal: 2026-12-15  
Status: perubahan berada pada branch fitur; belum diterapkan ke D1/Worker produksi.

## Ketentuan final

- Koin adalah poin internal non-tunai dan closed-loop. Tidak ada pembayaran, Top Up Member, penarikan, transfer, konversi uang, atau jalur finansial legacy.
- Akun Koin baru maupun akun Member yang sudah ada dimulai pada `0.00`. Migration tidak membuat saldo contoh.
- Presisi saldo adalah dua angka desimal. Input positif dengan pecahan di atas dua digit dibulatkan ke atas ke 0.01 Koin terdekat. Modal terkecil adalah 0.01 Koin; batas maksimum bisnis belum ditentukan, sehingga hanya batas integer aman yang diterapkan.
- Hasil akhir hanya `MENANG` atau `KALAH`. Harga Market Reference tidak menjadi penentu hasil.
- Modal ronde dipindahkan dari `available` ke `reserved` saat reservasi. `MENANG` mengembalikan modal dan menambah kemenangan `N = M × r`; `KALAH` menghabiskan modal.
- Faktor kemenangan final adalah `0.89` sampai `0.95`, dengan langkah `0.01`. Faktor ini terpisah dari Winrate.
- Policy Global menjadi default. Policy Per User hanya mengganti target anggota tersebut. Pause Global mengalahkan semua override.
- Snapshot policy, target winrate, versi Global/Per User, mode distribusi, dan slot batch disimpan pada ronde dan tidak dapat diubah.
- Gangguan teknis tidak menjadi `KALAH`. Ronde masuk `RECONCILIATION_REQUIRED` dan direkonsiliasi dari catatan server/ledger.

## Penyimpanan tambahan

Migration `0023_koin_game_engine.sql` bersifat additive dan tidak menggunakan ulang tabel finansial legacy.

| Tabel | Fungsi |
|---|---|
| `koin_accounts` | Saldo tersedia, saldo reservasi, dan versi akun. |
| `koin_policies` | Versi policy Global dan Per User yang immutable. |
| `koin_policy_batches` | Slot hasil batch terisolasi dan immutable; sisa pembulatan dicatat pada `rounding_remainder`, sedangkan jumlah slot terpakai dihitung dari ronde terkait untuk mengaudit batch parsial. |
| `koin_rounds` | Lifecycle ronde, snapshot policy, rencana hasil server, dan settlement. |
| `koin_ledger` | Ledger Koin append-only dan immutable. |
| `koin_recovery_events` | Jejak upaya pemulihan / rekonsiliasi. |

## API

Member (session Member):
- `GET /api/koin/account`
- `GET /api/koin/policy`
- `GET /api/koin/ledger?limit=30`
- `GET /api/koin/rounds?limit=30`
- `POST /api/koin/rounds` dengan `Idempotency-Key`, `symbol`, `direction` (`NAIK`/`TURUN`), `stake`, dan `durationSeconds`.
- `GET /api/koin/rounds/:id` hanya untuk pemilik ronde.

Admin (session Admin):
- `GET /api/admin/koin/accounts`
- `POST /api/admin/koin/provision` dengan `Idempotency-Key`, `userId`, `amount`, dan `reason`.
- `GET /api/admin/koin/policies`
- `POST /api/admin/koin/policies` untuk versi policy Global / Per User, mode `PROBABILITY` atau `BATCH_QUOTA`, pause, dan waktu efektif.
- `GET /api/admin/koin/rounds`
- `POST /api/admin/koin/reconcile` untuk menjalankan rekonsiliasi terkontrol.

## Lifecycle dan recovery

`ACTIVE → SETTLING → SETTLED` adalah jalur normal. Kegagalan teknis mengarah ke `RECONCILIATION_REQUIRED`; status ini dapat dicoba ulang dari snapshot dan ledger. Rilis ini membatasi ronde ke durasi 60 detik sesuai artboard final yang menyebut 1 Menit; durasi lain belum ditetapkan acuan. Cron Worker berjalan setiap menit untuk memproses ronde jatuh tempo. Refresh akun dan daftar ronde Member juga memicu pemeriksaan ronde milik anggota tersebut. Ledger, policy, batch, dan parameter ronde dilindungi trigger immutable.

Settlement MENANG / KALAH menggunakan operasi batch D1, saldo reserved, ledger, status ronde, dan audit dalam satu transaksi atomik. Kunci idempotensi melindungi retry; ticket `PROCESSING` yang tertinggal lebih dari dua menit dapat diambil alih dengan payload yang sama. Payload berbeda pada kunci yang sama ditolak.

## Policy Winrate: prioritas, versi, snapshot, dan audit

Migration lanjutan: `0024_winrate_round_policy_snapshot.sql` dan `0025_winrate_snapshot_consistency.sql`.

- Resolver memilih versi Global terbaru berdasarkan nomor versi dari versi yang `effective_at <= waktu server`. Versi jadwal yang lebih lama tidak hidup kembali setelah versi yang lebih baru dibuat.
- Global `PAUSED` atau `INACTIVE` menolak semua ronde baru. Per User hanya berlaku untuk akun target, dan hanya bila versi Per User terbaru yang efektif berstatus aktif.
- Per User mengganti target winrate saja. Mode distribusi, ukuran batch, dan identitas batch tetap berasal dari Global. Batch allocator tetap terisolasi per akun.
- Setiap ronde menyimpan `policy_scope`, `effective_winrate_bp`, versi terpilih, `policy_effective_at`, `global_policy_effective_at`, `global_policy_id`, `user_policy_id`, mode distribusi, dan slot/batch. Data tersebut ditulis bersama INSERT ronde, reservasi saldo, ledger dan audit melalui satu `DB.batch`.
- SQL INSERT memverifikasi ulang bahwa versi Global masih terbaru dan aktif/tidak pause serta bahwa versi Per User yang dipilih masih terbaru untuk akun pemilik. Jika policy berubah atau Global dijeda sebelum transaksi diterima, pembukaan ronde ditolak dan klien harus mengulang konfirmasi.
- Trigger database mewajibkan identitas snapshot yang valid, efektif pada waktu mulai ronde, memakai versi Global terbaru yang aktif/tidak pause, dan cocok dengan winrate efektif serta mode distribusi. Per User harus merupakan override aktif terbaru untuk Member yang sama; snapshot Global ditolak bila override aktif terbaru tersedia. Trigger immutable terms melindungi semua field snapshot.
- Audit policy di `audit_logs` merekam event create/update/activate/deactivate/pause/resume/scheduled, actor/role, scope dan target, data sebelum/sesudah, alasan, request ID serta waktu. Panel Admin menampilkan event audit yang tersimpan, bukan status yang disimpulkan.
- Winrate merupakan parameter distribusi hasil simulasi, bukan klaim winrate aktual maupun jaminan.

API `GET /api/admin/koin/policies` mengembalikan versi policy, policy Global yang sedang efektif, dan audit. `GET /api/koin/policy` mengembalikan policy efektif untuk Member yang sedang login saja. Panel Admin menyimpan perubahan melalui `POST /api/admin/koin/policies` dengan idempotency key.

## Gerbang rilis

Perubahan ini belum diaktifkan di produksi. Sebelum merge/deploy, jalankan CI penuh, migration 0023–0025 terhadap D1 lokal dari baseline migration sebenarnya, backup D1 produksi, restore ke database terisolasi, pemeriksaan foreign key dan checksum, verifikasi rollback, lalu smoke test autentikasi/public/member/Admin. Setelah itu migration remote dan Worker deployment dijalankan sebagai langkah terpisah dengan persetujuan rilis.

## Market Reference final

Daftar simbol internal mengikuti artboard final: `BTC/USDT`, `ETH/USDT`, `XAU/USD`, dan `EUR/USD`. Daftar ini hanya referensi visual; tidak memengaruhi outcome Koin. Sampai provider, timestamp quote, dan deteksi stale tervalidasi end-to-end, harga tetap ditampilkan sebagai belum tersedia.
