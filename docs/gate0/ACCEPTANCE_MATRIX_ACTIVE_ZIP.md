# BINER v1.1 — Active ZIP Acceptance Matrix

**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Revision:** 11 December 2026  
**Verification:** archive CRC PASS; MANIFEST 64/64 files match declared byte length and SHA-256.  
**Status:** acceptance definition only; no functional acceptance is claimed by this document.

## 1. Authority and interpretation

The root README.md in the package is the highest authority. Follow it with 00_PANDUAN/00_MASTER_PLAN.md, 02_KEPUTUSAN_PRODUK_FINAL.md, 03_CATATAN_REVISI_11_DESEMBER_2026.md, 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md, then the detailed documents in 01_RENCANA through 07_TEMPLATE. 99_ARSIP_NON_AKTIF is not an active instruction source.

A criterion is PASS only when exercised against the current implementation in isolated QA and backed by source, API, database, or browser evidence. Mockups, prose specifications, fixture data, and a green CI run against a conflicting contract do not prove acceptance.

## 2. Visual/artboard acceptance — 26 artboards

| ID | Artboard | Required acceptance evidence |
|---|---|---|
| V01 | 01 Beranda Gim | Authenticated account data; Total/Available/In-use Koin reconcile; last rounds and links work; no cash value or DATA CONTOH |
| V02 | 02 Arena Tantangan | Canonical visual references, timeframe, amount/duration controls, effective Winrate and source, closed-loop disclosure |
| V03 | 03 Ronde Berjalan | Zero/one/multiple active rounds; server status; refresh/reconnect; countdown; no tab highlight |
| V04 | 04 Log Ronde | All/MENANG/KALAH filters, date/reference filters, pagination/detail, account ownership |
| V05 | 05 Statistik & Performa | Today/7-day/30-day calculations from the same authoritative round set; no fixture fallback |
| V06 | 06 Tas Koin | Total/Available/In-use and ledger timeline reconcile; no cash conversion |
| V07 | 07 Profil & Keamanan | Current authenticated identity, masked email, supported security actions, logout |
| V08 | 08 Notifikasi | Read/unread persistence, safe destinations, no Top Up success path |
| V09 | 09 Pusat Bantuan | Search, six FAQs, empty search, only verified support links |
| V10 | Drawer navigasi | Open/close/backdrop/focus, destinations, preserved parent route and tab state |
| V11 | Picker grafik | Search/selected/empty/stale/unavailable states; symbols are visual only |
| V12 | Preview sheet | Same sheet as confirmation; direction selectable when opened by PRATINJAU; zero create API calls and zero Koin reservation |
| V13 | Confirmation action | Same sheet as V12; one explicit confirmation; exactly one create request; Batal closes before submit only |
| V14 | Processing | Loading/disabled/success/error/timeout/dedupe; uncertain response reconciles by server record |
| V15 | Active round | Server state, countdown, refresh/reconnect, more than one round |
| V16 | Result | Only MENANG/KALAH; correct Koin result; refresh does not settle twice; link to log |
| V17 | Log detail | Round fields and values match source record |
| V18 | Coin detail | Event/reference/amount/before-after only where supported by actual data |
| V19 | Notification detail | Read state persists; destination is authorized and safe |
| V20 | Profile subpages | Only supported routes/actions; back/title context |
| V21 | Logout | Cancel preserves session; confirm invalidates session |
| V22 | Empty states | All five documented conditions; correct CTA; no fixture substitution |
| V23 | Top Up placeholder | Disabled “Segera Hadir”; no modal/sheet/API/network/payment/ledger effect |
| V24 | Admin Winrate Global | 0–100% target, Probability/Batch Quota, batch size where relevant, effective schedule, active/pause, preview, version, audit |
| V25 | Admin Winrate Per User | One verified user target; only target rate overrides; mode/batch/schedule inherit Global unless an approved existing contract proves otherwise |
| V26 | Admin Audit Log | Append-only policy lifecycle with actor/role, scope, target, before/after, reason, effective time, version and request/correlation ID |

## 3. Product and interaction invariants

