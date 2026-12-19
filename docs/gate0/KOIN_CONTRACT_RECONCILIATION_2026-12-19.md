# Rekonsiliasi Kontrak BINER v1.1 — 19 Desember 2026

**Baseline paket historis:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Revisi paket:** 11 Desember 2026  
**Amendment produk aktif:** docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md  
**Amendment SHA (main):** 99b021f169ea5daaa26a056fafb8cb9b8ddc3f6e  
**Status amendment:** APPROVED  
**Baseline source:** main a50563416a4ae7a969aeba8c26a7555a7058b4a5  
**Mode pemeriksaan:** non-production; D1 produksi hanya SELECT.

## 1. Otoritas dan urutan keputusan

ZIP 11 Desember tetap menjadi paket spesifikasi historis dan sumber yang tidak boleh diubah. Namun, keputusan produk yang secara eksplisit diubah dan disahkan BOS pada 15 Desember dicatat dalam amendment tersendiri. Amendment tersebut mengungguli bagian ZIP yang secara spesifik diubah, tanpa mengganti seluruh isi ZIP.

Karena itu, acceptance BINER v1.1 harus membaca keduanya:
- ZIP untuk aturan yang tidak diubah.
- Amendment 15 Desember untuk distribusi outcome, payout, Winrate awal, dan batas stake yang direvisi.

## 2. Kontrak aktif setelah amendment 15 Desember

| Area | Ketentuan aktif | Kondisi source/migration main | Penilaian |
|---|---|---|---|
| Outcome distribution | PROBABILITY only; BATCH_QUOTA resmi dihapus | Resolver membuat outcome dari Winrate efektif; API menolak field mode/batch; migration 0033 menutup batch writes | ALIGNED |
| Global Winrate | 0.00%–100.00%, langkah 0.01%; default awal 50.00% | Migration 0031 seed 5000 bp jika belum ada Global policy dan actor Admin/Owner aktif tersedia | ALIGNED |
| Per User Winrate | Override Winrate satu Member aktif/terverifikasi; mode distribusi tetap mengikuti Global | Per User policy menyimpan target Winrate; mode/batch tetap NULL | ALIGNED |
| Outcome engine | Backend menentukan MENANG/KALAH dari snapshot Winrate efektif; bukan dari payout factor | secureRandomInt(10000) < effectiveWinrateBp | ALIGNED |
| Multiplier MENANG | 11 nilai sama peluang: 1.85x–1.95x, langkah 0.01x, termasuk modal | secureRandomInt(11) menghasilkan profit component 85–95; hanya saat MENANG | ALIGNED |
| Profit component | 85%–95% dari stake; BUKAN Winrate | winProfitPercent terpisah dari effectiveWinrateBp | ALIGNED |
| Settlement math | Profit dibulatkan ke atas 0.01; total = modal + profit | Integer cents/BigInt; ceil (stake×profitPercent)/100; total = stake + profit | ALIGNED |
| Stake ronde | 100.00–50,000.00 Koin inclusive | UI/server dan migration 0032 memakai batas yang sama; historical rounds dipertahankan | ALIGNED |
| Koin | Dua desimal, closed-loop, non-cash, non-transferable; Top Up disabled | Backend ledger/provisioning; UI tidak menyediakan Top Up | ALIGNED |

**Larangan interpretasi:** angka 85%–95% adalah komponen profit dari multiplier total 1.85x–1.95x setelah hasil MENANG. Angka itu bukan Winrate, bukan probabilitas MENANG, dan tidak boleh dipakai untuk menentukan outcome.

## 3. Rekonsiliasi migration 0031–0033

### Migration 0031 — Global Winrate awal 50%

- Membuat satu Global policy PROBABILITY dengan target_winrate_bp=5000 hanya jika Global policy belum ada.
- Memilih Admin/Owner aktif sebagai actor dan mencatat POLICY_ENABLED pada audit.
- Idempotent; tidak menimpa policy Global yang sudah ada.
- Jika belum ada actor berwenang, migration tidak membuat policy atau akun Owner palsu.
- Produksi saat ini memiliki satu Admin aktif dan belum memiliki policy Koin, sehingga seed akan memiliki actor yang sah ketika migration dijalankan dalam change window.

**Status:** sesuai amendment 15 Desember.

### Migration 0032 — Stake 100 sampai 50.000 Koin

