# BINER Execution State

**Checkpoint initialized:** 2026-12-11  
**Repository:** aryaandrayugabali01-hue/bin  
**Default branch:** main  
**Overall Gate 0 status:** NOT GO — live Worker/D1 infrastructure is now revalidated; Koin ledger, round engine, Admin Winrate persistence, security/ownership acceptance, public live baseline, and recovery drills remain unverified.

This file is the single operational checkpoint. Update it after each meaningful work unit. Do not start a new baseline audit while the recorded evidence remains valid.

## 1. Verified reference baseline

- Product package: BINER Member v1.1, Gate 0, revision 7, dated 2026-12-11.
- Archive SHA-256 and 64/64 manifest verification: see BASELINE_MANIFEST.md.
- Package root README is the highest active authority within the package; 99_ARSIP_NON_AKTIF is historical.
- The package is specification/mockup material, not the source code or deployment package.

## 2. Repository snapshot captured

The repository default branch was inspected on 2026-12-11. The source snapshot before adding these workflow documents was:

- HEAD: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1
- Recent commit subject: "Align Admin Winrate Control with Koin rounds"
- Repository tree SHA: 28da23633f02dfec85e13280da9b3ef1253d1c1c
- Workflow documentation commit now on main: e11a6a5e5370b452828a695d638af722f05c9adf (documentation-only; 5 paths; no application source or migration changes).
- Main implementation paths: src/index.js and src/ui.js, with supporting source modules, migrations/, tests/, public/, scripts/, and .github/workflows/deploy.yml.
- package.json provides source:pack, check, test, db:local, db:remote, dev, and deploy scripts.
- The checked deployment workflow validates on push/PR to main and can deploy Worker biner on a main push when a supported Cloudflare token is configured.

The latest main HEAD at revalidation is `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, a documentation/checkpoint-only commit. `src/index.js` remains blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` remains blob `69928dc7dc539207d15e042b90d11c15574256d0`. The latest source commits describe Member screens as local preview and Admin Winrate apply/save controls as disabled. Focused tests also confirm those screens remain preview-only.

## 3. Existing infrastructure references

Repository configuration names:
- Cloudflare Worker: biner
- D1 database: biner-db
- D1 binding: DB
- Wrangler config: wrangler.jsonc
- Migration folder: migrations/
- Worker entry point: src/index.js
- UI entry point: src/ui.js