| ID | Invariant | Acceptance evidence |
|---|---|---|
| P01 | Koin is closed-loop, internal and non-cash; never bought/sold/transferred/withdrawn/redeemed | UI/API/source scan; no Rp/IDR/rate/cash value; no financial consumer |
| P02 | Top Up is disabled “Segera Hadir” only | Browser and network trace: zero modal, API, payment, callback or ledger mutation |
| N01 | Exactly four bottom tabs: Beranda, Log, Arena, Profil | Route/navigation test |
| N02 | Only screens 01/04/02/07 highlight their corresponding tabs; 03/05/06/08/09/detail highlight none | Route/back-stack screenshots and navigation tests |
| A01 | PRATINJAU opens the one shared sheet without a selected direction | UI state test and zero network request |
| A02 | NAIK/TURUN open that same sheet with the direction filled | UI state test |
| A03 | Preview does not create a round or reserve/debit Koin | Network trace and before/after read-only account comparison |
| A04 | Only Konfirmasi & Mulai Ronde sends one create request; Batal only closes pre-submit preview | Request count, idempotency and server record |
| M01 | BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H are visual references only | Source/API data-flow audit; outcome test proves no market input |
| R01 | Terminal outcomes are only MENANG or KALAH | Schema, API, engine and test assertions |
| R02 | PENDING/PROCESSING/ERROR/TIMEOUT/DISCONNECTED/RECONCILIATION are technical states, not outcomes | Fault/restart/reconnect tests; server record reconciliation |
| R03 | Technical failure never auto-settles KALAH or refunds without authoritative server evidence | Fault injection and ledger comparison |
| W01 | Global target range 0–100%; Global is fallback for every user without an effective override | Policy resolver tests at 0%, 60%, 100% |
| W02 | PER_USER override targets exactly one user_id and changes no other account | A/B policy snapshot tests |
| W03 | Disable/expire PER_USER returns that account to current GLOBAL | Before/after policy snapshot |
| W04 | GLOBAL pause blocks new rounds for all users, including users with PER_USER override | Atomic pause race test and no round/reservation/ledger change |
| W05 | PROBABILITY and BATCH_QUOTA are both supported | Server-side outcome tests for both modes |
| W06 | GLOBAL batch and each PER_USER batch are isolated; server randomizes order; remainder/partial/rounding are recorded | Batch ledger and independent scope tests |
| W07 | PER_USER distribution mode, batch size and schedule follow GLOBAL unless an explicitly supported existing contract and written approval prove otherwise | Policy resolver/API/UI contract test |
| W08 | Policy version, effective time, actor, reason, status and audit trail are persisted; accepted round snapshot is immutable | Mid-round policy change test and audit export |
| W09 | Member disclosure appears immediately before confirmation with effective rate and source | Exact UI copy and API snapshot match |
| O01 | Winrate controls MENANG/KALAH distribution; payout factor is independent and only applied after MENANG | Source/API test |
| O02 | For MENANG: N=M×r; H=M+N; r is selected from 0.89–0.95 inclusive in 0.01 steps | Unit/D1 integration and settlement record |
| O03 | For KALAH, the full played modal is lost; no refund or extra debit | Unit/D1 integration and ledger reconciliation |
| C01 | All Koin values use integer cents/decimal arithmetic and ROUND_UP on absolute value | 0.001→0.01; 1.231→1.24; 1.230→1.23; 9.999→10.00; negative debit gets minus after rounding |
| L01 | Reservation/debit follows the actual existing ledger model; no double debit/credit | Atomicity, retry, crash-window, settlement and refresh tests |
| I01 | Account A/B isolation covers balance, active rounds, log, ledger, statistics, notifications, profile and direct resource-ID tampering | QA accounts and backend rejection evidence |
| Q01 | Responsive acceptance at 360, 390, 430 CSS px and desktop | Same viewport screenshots and visual comparison |
| Q02 | Public/auth regression and approved public baseline unchanged | Route smoke, screenshots, hashes and regression tests |
| Q03 | All critical tests pass; high/critical security issues closed; rollback path documented | Exact-head CI, QA restore/rollback rehearsal, release checklist |

## 4. Active-package details that remain BELUM DIKETAHUI

These values are not defined by the active ZIP and must not be inferred from current source, migration defaults, fixtures or later repository documents:

1. **Initial numeric GLOBAL Winrate:** the package defines the 0–100% range and GLOBAL fallback, but does not set an initial percentage. A 50.00% seed is not an active-ZIP decision.
2. **BATCH_QUOTA batch size bounds:** a batch-size field is required where relevant, but numeric minimum/maximum are not specified.
3. **BATCH_QUOTA integer allocation/remainder algorithm:** the package requires server-randomized order and recording of rounding, partial batches, remainders and unfinished batches; it does not specify the exact integer rounding/carry/close formula.
4. **Hard per-round stake minimum/maximum:** the README lists UI presets 250.00, 500.00, 1,000.00 and 2,500.00 Koin, but no hard minimum/maximum. Do not promote 100–100,000 from later code to product authority.
5. **Payout-factor random distribution and seed/entropy:** the allowed factors are explicit, but the package says the distribution, seed and generator must be verified; equal likelihood must not be assumed.
6. **Production initial allocation/provisioning:** the 125,000.00 Koin figure is explicitly a fixture/example, not a production allocation rule.

