# Rekonsiliasi Kontrak BINER v1.1 — ZIP Final sebagai Satu-satunya Acuan Aktif

**Sumber otoritatif:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Sumber tingkat tertinggi:** README.md pada root ZIP  
**Pengesahan paket:** 11 Desember 2026  
**Repository baseline:** main a50563416a4ae7a969aeba8c26a7555a7058b4a5  
**Batas pemeriksaan:** production D1 read-only; tidak ada perubahan produksi.

## 1. Otoritas

ZIP di atas adalah satu-satunya acuan pekerjaan aktif. README.md adalah sumber tingkat tertinggi. Dokumen amendment, ringkasan, commit message, migration comments, atau catatan repository di luar ZIP tidak boleh mengganti ketetapan ZIP tanpa instruksi BOS baru yang eksplisit.

Pemeriksaan SHA-256 terhadap salinan paket yang tersedia menghasilkan nilai yang sama seperti manifest paket. Paket berisi 64 file dan seluruh hash manifest cocok.

## 2. Kontrak produk yang didukung ZIP

- Target Winrate Admin: 0–100%, mengendalikan distribusi MENANG/KALAH di server. Winrate aktual adalah metrik terpisah.
- Scope GLOBAL adalah default semua akun.
- PER_USER override hanya target user tersebut. Policy Per User minimal mengubah target Winrate; mode distribusi, batch size dan jadwal mengikuti Global pada rilis spesifikasi ini.
- Global pause menghentikan ronde baru semua akun, termasuk akun dengan override Per User.
- Kedua mode distribusi dipertahankan: PROBABILITY dan BATCH_QUOTA.
- BATCH_QUOTA merencanakan jumlah MENANG/KALAH dalam setiap batch berdasarkan target efektif dan ukuran batch. Batch Global terpisah dari batch setiap scope Per User. Urutan alokasi diacak server. Sisa pembulatan, batch parsial, pergantian batch, dan batch belum selesai harus dicatat.
- Policy version, effective time, actor, reason, active/pause, audit trail, dan snapshot immutable pada setiap ronde.
- Payout MENANG: r adalah faktor kemenangan acak, 0.89 sampai 0.95 dengan langkah 0.01. Nilai kemenangan = M × r. Total hadiah = M + (M × r), sehingga total multiplier 1.89x–1.95x termasuk modal.
- KALAH menghilangkan seluruh modal; tidak ada pengembalian atau hadiah.
- Semua nilai Koin 2 desimal dan ROUND_UP ke 0.01. Gunakan integer cents/decimal arithmetic.
- README memuat preset nominal UI sebagai contoh visual/produk, tetapi tidak menetapkan batas minimum/maksimum stake. ZIP juga tidak menetapkan angka awal numerik Global. Keduanya **BELUM DIKETAHUI** sampai ada instruksi yang memang menjadi bagian dari acuan aktif.
- **Batas minimum/maksimum nominal ronde: BELUM DIKETAHUI.** Batas teknis yang ada pada source/schema hanya fakta baseline, bukan keputusan produk dari ZIP.
- ZIP tidak menetapkan nilai numerik batch size atau aturan keputusan pembulatan kuota yang lengkap. Skema existing dapat dicatat sebagai fakta teknis, tetapi batas/algoritma itu tidak boleh dinyatakan sebagai keputusan produk tanpa bukti.

## 3. Fakta source dan migration saat ini

### 3.1 Outcome engine

Source main:
- resolvePolicy() mengembalikan distributionMode tetap PROBABILITY dan batchSize null.
- startRound() menentukan hasil per ronde melalui secureRandomInt(10000) terhadap effectiveWinrateBp.
- settleDueRounds() memilih profit 85–95% melalui randomWinProfitPercent().
- MIN_WIN_PROFIT_PERCENT saat ini 85 dan MIN_TOTAL_MULTIPLIER_BP 18500.
- Tidak ada allocator yang menggunakan koin_policy_batches, quota_wins, quota_remainder_numerator, rounds_allocated, atau wins_allocated.

**Status:** tidak memenuhi mode BATCH_QUOTA dan batas payout bawah dari ZIP. Engine perlu diimplementasikan/diuji terhadap kedua mode tanpa menyamakan Winrate dengan faktor payout.

### 3.2 Migration 0028

Production D1 saat ini berada pada migration 0028. Trigger aktif:
- menolak Global policy selain PROBABILITY;
- menolak penyimpanan ronde BATCH_QUOTA;
- menerima win_profit_percent 85–95;
- menerima total_multiplier_bp 18500–19500.

**Status:** bertentangan dengan ZIP karena batch round/Global BATCH_QUOTA diblokir dan payout 85–88% serta total 1.85x–1.88x dapat diterima, padahal ZIP mensyaratkan profit factor mulai 0.89 dan total multiplier mulai 1.89x.

### 3.3 Migration 0031

0031 menginisialisasi Global Winrate ke 50.00%. ZIP tidak menetapkan nilai awal numerik Global.

**Status:** tidak mendapat dukungan dari ZIP. Jangan terapkan migration ini di produksi sebagai keputusan produk. Nilai awal tetap BELUM DIKETAHUI sampai sumber aktif menetapkannya.

### 3.4 Migration 0032

0032 membatasi ronde baru hingga 50,000 Koin. ZIP tidak menetapkan min/max nominal.

Fakta teknis yang berbeda: trigger live pada migration 0026/production 0028 memiliki batas 100–100,000 Koin. Itu adalah kondisi existing yang terukur, bukan keputusan produk dari ZIP. 0032 mempersempit maksimum menjadi 50,000 tanpa dukungan dari sumber aktif.

**Status:** belum dapat diterima sebagai aturan produk; jangan terapkan batas 50,000 ke produksi.