Read-only Cloudflare API revalidation on 2026-12-11 confirms Worker `biner`, active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` (#65) at 100% traffic, custom domain `biner.my.id`, and binding `DB` to D1 `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`). Worker settings list secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner/bootstrap/Dipay secret names were present in that listing (secret values were not read). D1 read-only inspection confirms 22 applied migrations through `0022_dipay_qris_invoices.sql`, 19 application tables, and the existing wallet/trading schema. No coin/round/Winrate policy objects were found. The full source/API/D1 map is `docs/GATE0_DEPENDENCY_MAP_2026-12-11.md`. Queries were read-only; no production data was written.

No remote D1 migration, production data mutation, authentication change, or payment operation was executed. The docs-only main push automatically triggered the repository's existing deployment workflow; GitHub Actions run #432 reported deployment success. Cloudflare's read-only deployment API confirms latest deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, Worker version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% allocation, created 2026-12-11T08:55:44.383269Z.

## 4. Relevant product decisions carried forward

The following BOS decisions were made on 2026-12-11 and must be included in the active technical specification before implementation:

1. Fixed server-side valuation constant: 1 Koin = Rp100. Use it only in the backend to convert the Rupiah reference price of a tradable asset into an integer Koin price. Formula: ceil(asset_price_idr / 100). Example: XAU at Rp67,587,669 per troy ounce becomes 675,877 Koin per troy ounce. The constant and conversion calculation are not exposed as editable frontend settings.
2. Temporary Koin credit: an Admin may manually enter and credit a Koin amount to a selected Member through the Admin panel. The operation must use the authoritative ledger, enforce Admin authorization, be atomic and idempotent, and write an immutable audit record with actor, target Member, amount, reason, timestamp, and resulting reference. Member self-service top-up/payment checkout remains disabled.
3. Asset-price conversion to whole Koin is separate from the Member balance/game precision of 0.00 Koin defined in the v1.1 package.

The scoped decision addendum is recorded as `docs/BINER_KOIN_ENGINE_ADDENDUM_2026-12-11.md` on branch `work/gate0-koin-engine-2026-12-11` (commit `a465a4265850b2d11fecb3e1d905f32e848309de`). It captures the server-only Rp100 reference-price conversion, whole-Koin `ceil`, the separate 0.00 game-balance precision, and Admin-only manual credit with atomic/idempotent ledger/audit requirements. It explicitly preserves closed-loop non-cash rules and Member Top Up/payment disablement. Its implementation status remains NOT IMPLEMENTED.

## 5. Current workstreams

| Workstream | Status | Evidence / next action |
|---|---|---|
| Persistent execution workflow | DONE | Commit `e11a6a5e5370b452828a695d638af722f05c9adf`; five files verified on main; GitHub Actions run #432 validation and Worker deployment succeeded. |
| Gate 0 baseline and dependency map | IN PROGRESS | Initial live/source map recorded in `docs/GATE0_DEPENDENCY_MAP_2026-12-11.md` (branch commit `fab09358f5ab40109dcde8536a45cbedbc74abd4`). Public live HTTP/screenshot, full resource A/B tests, restore/rollback drill, and remaining security acceptance are still open. |
| Koin valuation and Admin manual credit specification | DONE FOR DOCUMENTATION | Addendum `docs/BINER_KOIN_ENGINE_ADDENDUM_2026-12-11.md` committed and precision wording aligned with ROUND_UP to 0.01; implementation and acceptance tests not started. |
| Koin backend technical design | DESIGN READY FOR IMPLEMENTATION REVIEW | `docs/KOIN_BACKEND_TECHNICAL_DESIGN_2026-12-11.md` (latest content commit `897d3059b72c93ddb005f245a0eee25d3f491b30`); Per User is restricted to target winrate only, while distribution mode, batch size and schedule inherit Global; legacy chart/duration/group preview controls are explicitly non-contract and must be removed from the final UI. No migration or application code yet. |\n| Koin provisioning, balance, reservation, ledger, recovery | NOT STARTED / NOT VERIFIED | Implement only on local D1 after obtaining a local source checkout; initial allocation amount/trigger remains **belum diketahui**. |
| Admin Winrate Global / Per User backend | NOT STARTED / NOT VERIFIED | Preview UI exists; no persisted policy resolver, scheduling, pause, quota allocator, immutable version snapshot, or Admin policy API found. |
| Outcome engine and regression invariants | NOT STARTED / NOT VERIFIED | Implement server-authoritative MENANG/KALAH, independent payout factor, secure random selection, immutable snapshot, idempotent settlement, recovery, and A/B isolation tests. |
| Public pages and authentication regression | IN PROGRESS | Source ownership/route map recorded. No live browser screenshots/HTTP smoke or full A/B ownership matrix were obtained in this session. Preserve public pages. |
| Production D1 and Worker state | VERIFIED READ-ONLY | Active deployment/version, binding, custom domain, migration history, schema inventory, and secret names checked via Cloudflare read-only API. No remote migration or data mutation. |

## 6. Validation baseline

Commands declared by package.json:
- npm run source:pack
- npm run check
- npm test
- npm run db:local
- npm run db:remote

The commands were not run locally during this session because the repository source was reviewed through the GitHub connector and was not checked out into the runtime. A container `git ls-remote` attempt failed because `github.com` could not be resolved from the runtime; no repository checkout or local D1 instance could be created. The earlier GitHub Actions run #432 passed source packing, `npm run check`, `npm test`, and deployment for its specific documentation commit only. That result does not prove Koin backend invariants. The changes on `work/gate0-koin-engine-2026-12-11` are documentation only; no local test result or new production deployment is claimed.

For schema work, verify the local D1 schema and migration history first. Remote migrations and production data mutations remain separately controlled operations.

## 7. Immediate next actions

1. Read current source, migrations, and tests only for the Gate 0 workstream; finish the authentication, public-page, legacy API, and data dependency map.
2. Commit and reconcile the Koin valuation/Admin manual-credit addendum against the package rules.
3. Design and implement provisioning, balance, reservation, ledger, recovery, and Admin Winrate persistence on local D1; add invariant and regression coverage before any production migration.
4. Update this checkpoint with exact changed paths and test evidence after each work unit.

## 8. Session update log

| Date | Change | Evidence |
|---|---|---|
| 2026-12-11 | Initialized persistent workflow and pinned reference ZIP baseline | 64/64 package manifest hashes verified; repository main snapshot recorded |
| 2026-12-11 | Committed and verified persistent execution rules | Commit e11a6a5e5370b452828a695d638af722f05c9adf; all 5 files verified; Actions #432 validate/deploy passed; Cloudflare Worker version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100% |


## 9. Session update — live revalidation and durable docs

| Date | Change | Evidence |
|---|---|---|
| 2026-12-11 | Revalidated Worker/D1 production state read-only | Worker deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version #65 at 100%; D1 history 22 migrations through `0022_dipay_qris_invoices.sql`; no Koin/round/Winrate schema found; no production writes |
| 2026-12-11 | Recorded Koin valuation and Admin manual-credit addendum | `docs/BINER_KOIN_ENGINE_ADDENDUM_2026-12-11.md`, commit `a465a4265850b2d11fecb3e1d905f32e848309de` on `work/gate0-koin-engine-2026-12-11` |
| 2026-12-11 | Recorded current auth/API/D1 dependency map | `docs/GATE0_DEPENDENCY_MAP_2026-12-11.md`, commit `fab09358f5ab40109dcde8536a45cbedbc74abd4` on `work/gate0-koin-engine-2026-12-11` |
| 2026-12-11 | Refreshed this operational checkpoint | Work branch only; documentation changes; no source code, migration, secret, production data, or deployment changes |


## 10. Technical design update

| Date | Change | Evidence |
|---|---|---|
| 2026-12-11 | Added detailed Koin backend technical design | `docs/KOIN_BACKEND_TECHNICAL_DESIGN_2026-12-11.md`; latest content commit `a1a016eab6b7233eb729bd758633c9ffb8f4ad84`; design ready for implementation review, not implemented |
| 2026-12-11 | Corrected precision requirement in Admin credit addendum | `docs/BINER_KOIN_ENGINE_ADDENDUM_2026-12-11.md`; positive input is normalized ROUND_UP to 0.01 in line with package invariant |


## 11. Specification reconciliation

| Date | Finding | Resolution |
|---|---|---|
| 2026-12-11 | Final Admin Winrate spec says Per User overrides only target winrate; mode, batch size, and schedule inherit Global | Technical design updated; no independent Per User mode/batch/schedule policy fields |
| 2026-12-11 | Current legacy Admin preview exposes chart, duration, and player-group scopes | Marked as prototype leftovers; exclude from final UI/API and update their old UI tests when implementation begins |
| 2026-12-11 | Package requires record of batch rounding remainder but does not define carry-forward semantics | Carry-forward remains a candidate requiring explicit acceptance; no silent assumption in release |


## 12. Session update — final specification reconciliation

**Tanggal:** 2026-12-12 WIB  
**Branch implementasi yang ditinjau:** `work/gate0-koin-engine-2026-12-11`  
**PR kandidat:** #38, head saat pemeriksaan `b9575c768666fb94d149fe067396bb511c6ba9da`, base `main` `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.