## 5. Current repository/production drift — not acceptance

The current main implementation and production schema conflict with the active package:

- src/koin-engine.js hardcodes PROBABILITY, sets batchSize=null, and rejects policy request fields distributionMode, mode, and batchSize. Main tests explicitly assert BATCH_QUOTA retirement.
- Current source/migrations/production settlement constraints use 85–95% profit and 1.85x–1.95x total multiplier. Active ZIP requires 89–95% profit and 1.89x–1.95x total prize.
- Current source and production trigger enforce 100.00–100,000.00 Koin per round. Active ZIP does not set hard stake bounds.
- Migration 0029 seeds 50.00% GLOBAL; the active ZIP does not set a numeric initial rate.
- Production D1 is at migration 0028; 0029 and 0030 are absent. Production koin_rounds still constrains old .vxc symbols, while current main API accepts canonical symbols.
- Production D1 has zero Koin accounts, ledger rows, policy versions, batch rows, rounds and admin operations; 18 legacy wallet rows remain. Active Owner and owner_guard rows are zero.
- Main CI and candidate CI can be green while asserting a conflicting contract; they are not active-ZIP acceptance.

## 6. Required gate

**GATE 0 remains NO-GO.** The matrix is a test contract, not permission to implement rounds, outcomes, provisioning, ledger or migrations. Resolve technical facts and product values that are explicitly undefined only through documented evidence/approved decision; keep unknowns labelled BELUM DIKETAHUI.

## Run 267 — 26-artboard acceptance status (2026-12-17T10:31:26+07:00)

- Package inventory verified: 9 Member screens, 14 derived states, 3 Admin Winrate screens; 26/26 PNGs present.
- Main Member builders exist for all nine screens, but internal routes 03/05/06 are not exposed by Koin navigation. Main UI is not deployed in Worker v89.
- States 18 Koin-history detail and 19 notification detail have no dedicated view/route. States 14 processing, 15 active-round countdown, 20 profile subpages and 22 empty/error states are partial. State 23 remains disabled placeholder with an extra inert detail route.
- Admin Global/Per User share one tab; Audit Log uses generic audit API; batch and pause controls absent.
- Current tests assert the wrong nav order, payout lower bound, BATCH_QUOTA retirement and 50% seed. Current CI success does not satisfy the active ZIP acceptance matrix.
- Gate 0 remains NO-GO.


## Run 313 — active-ZIP acceptance refresh (2026-12-19T02:30:15+07:00)

| Area | Current evidence | Status |
|---|---|---|
| Package integrity | Exact SHA and all 64 manifest payload hashes/byte lengths match; ZIP CRC PASS. | PASS |
| Production identity | main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; Worker v89/100%; D1 UUID verified. | PARTIAL |
| D1 state | 28 migrations through 0028; Koin operational rows 0; policy control exists unpaused; Owner/guard 0; SELECT-only rowsWritten=0. | PARTIAL |
| Outcome mode | Live source and D1 triggers reject BATCH_QUOTA; active ZIP requires it and separate Global/Per User batch accounting. | NO-GO |
| Payout | Live source/trigger use 85–95 profit and total 1.85x–1.95x; active ZIP requires r=0.89–0.95 and H=M+N (total 1.89x–1.95x). | NO-GO |
| Stake bounds / initial Global | Main and unapplied migrations set numeric values; ZIP leaves both BELUM DIKETAHUI. | NO-GO |
| Owner | Candidate PR #126 CI 412/412; production Owner/guard absent and Owner secret bindings absent; no independent review. | NO-GO |
| Public baseline | Fresh web opens fail before HTTP; status and same-version screenshot evidence unavailable. | NO-GO |
| Backup/rollback | Current D1 bookmark available; no isolated restore or Worker rollback rehearsal. | NO-GO |

**Overall Gate 0: NO-GO.** See `evidence/run313-owner-koin-live-contract-recheck-20261219-0230wib.md`. This matrix does not authorize production writes, migration, provisioning, round/outcome integration, or deployment.
