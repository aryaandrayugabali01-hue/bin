# BINER v1.1 — Gate 0 Baseline, Koin Engine and Admin Winrate

Tanggal pemeriksaan: 11 Desember 2026  
Repository: \`aryaandrayugabali01-hue/bin\`  
Branch implementasi: \`feature/koin-engine-admin-winrate-v1.1\`  
Acuan produk: \`BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip\`

## 1. Baseline aktual

### Runtime dan penyimpanan

| Komponen | Nilai |
|---|---|
| Worker | \`biner\` |
| Entrypoint | \`src/index.js\` |
| UI | \`src/ui.js\` |
| Database | \`biner-db\` |
| Binding | \`DB\` |
| Migrasi aktif terakhir sebelum perubahan | \`0022_dipay_qris_invoices.sql\` |
| Migrasi Koin pada branch ini | \`0023_koin_engine.sql\` |
| D1 production | Tidak diubah oleh pekerjaan branch ini |

### Autentikasi dan identitas

- Tabel identitas utama adalah \`users\`.
- Tabel session adalah \`sessions\`; token disimpan sebagai SHA-256 digest Base64.
- Cookie Member: \`biner_session\`.
- Cookie Admin: \`biner_admin_session\`.
- Cookie Owner: \`biner_owner_session\`.
- Role yang digunakan source: \`user\`, \`admin\`, dan \`owner\`.
- Login password/WhatsApp dan Google OAuth tetap memakai identitas yang sama.
- Koin tidak membuat tabel identitas atau session baru.

### Halaman publik

Worker tetap melayani landing page \`/\` dan \`/index.html\`, halaman masuk \`/admin\`, \`/owner\`, \`/admin/login\`, \`/owner/login\`, serta alur dokumen/MOU yang sudah ada. Perubahan Koin tidak mengubah routing halaman publik tersebut.

### API lama dan dependency

| Area | Dependency lama | Perlakuan pada branch |
|---|---|---|
| Auth/session | \`users\`, \`sessions\`, Google OAuth | Dipertahankan |
| Profil dan notifikasi | API akun/notifikasi | Dipertahankan |
| Market reference | \`/api/market\` | Dipertahankan sebagai data referensi |
| Wallet lama | \`/api/wallet\`, ledger lama | Tidak menjadi sumber saldo Koin |
| Deposit/withdrawal/exchange | \`/api/deposits\`, \`/api/withdrawals\`, \`/api/exchange\`, \`/api/dipay/*\` | API transaksi dinonaktifkan dengan HTTP 410 |
| Trading lama | \`/api/trading/*\`, \`/api/trade/open\` | API transaksi dinonaktifkan dengan HTTP 410 |
| Admin transaksi lama | Deposit, withdrawal, trade, penyesuaian wallet | Tidak dipakai sebagai sumber transaksi Koin |
| Admin Winrate | Belum ada backend persisten | Diganti endpoint Koin Winrate Global/Per User |

Tabel wallet dan ledger lama tetap merupakan data historis. Migrasi Koin tidak menyalin saldo lama dan tidak mengonversi aset lama menjadi Koin. Karena seluruh akun pada snapshot production belum terverifikasi, daftar target Per User dan daftar alokasi Owner akan kosong sampai proses verifikasi akun yang sudah ada berjalan.

## 2. Rancangan teknis Koin

### Model saldo

Semua nilai Koin disimpan sebagai integer satuan sen (1 Koin = 100 satuan). Input positif dan payout dibulatkan ROUND_UP ke 0,01 Koin. Batas integer aman diterapkan pada saldo dan perhitungan payout. Akun menyimpan:

- \`available_cents\`: saldo yang dapat digunakan.
- \`reserved_cents\`: saldo yang sedang dikunci oleh ronde.
- \`total\`: dihitung sebagai available + reserved, bukan disimpan terpisah.

Saldo tidak boleh negatif. Setiap perubahan saldo dipasangkan dengan satu event ledger dalam batch D1 yang sama.

### Tabel baru

| Tabel | Fungsi |
|---|---|
| \`koin_accounts\` | Saldo available/reserved per user |
| \`koin_ledger\` | Mutasi append-only, delta dan saldo setelah mutasi |
| \`koin_rounds\` | Ronde, status, hasil, dan snapshot policy |
| \`koin_policies\` | Versi policy Global dan Per User yang immutable |
| \`koin_policy_audit\` | Audit perubahan policy append-only |
| \`koin_batches\` | Kuota hasil batch yang terpisah untuk Global dan Per User |

### Alur transaksi

1. Provisioning membuat satu akun Koin untuk setiap user aktif dengan saldo awal nol.
2. Owner dapat memberikan alokasi Koin internal melalui endpoint Owner yang meminta jumlah, alasan, dan Idempotency-Key.
3. Saat ronde dimulai, sistem memvalidasi policy aktif, durasi server, simbol, arah, saldo, dan Idempotency-Key.
4. Modal berpindah dari available ke reserved; ledger dan ronde dibuat dalam satu transaksi D1 batch.
5. Outcome dan faktor hadiah ditetapkan server saat ronde dibuat, tetapi tidak dikirim ke Member sebelum settlement.
6. Settlement mengonsumsi reserved. MENANG mengembalikan modal dan menambahkan payout; KALAH mengonsumsi seluruh modal.
7. Settlement bersifat idempotent. Pemanggilan berulang tidak menambah mutasi ledger kedua.
8. Recovery berjalan ketika Member memuat akun/riwayat dan melalui Scheduled Worker setiap menit.

### Policy Winrate

- Global adalah policy default.
- Per User hanya mengubah target winrate satu user aktif dan terverifikasi (`is_verified=1`).
- Mode distribusi, ukuran batch, dan jadwal Per User mengikuti Global.
- Global pause menghentikan ronde baru termasuk user yang memiliki override.
- Policy baru tidak mengubah snapshot ronde yang sudah dibuat.
- Policy disimpan sebagai versi baru; versi lama dan audit tidak ditimpa.
- PROBABILITY memakai secure random sampling per ronde.
- BATCH_QUOTA memakai kuota jumlah MENANG hasil pembulatan terdekat (`Math.round(target × batchSize / 100)`); sisa pembulatan 0–99 disimpan pada `rounding_remainder`. CAS menjaga alokasi batch di transaksi D1; batch Global dan setiap Per User memiliki scope terpisah. Batch parsial tetap OPEN dengan assigned_count dan wins_assigned tersimpan.
- Faktor payout 0,89–0,95 disimpan sebagai snapshot ronde; nilai kemenangan dibulatkan ke atas pada satuan 0,01 Koin. Saat MENANG, modal yang direservasi kembali sekali dan nilai kemenangan dikreditkan sekali.

### API baru

| Method | Endpoint | Akses |
|---|---|---|
| GET | \`/api/koin/account\` | Member |
| GET | \`/api/koin/policy\` | Member |
| POST | \`/api/koin/rounds\` | Member |
| GET | \`/api/koin/rounds\` | Member |
| GET | \`/api/koin/rounds/active\` | Member |
| GET | \`/api/koin/rounds/:id\` | Pemilik ronde |
| POST | \`/api/koin/rounds/:id/settle\` | Pemilik ronde |
| GET | \`/api/koin/ledger\` | Member |
| GET | \`/api/koin/stats\` | Member |
| GET | \`/api/admin/winrate\` | Admin |
| PUT | \`/api/admin/winrate/global\` | Admin |
| GET | \`/api/admin/winrate/users\` | Admin |
| PUT | \`/api/admin/winrate/users/:id\` | Admin |
| GET | \`/api/admin/winrate/audit\` | Admin |
| GET | \`/api/admin/winrate/analytics\` | Admin |
| GET | \`/api/owner/koin/accounts\` | Owner |
| POST | \`/api/owner/koin/allocate\` | Owner |

Mutasi yang mengubah policy atau saldo wajib menggunakan Idempotency-Key.

## 3. Batas yang belum ditetapkan dokumentasi

Dua nilai operasional tidak ditemukan sebagai keputusan final pada paket acuan:

1. Durasi ronde yang disahkan.
2. Jumlah alokasi awal Koin per pemain.

Implementasi tidak mengarang nilai tersebut. Akun baru diprovisikan dengan nol Koin. API ronde mengunci pembuatan ronde sampai \`KOIN_ROUND_DURATION_SECONDS\` dikonfigurasi. Alokasi awal hanya dapat diberikan Owner dengan jumlah eksplisit dan alasan yang tercatat.

## 4. Pengujian dan Gate

- Unit test aritmetika integer, pembulatan, precedence policy, fallback Per User, dan penyembunyian outcome sebelum settlement.
- D1 local integration test untuk provisioning, idempotency, reservation, settlement MENANG/KALAH, snapshot policy, Global pause, override Per User, exact batch quota, isolasi akun, rekonsiliasi ledger, dan immutability trigger.
- CI menjalankan \`npm run check\`, \`npm run db:local\`, dan \`npm test\`.
- Production D1 tidak dimigrasikan dan Worker production tidak dideploy oleh branch ini.

Status Gate 0 hanya boleh GO setelah CI D1-local dan seluruh regresi yang relevan lulus.