Bagian 2–11 di atas adalah checkpoint bertanggal 11 Desember dan menggambarkan keadaan sebelum kandidat implementasi PR #38 ditinjau. Pembaruan ini menjadi status pemeriksaan terbaru; baris status lama tidak boleh dibaca sebagai keadaan kode pada branch PR #38.

### 12.1 Hasil code review kandidat

- PR #38 menambahkan migration `0023_koin_engine.sql`, `src/koin-engine.js`, integrasi route pada `src/index.js`, UI Member/Admin pada `src/ui.js`, scheduled settlement sweep, dan tests.
- Provisioning akun Koin nol, ledger immutable, Admin manual credit idempotent/audit, policy Global/Per User immutable, dan D1 batch reservation sudah memiliki fondasi implementasi.
- Implementasi ronde masih hanya menerima 60 detik; min/max stake 100.00–50,000.00 belum dipaksakan di server.
- Policy dan outcome dipilih pada waktu pembukaan, bukan pada expiry. Outcome, payout factor, dan return disimpan pada round sejak awal. Ini bertentangan dengan keputusan final yang mewajibkan policy effective-at-expiry dan decision engine terpisah dari ledger.
- HYBRID_5M, entry/closing tick evidence, pip/tick metadata, synthetic provenance, house/treasury posting, dan VOID_REFUNDED belum tersedia.
- Cron `* * * * *` adalah sweep satu menit, bukan pemenuhan recovery >1.000 ms. Belum ada bukti DLQ/retry dan rekaman tick expiry.
- Detail, temuan, serta acceptance test tercatat di `docs/BINER_GATE0_SPEC_RECONCILIATION_2026-12-12.md`.