### 3.5 Migration 0033

0033 membuat trigger yang menolak Global policy non-PROBABILITY dan menolak insert/update ke koin_policy_batches. Migration 0028 juga memiliki trigger yang menolak semua batch round.

**Status:** langsung bertentangan dengan ZIP yang mempertahankan BATCH_QUOTA. Migration chain perlu diperbaiki sebelum rilis; mempertahankan history batch lama saja tidak memenuhi spesifikasi mode batch aktif.

## 4. Fakta schema D1 existing untuk batch

Schema production 0028 masih mempunyai tabel koin_policy_batches dengan field:
- scope_key dan policy_scope GLOBAL/PER_USER;
- target_user_id;
- global_policy_version dan user_policy_version;
- target_winrate_bp;
- batch_size (constraint teknis existing 2–10,000);
- quota_wins, quota_remainder_numerator, quota_rounding_adjustment;
- rounds_allocated, wins_allocated, status OPEN/CLOSED/PARTIAL;
- partial unique index satu batch OPEN per scope_key.

Ini membuktikan sebagian struktur penyimpanan batch sudah ada. Ini belum membuktikan allocator berjalan, batch Global/Per User terisolasi saat ronde dibuat, random ordering, aturan sisa kuota, batch rollover, concurrency, atau recovery. Rentang 2–10,000 berasal dari schema existing, bukan angka yang ditetapkan ZIP; perlu ditandai sebagai fakta batas schema sampai diverifikasi apakah harus dipertahankan.

Per User policy row menyimpan override target user; mode dan batch size mewarisi Global. Namun setiap Per User scope wajib memiliki batch accounting terpisah dari Global dan dari Per User lain.

## 5. Migration mismatch dan change plan

Sebelum production:
1. Perbaiki chain migration agar mode PROBABILITY dan BATCH_QUOTA sama-sama dapat disimpan serta dipakai ronde; hapus efek retirement batch dari 0033 atau supersede secara eksplisit dalam migration baru. Pertahankan batch history.
2. Apply and accept candidate migration 0034 only as part of a complete approved release. It implements payout profit factor 89–95% and total multiplier 18900–19500 basis points without rewriting migration 0028 or historical rounds. Production still has the old trigger until migration 0034 is applied.
3. Tahan migration 0031 dan 0032 dari deployment sampai nilai awal Global dan stake min/max memiliki keputusan yang didukung sumber aktif. Existing production stake guard 100–100,000 adalah fakta baseline, bukan persetujuan perubahan.

**Detail yang belum dinyatakan ZIP:** aturan pembulatan kuota integer saat target×batch_size menghasilkan pecahan, cara membawa sisa lintas batch, dan angka initial Global/stake bounds. Implementasi tidak boleh memilih angka atau aturan itu secara diam-diam. Remainder/rounding/partial/unfinished batches harus dapat diaudit berdasarkan keputusan eksplisit.

## 6. QA yang sudah terbukti

- Owner bootstrap concurrency test: real Wrangler Worker + isolated local D1; empat Member bootstrap claims menghasilkan satu singleton Owner dan tiga conflict; tidak menyentuh production.
- Candidate PR #126 menambahkan A/B Member Koin isolation terhadap Worker + isolated local D1; saldo, reserved, rounds, detail, dan ledger diuji dengan user_id/userId spoofing. Hasil harus dibaca pada exact-head CI terbaru.
- CI pada source main tidak otomatis membuktikan kontrak ZIP. Test yang hanya memvalidasi perilaku saat ini tidak boleh diberi label sebagai product acceptance apabila perilaku tersebut bertentangan dengan ZIP.

## 7. Release decision

**Gate 0: NO-GO.**

Alasan utama:
- BATCH_QUOTA belum tersedia di engine dan diblokir oleh trigger/migration 0028/0033.
- Production payout trigger masih menerima 85–95%; candidate source and migration 0034 have been corrected to 89–95, but not yet deployed.
- Migration 0031 menambahkan nilai awal 50% yang tidak ditentukan ZIP.
- Migration 0032 menambah cap 50,000 yang tidak ditentukan ZIP dan lebih rendah dari existing live schema max100,000.
- Owner produksi/guard belum tersedia; v89 deployment source parity dan custody belum lulus.
- Production D1 restore dan Worker rollback rehearsal belum dilakukan.
- Batch integer rounding semantics belum lengkap dalam ZIP; perlu dicatat sebagai belum diketahui, tidak boleh diisi dengan asumsi.

Tidak ada production migration, provisioning, D1 mutation, Worker deployment, secret write, atau traffic change dalam rekonsiliasi ini.


## Explicit CI mismatch markers — active ZIP reconciliation

- **MISMATCH:** Admin UI still displays legacy copy `1,85x–1,95x termasuk modal`; it is not the Admin Winrate contract and must not be presented as the current ZIP payout range.
- **MISMATCH:** deployed/current baseline engine supports only `PROBABILITY`; `BATCH_QUOTA` is required by the active ZIP but is not implemented in the inspected engine.
- **MISMATCH:** current production D1 triggers block Global BATCH_QUOTA and BATCH_QUOTA rounds.
- **MISMATCH:** payout profit factor required by ZIP is **0.89–0.95** in 0.01 steps; total multiplier including stake is **1.89x–1.95x**. Legacy 0.85–0.95 / 1.85x–1.95x is outside the lower bound.
- **Batas minimum/maksimum nominal ronde: BELUM DIKETAHUI.** Existing migration limits are technical baseline only, not an active product decision.
- Numeric batch size, fractional quota rounding/carry, partial-batch closure and rollover rules remain **BELUM DIKETAHUI** in the ZIP. These values must not be inferred from schema limits.
