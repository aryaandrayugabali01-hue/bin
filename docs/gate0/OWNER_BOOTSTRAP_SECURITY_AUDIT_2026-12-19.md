# Owner Bootstrap Security Audit — 19 Desember 2026

**Status:** kandidat QA non-production; bootstrap Owner produksi belum diotorisasi.  
**Acuan produk aktif:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5`

## 1. Candidate source checks

1. Sesi ber-role Owner harus cocok dengan tepat satu row `users.role='owner'` dan `owner_guard.singleton_id=1` yang menunjuk ID yang sama.
2. Control login Owner tidak boleh membuat Owner baru atau mengadopsi Owner lama tanpa guard. Candidate branch menolak kondisi nol Owner, duplikasi, guard hilang, atau mismatch.
3. First claim dipisahkan dari login: sesi Member yang sah + bootstrap key 256-bit + pasangan Owner credential bindings; klaim singleton, promosi akun, session issuance, audit, dan konsumsi sesi Member dijalankan dalam satu batch D1.
4. Unsafe cookie-authenticated mutations mensyaratkan Origin exact-match atau Fetch Metadata `same-origin`; origin sibling, `same-site`, `cross-site`, dan konteks asal yang hilang ditolak.
5. Rate-limit IP dan identifier dijalankan sebelum lookup akun/PBKDF2. Login sukses menghapus bucket identifier saja, bukan bucket IP bersama.
6. Isolated Wrangler/D1 regression menguji concurrent first claim, satu pemenang, konflik untuk request lain, guard terikat ke pemenang, sesi Member yang kalah tetap berlaku, dan satu session/audit Owner.

## 2. Production read-only verification — 2026-12-19

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, applied migrations sampai `0028_winrate_multiplier_contract.sql`.
- Aggregate roles: 1 Admin dan 4 user; Owner 0; `owner_guard` 0.
- Koin accounts, ledger, rounds, policy versions, dan policy batches yang dihitung masing-masing 0 row; legacy wallets 18 row.
- Secret metadata hanya nama/type dibaca. Terpasang: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Tidak terpasang: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Secret values tidak diakses.

## 3. Branch and review status

- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- PR #102 branch `security/owner-guard-final-mainline-20261215`: 82 commits ahead dan 15 behind current main; PR OPEN, `mergeable=false`. Tidak dipakai langsung sebagai merge candidate.
- PR #126 branch `candidate/gate0-zip-contract-owner-20261219`: base current main, 30 commits ahead / 0 behind pada pemeriksaan ini; draft OPEN, `mergeable=true`, head `76aa4f545d4355191b16869564420c7b26bb376b`.
- Exact-head CI run `50361111002` pada head tersebut: source packing PASS, dependency install PASS, seluruh migration history pada D1 lokal terisolasi PASS; validasi source/regression masih berjalan saat pemeriksaan.
- PR #126 belum memiliki review independen. Draft belum layak merge sebelum CI exact-head sukses, kontrak ZIP seluruhnya direkonsiliasi, dan review keamanan independen tersedia.

## 4. Identitas dan custody

**BELUM DIKETAHUI:** orang yang ditetapkan sebagai Owner produksi; pihak approver bootstrap; custodian utama dan cadangan; kewenangan reset/rotasi/pencabutan; serta relasi formal antara identitas Member yang dipromosikan dan username kontrol Owner. Paket final tidak menetapkan identitas atau pemegang kewenangan tersebut. Tidak ada identitas yang ditunjuk oleh audit ini.

## 5. Release boundary

Tidak ada perubahan production Worker, D1, saldo, ledger, ronde, settlement, user, sesi, public/auth page, traffic, atau secret store. Bootstrap Owner produksi, pengisian secret, remote migration, dan deployment tetap tidak dilakukan. Gate 0 **NO-GO**.