### 12.2 Validasi kandidat

| Kandidat | Hasil CI | Kesimpulan |
|---|---|---|
| PR #38, run `48757417640` | Migration lokal, provisioning nol, dan ledger append-only lulus; 3 UI regression test gagal (#117, #118, #122) | Pilihan basis review berikutnya, belum merge-ready |
| PR #37, run `48809357075` | Migration dan export/restore SQLite lulus; test runtime gagal pada assertion outcome `MENANG` yang masih `null` setelah jalur recovery | Tidak dipilih sebagai basis final; arsitektur dan role provisioning juga berbeda dari keputusan |

Test UI PR #38 yang gagal masih menuntut perilaku preview/UI-only lama. Test harus diperbarui menjadi uji layar API-backed yang memverifikasi alur server, ownership, non-cash, dan konfirmasi. Test tidak boleh dihapus atau dilewati untuk menutupi kegagalan.

### 12.3 Pemetaan market feed

Modul `src/market-data.js` saat ini adalah infrastruktur snapshot/chart:
- cache chart sekitar 5 detik, stale fallback hingga 60 detik;
- timestamp snapshot dibuat oleh waktu server mengambil data, bukan timestamp event tick provider;
- simbol `GOLD` dipetakan ke proxy PAXG;
- EUR/USD tidak tersedia;
- tidak ditemukan tick archive/historical exact-expiry API.

Dengan bukti ini provider chart yang ada belum layak menjadi sumber settlement HYBRID_5M. Pip size, tick size, presisi, simbol yang disetujui, provider, freshness SLA, timestamp contract, dan historical exact-expiry retrieval tetap **belum diketahui**. Tidak dibuat asumsi untuk menutup blocker ini.

### 12.4 Status operasional terbaru

- **Gate 0: NO-GO.**
- Tidak ada perubahan source/migration kandidat yang diterapkan ke production.
- Tidak ada migration remote, D1 data mutation, secret change, Worker production deploy, atau resource baru.
- PR #38 dipertahankan sebagai satu-satunya branch kandidat untuk review lanjutan. PR lama tidak digabungkan karena skema migration `0023` dan arsitekturnya saling berbeda.
- Tahap berikutnya adalah koreksi state machine/resolver expiry, decision mode, house ledger, technical refund/recovery, feed contract dan D1-local runtime tests. Halaman publik tetap baseline yang dilindungi; implementasi UI fokus pasca-login.


### 12.5 Scheduler and recovery platform verification