- Mengganti trigger untuk round baru: minimum 10.000 cents (100 Koin), maksimum 5.000.000 cents (50.000 Koin).
- Historical rounds tidak diubah atau dihapus.
- UI Member dan validasi backend main saat ini memakai nilai 100–50.000 yang sama.

**Status:** sesuai amendment 15 Desember.

### Migration 0033 — Retire BATCH_QUOTA

- Menolak Global policy baru selain PROBABILITY.
- Mempertahankan aturan Per User: row Per User hanya berisi target Winrate; mode/batch NULL dan mewarisi Global.
- Menolak insert/update ke koin_policy_batches yang hanya dipertahankan untuk kompatibilitas riwayat.
- Tidak menghapus riwayat batch lama.

**Status:** sesuai amendment 15 Desember.

## 4. Payout dan settlement

Pada source main:
- Outcome Winrate dibangkitkan terpisah memakai secureRandomInt(10000) dan effective Winrate basis points.
- Hanya setelah outcome MENANG, backend memilih profit component 85–95 dengan 85 + secureRandomInt(11). Helper memakai CSPRNG rejection sampling untuk menghindari modulo bias.
- Total multiplier adalah 100% modal + profit component, yaitu 1.85x–1.95x termasuk modal.
- Profit dihitung dengan integer cents/BigInt dan pembulatan ke atas; total payout adalah stake + profit.
- KALAH menerima total payout 0 dan seluruh stake yang sudah di-reserve dikonsumsi.
- Settlement mengubah status hanya jika ronde masih RUNNING dan sudah jatuh tempo; conditional state transition serta trigger D1 menjadi concurrency guard/idempotency.

Migration 0028 produksi menetapkan win_profit_percent 85–95 dan total_multiplier_bp 18500–19500, serta memeriksa konsistensi aritmetika settlement. Batas ini cocok dengan amendment; **tidak diperlukan koreksi payout-range terhadap migration 0028**.

## 5. Selisih source main dan produksi

Produksi D1 biner-db masih pada migration 0028; migration 0029–0033 belum diterapkan. Dengan demikian:
- Payout validator migration 0028 sudah sesuai.
- Seed Global 50% dari 0031 belum diterapkan.
- Stake cap 50.000 dari 0032 belum aktif di D1 produksi; trigger lama masih mempunyai batas lebih tinggi.
- Retire BATCH_QUOTA dari 0033 belum aktif penuh. Trigger 0028 sudah menolak Global BATCH_QUOTA policy dan BATCH_QUOTA round, tetapi tabel koin_policy_batches masih dapat menerima direct Per User batch row sampai trigger migration 0033 terpasang.
- Koin accounts, ledger, rounds, policy versions, batches dan policy audit produksi semuanya masih 0 baris.

Pemeriksaan agregat produksi Run 322: 1 Admin aktif, 4 Member aktif, 0 Owner aktif, 0 owner_guard, 4 session. D1 query read-only melaporkan rows_written=0, changed_db=false.

Worker biner produksi masih v89 / 100% traffic. Source-map provenance Run 317 menunjukkan engine v89 cocok dengan commit lama 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; engine tersebut sudah Probability-only dan memakai payout 85–95% / total 1.85x–1.95x. Namun v89 belum memiliki Owner guard/session checks current-main. Jadi blocker deploy utama bukan payout range, melainkan Owner/source parity dan acceptance Gate 0.

## 6. Acceptance tests dan release boundary

- Unit tests memeriksa Winrate terpisah dari payout, 11 nilai multiplier total 1.85x–1.95x, CSPRNG, settlement math, dan validasi stake.
- CI harus menerapkan seluruh migration ke Wrangler local D1 dan menjalankan integration test Owner serta A/B Member ownership.
- BATCH_QUOTA tidak boleh muncul sebagai mode aktif pada policy/API/round.
- Production restore serta Worker rollback belum terbukti melalui rehearsal yang lengkap; bookmark D1 atau tes SQLite saja bukan bukti restore berhasil.
- Identitas Owner produksi, approver, custodian utama/cadangan, dan recovery authority masih BELUM DIKETAHUI.
- No production provisioning, D1 migration, Worker deployment, secret write, or traffic change is included in this reconciliation.

**Decision: NO-GO** sampai Owner/bootstrap production, source parity Worker, restore/rollback rehearsal, dan acceptance Gate 0 lain memperoleh bukti lengkap.