- Branch `wrangler.jsonc` declares only the existing D1 binding and Cron `* * * * *`; no Durable Object or Queue binding is present.
- Cloudflare Cron docs describe `* * * * *` as once per minute, so current scheduled sweep cannot dispatch a round settlement at a 1-second threshold. <https://developers.cloudflare.com/workers/configuration/cron-triggers/>
- Durable Object Alarms permit millisecond scheduled timestamps and at-least-once execution, but Cloudflare documents possible delays up to one minute during maintenance/failover and retry backoff starting at 2 seconds. It is a candidate wake-up scheduler, not a guaranteed 1-second SLA. <https://developers.cloudflare.com/durable-objects/api/alarms/>
- Queues support retries and a DLQ after consumer retries, but delivery is at-least-once and message `delaySeconds` uses integer seconds. The consumer must be idempotent; Queue is a retry/DLQ path, not a millisecond timer. <https://developers.cloudflare.com/queues/configuration/batching-retries/> <https://developers.cloudflare.com/queues/configuration/dead-letter-queues/> <https://developers.cloudflare.com/queues/configuration/javascript-apis/>
- No Durable Object/Queue resource or binding was created. The exact expiry contract must measure actual processing delay and route delayed/stale outcomes to the approved technical recovery/refund path; no hard real-time guarantee is claimed.


### 12.6 Implementation remediation — current tested checkpoint

**Head sebelum sinkronisasi checkpoint:** `3c4e36cc920b0f796efacbbbd25df1b40894771f`  
**CI:** run `48876325321`, validate job `150305901635`: **400 passed / 0 failed**. Deploy job `150306337881`: skipped.

Perubahan yang sudah dilakukan:
- Tambah `src/koin-round-rules.js` dengan durasi 15s, 30s, 45s, 60s, 300s; stake minor unit 10,000 sampai 5,000,000; helper ADMIN_WINRATE dan HYBRID_5M berbasis integer ticks; dan guard policy effective-at-expiry.
- `src/koin-engine.js` kini memvalidasi durasi/stake dan menghentikan request round sebelum membuka idempotency/reservation. 15–60 detik mendapat `ROUND_ENGINE_NOT_READY`; 5 menit mendapat `HYBRID_5M_FEED_NOT_READY`; nominal/durasi di luar aturan ditolak 400.
- Migration `0023_koin_engine.sql` membatasi stake dan durasi melalui CHECK constraint D1.
- UI Member menampilkan opsi durasi resmi dan batas stake. Opsi 5m disabled ketika feed belum tervalidasi; aksi mulai ronde disabled sampai resolver expiry, recovery, dan house ledger tersedia. Pembacaan summary/round/history/policy tetap memakai API server.
- Acceptance tests diperbarui, termasuk 400 tes seluruh repository lulus di run terbaru.

**Batas penting:** helper resolver baru diuji secara unit, tetapi belum terhubung ke `settleRound`. Kode settlement saat ini masih menyelesaikan outcome yang sudah disiapkan saat round dibuka. House/treasury double-entry, state `PENDING_SETTLEMENT`/DLQ, `VOID_REFUNDED` persistence/refund, historical exact-expiry tick provider, instrument pip/tick mapping, dan recovery terukur tetap belum selesai.

Akibatnya status operasional tidak berubah: **GATE 0 NO-GO**. PR #38 tetap draft dan tidak digabung. Tidak ada deployment Worker produksi, remote D1 migration, perubahan secret, data produksi, atau resource baru.


### 12.7 D1 expiry schema, house counter-ledger, and latest verified checkpoint

**Code head tested:** `5f2e70607154802c13c4c6631c4f652664096f5d`  
**GitHub Actions:** run `48878442625`, validation job `150313288621`: **success, 401 passed / 0 failed**.  
**Production deploy:** job `150313892312` skipped (Pull Request event).

Verified implementation:
- `coin_rounds` no longer requires a final MENANG/KALAH outcome when a round is opened. Outcome and expiry-applied policy metadata may remain NULL while technical state is `ACTIVE`, `PENDING_SETTLEMENT`, `PROCESSING`, `DLQ`, or `RECONCILIATION_REQUIRED`.
- The round schema supports terminal `SETTLED` with MENANG/KALAH and technical `VOID_REFUNDED` with no game outcome. D1 checks disallow outcome data before `SETTLED`, disallow direct `ACTIVE → SETTLED`, and require `PENDING_SETTLEMENT` before normal terminal transitions.
- Opening snapshot fields, resolved facts after terminal state, and round rows are immutable. The local D1 workflow exercised pending insert, invalid early outcome rejection, invalid direct terminal transition, `PENDING_SETTLEMENT → PROCESSING → VOID_REFUNDED`, and immutable snapshot/final refund checks.
- New `coin_house_ledger` is append-only. Signed counter-postings pair the Member ledger movements: `ADMIN_CREDIT_ISSUANCE` negative, `ROUND_WIN_PROFIT_DEBIT` negative, and `ROUND_LOSS_STAKE_CREDIT` positive. It is a Koin-only counter-ledger, not cash, a payment instrument, withdrawal balance, or deposit account.
- Admin Credit now writes Member balance, Member ledger, house counter-ledger, audit and idempotency in one D1 batch. House posting must reference the exact Member ledger entry. Audit/idempotency completion is conditional on both ledger writes.
- Unit tests verify Admin Credit counter-posting sign, replay without duplicate house posting, and rollback of both ledgers/account/audit if a later batch write fails. Local D1 workflow verifies the counterposting sum equals zero, immutable house rows, and rejects the wrong sign.
- `runKoinSettlementSweep` and `settleDueRounds` now return without querying/settling rounds while `KOIN_ROUND_ENGINE_READY=false`. This prevents the old opening-time settlement implementation from processing any round before the expiry resolver/house settlement is integrated. A regression test proves the scheduler does not touch D1 while blocked.
- `npm run check` now syntax-checks `src/koin-engine.js` and `src/koin-round-rules.js` as well as the existing Worker entry/UI modules.

Remaining blockers:
1. The current `settleRound` implementation is still the earlier opening-time decision path and is not wired to expiry resolver helpers. It is deliberately unreachable while the round engine constant is false.
2. Create-round API still returns 503 before idempotency/reservation; the approved rules are validated but no new reservation is accepted. The opening snapshot JSON must be populated with verified policy/quote facts when that path is implemented.
3. The helper `resolveAdminWinrateRound`/`resolveHybrid5mRound` remains a pure unit-tested resolver, not a complete integrated D1 settlement transaction.
4. Round win/loss house postings are schema-reserved but not yet inserted by a settlement path; void state is schema-tested but no real Member reserved-to-available refund has been wired.
5. Policy Global/Per User resolver-at-expiry, Batch Quota slot reservation at expiry, payout 0.89–0.95, and exact-once D1 settlement transaction remain to be integrated.
6. Market provider, exact historical expiry tick, feed health evidence, pip/tick/precision/symbol mapping and operational recovery/DLQ timing remain unapproved or unavailable. Existing chart cache remains unsuitable as settlement evidence.

**Status remains GATE 0 NO-GO / PR #38 KEEP DRAFT / NO MERGE / NO PRODUCTION DEPLOY.** All tests above ran only against isolated local D1 and the CI checkout. No remote migration, production data change, Worker deployment, new Worker, new D1, or new domain was performed.


### 12.8 Admin Credit response traceability — latest verification

- Admin Credit response now returns both `ledgerId` (Member) and `houseLedgerId` (internal house counter-ledger), plus `houseDeltaKoin` with an explicit negative sign for issuance.
- Audit metadata stores the matching signed values: `houseDeltaKoin: -<amount>` and `houseDeltaMinor: -amountMinor`. This sign matches `coin_house_ledger.house_delta_minor`.
- Unit acceptance test verifies that the response house reference matches the persisted house posting and the signed display amount equals the posting amount.
- Latest tested code head: `6b42aac11f273527e2eefd2a9293db5bdff68461`.
- GitHub Actions run `48879279536`, validation job `150316221923`: success; D1 migrations, provisioning, expiry state machine, house ledger assertions and `npm run check && npm test` all passed; **401 passed, 0 failed**.
- Production deploy job `150316778559`: skipped (PR event). No production change.


### 12.9 Member round API terminal visibility — latest CI

- `roundToApi` no longer exposes opening-time `policy_scope`, `effective_winrate_bps`, or `distribution_mode` as the policy actually applied while a round is `ACTIVE` or `PENDING_SETTLEMENT`.
- Only a terminal `SETTLED` response exposes `policy_scope_applied`, `policy_target_bps_applied`, `policy_mode_applied`, and final MENANG/KALAH/payout fields.
- `VOID_REFUNDED` response exposes the refund amount and technical resolver reason without a game outcome.
- API-level tests cover ACTIVE, PENDING_SETTLEMENT, SETTLED and VOID_REFUNDED response shapes.
- Latest tested code head: `3fd2d0b79e37f46bbac49201515be69c31c8f32a`.
- GitHub Actions run `48879857660`, validation job succeeded: **402 passed, 0 failed**. Production deploy job skipped because this is a Pull Request.


### 12.10 Expiry policy and final evidence immutability — latest checkpoint

**Tested code head:** `80bd2ebdd5a916a0f1e39a0893ba7f5529774c9a`  
**CI run:** `48880483551`, validation job `150320438108`: **405 passed / 0 failed**.  
**Production deploy:** skipped (Pull Request event).

Additional verified controls:
- D1 terminal-resolution trigger now also locks expiry price ticks, quote timestamp/source, quote age, and settlement ledger reference, in addition to resolved policy/outcome/profit and resolver fields.
- Local D1 tests attempt to rewrite terminal expiry evidence after `VOID_REFUNDED`; the update is rejected.
- Policy resolution tests pass an explicit expiry timestamp to `findEffectivePolicy`. Active Per User policy overrides only target Winrate, inheriting Global distribution mode and batch size. Expired/absent Per User policy falls back to Global. Inactive Global policy returns disabled.
- Batch Quota is still assigned by the legacy create-round path at opening and is **not** yet compliant. The old flow remains unreachable because `KOIN_ROUND_ENGINE_READY=false`.

Remaining core blocker is the real settlement refactor: claim/lease and state transition, expiry-time policy selection, Batch Quota slot assignment inside the final atomic settlement transaction, Member+house win/loss/refund postings, and recovery. Existing quote provider/precision inputs remain unverified.


## 14. Candidate correction checkpoint — 13 December 2026

| Area | Result | Status |
|---|---|---|
| Active authority | Final ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; final product decision and Admin Winrate specification re-read. | VERIFIED |
| Product outcome contract | All five durations use Admin Winrate; policy is snapshotted at acceptance; Market Reference is visual only. | VERIFIED |
| Previous migration/runtime mismatch | Previous round INSERT omitted `decision_mode` and `policy_context_at_open`, and attempted to persist public `outcome` before terminal settlement despite the D1 CHECK. | CORRECTED IN PR CANDIDATE |
| Round state machine | Settlement transitions ACTIVE → PENDING_SETTLEMENT → SETTLED inside one D1 batch. | CANDIDATE; CI REQUIRED |
| Settlement accounting | Member ledger and signed house counter-entry are written atomically. Win counter-entry is negative profit only; loss counter-entry is positive consumed stake. | CANDIDATE; CI REQUIRED |
| Member disclosure | Accepted Winrate, scope, distribution mode and versions stay visible during ACTIVE/PENDING; result/payout remain hidden until SETTLED. | CANDIDATE; CI REQUIRED |
| Five-minute duration | Unsupported HYBRID_5M market-direction path removed; 5m uses the same Admin Winrate contract. | CANDIDATE; CI REQUIRED |
| Production | Existing Worker `biner` and D1 `biner-db` remain on pre-Koin production deployment. Read-only inspection found no Koin Engine tables. | VERIFIED; NO REMOTE WRITE |
| Readiness | `KOIN_ROUND_ENGINE_READY=false`. Recovery, retry/DLQ, timeout/refund, concurrency/response-loss, A/B isolation, roles, backup/restore and rollback remain open. | GATE 0 NO-GO |

The seven-file source/test/migration correction is commit `1109dcac8fc26da0fc43c620fd107d32ca830f8e` on the existing draft PR #38 branch. Its CI is pending verification. It is not merged to `main` and is not deployed. The previous CI result of 405/405 applies only to the prior head, not this new commit.
