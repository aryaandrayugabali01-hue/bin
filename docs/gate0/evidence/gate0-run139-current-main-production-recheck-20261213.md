# Run 139 — Current-main and production read-only revalidation

**Captured:** 2026-12-13 00:24:43.940 UTC (Asia/Jakarta = UTC+07:00; source timestamps below are preserved as returned by GitHub/Cloudflare).  
**Task:** `G0-KOIN-CANDIDATE-REBASE-AND-RECOVERY-RESOLVER-139`  
**Mode:** Read-only production inspection; documentation-only audit-branch write.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Audit branch:** `audit/gate0-v11`

## 1. Authoritative package verified

- Library source: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Size: 7,873,015 bytes; 65 archive entries; ZIP CRC check returned `None` (no corrupt member).
- Root active README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; `99_ARSIP_NON_AKTIF` is historical only.

Relevant binding rule in the active README §3.5: after a round is accepted, technical interruption must be recovered from the authoritative server record; it must not be automatically classified as loss or have the stake returned without evidence. The contract file §6 and §9 says the same. Admin Winrate spec §4 prohibits manual editing of an individual round outcome; operational correction is separate and must be authorized, reasoned and audited.

## 2. Eight-plus verification checks

| # | Check | Fresh evidence | Result |
|---|---|---|---|
| 1 | Package identity/integrity | Exact filename, SHA-256, 65 entries, ZIP CRC | PASS |
| 2 | Git main baseline | Main HEAD `109877939349191b5951fd765bf57c581642762e`; latest commit removes retired MOU/finance polling UI | PASS |
| 3 | Main CI | Actions run `49041397913`; `validate` completed SUCCESS on exact main SHA | PASS |
| 4 | Main deployment workflow | Same Actions run; `Deploy existing BINER Worker` completed SUCCESS | PASS |
| 5 | Worker production allocation | Cloudflare architecture snapshot at `2026-12-13T00:18:07.776Z`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic | PASS |
| 6 | Existing infrastructure binding | Existing Worker `biner`, domain `biner.my.id`, D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; no new resources created | PASS |
| 7 | Production D1 catalog | SQLite catalog returned 21 objects: 18 project tables, `_cf_KV`, `d1_migrations`, and `sqlite_sequence`; no `coin_accounts`, `coin_ledger`, `coin_rounds`, `coin_house_ledger`, or `winrate_policy_versions` | PASS — Koin schema absent |
| 8 | Production migration ledger | Latest row `0022_dipay_qris_invoices.sql`; 22 migrations previously recorded and still confirmed | PASS |
| 9 | Account/Owner aggregate | `users`: 1 ACTIVE Admin, 3 ACTIVE Member, 0 Owner; `owner_guard` rows = 0 | PASS — Owner readiness absent |
| 10 | Candidate PR exact-head CI | PR #38 remains DRAFT/OPEN; head `daf7863721870d19c1e8f2a383d506002a3b1f90`; Check Runs total 0 and combined status `pending` with 0 statuses | NO-GO |
| 11 | Candidate/main compatibility | PR #38 is based on older main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; comparison recorded 125 ahead / 11 behind, `mergeable=false`. Its full `src/index.js`, `src/ui.js`, and workflow changes overlap the newer legacy-retirement commits. | NO-GO |
| 12 | Candidate recovery implementation | Candidate exports `refundKoinRound` without actor/role authorization; it can release the full reservation and write `ROUND_TECHNICAL_REFUND`/ `VOID_REFUNDED`. It is not routed. `settleRound` accepts only `ACTIVE`; the Durable Object treats `RECONCILIATION_REQUIRED` as terminal and clears its task. | NO-GO |
| 13 | Production query write metadata | D1 SELECT metadata: `rows_written=0`, `changed_db=false`; all D1 operations this run were SELECT-only | PASS |

**Counting note:** the current SQLite catalog lists 18 application tables plus Cloudflare's `_cf_KV` and the two migration/SQLite system tables. Earlier audit notes grouped `_cf_KV` differently and reported 19 non-SQLite tables; the actual catalog names are preserved in this run.

## 3. Recovery and candidate assessment

The current candidate does not implement a complete authorized recovery path. It has:
- server-record `accepted_outcome` and immutable `policy_context_at_open` in the proposed migration;
- a scheduler quarantine state `RECONCILIATION_REQUIRED`;
- no Admin/Owner endpoint to request replay of the accepted server settlement;
- a settlement function that only processes `ACTIVE`;
- an exported refund helper that accepts a caller-supplied reason but no actor identity or authorization.

A valid future recovery path must only replay the already accepted server snapshot, verify the exact reservation/ledger evidence and account invariant, record the authorized actor/reason and an immutable audit entry, then use compare-and-set/idempotent settlement. It must never let Admin choose MENANG/KALAH, sample a new outcome, consult Market Reference, or release Koin simply because a timeout occurred. Any invariant mismatch must remain quarantined for investigation.

The active README requires Gate 0 before functional backend/schema/ledger/provisioning work. Therefore this run did not add a resolver or modify the candidate code. A raw rebase/merge of PR #38 is also unsafe: it could reintroduce legacy routes and source removed from current main. A targeted port must be isolated from the current decommissioned main code and then run exact-head CI.

## 4. Decision

**Overall Gate 0: NO-GO.**

Blocking evidence:
1. Production Koin/Winrate schema and API are absent.
2. Owner bootstrap readiness is absent in production (Owner 0, owner_guard 0).
3. PR #38 exact-head CI is not recorded and the branch is diverged from current main.
4. Technical reconciliation remains incomplete and the unguarded, unrouted refund helper must not be exposed.
5. A/B Koin resource isolation, live public baseline/screenshot provenance, full external-consumer inventory, and production D1 restore/Worker rollback drills remain unproven.

## 5. Change and safety record

- Only this evidence document and audit progress record were written to `audit/gate0-v11`.
- No commit to `main`; no production Worker deployment/version/traffic change.
- No production D1 DDL/DML/migration, provisioning, account/balance/ledger/round/settlement/user/session/secret mutation.
- D1: `rows_written=0`; `changed_db=false`.
- Existing production domain, Worker, and D1 bindings were inspected only.

## 6. Next gated work

1. Close public baseline provenance and external API-consumer inventory.
2. Complete a written server-record recovery acceptance contract and security/ownership test matrix; keep the current refund helper unexposed and fail-closed.
3. Verify backup/export and restore in an isolated D1 database and rehearse Worker rollback using existing release mechanisms.
4. Only after Gate 0 GO, port Koin candidate changes onto current main without restoring retired financial/MOU routes, then run full local-D1 integration, isolation, idempotency and exact-head CI.


### Run 139 addendum — current-main auth regression candidates

- PR #51 `fix(auth): make first Owner bootstrap reachable and atomic` is OPEN, non-draft, mergeable, and unmerged; head `4c43bc0971fa18151043921104d2b54ec5fd42c0`, based on current main `109877939349191b5951fd765bf57c581642762e`. Exact-head Actions run #669 completed SUCCESS. Candidate includes Member profile A/B tamper and Admin-role isolation regressions, plus an atomic Owner guard/promotion/audit/session flow.
- PR #50 Member notification render fix: exact head `8f06a7d84369cf96416216ea65e410978e05e8e0`; Actions run #668 completed SUCCESS; still a PR candidate, not a production change.
- These are useful source/CI evidence only. PR #51 is not merged; production remains Owner 0 and `owner_guard` 0. A successful CI candidate is not live Owner readiness and does not prove Koin account/round/ledger A/B isolation.
- Production main still remains at commit `109877939349191b5951fd765bf57c581642762e`; PR #51 and #50 were not merged in this run.


### Run 139 addendum — Member UI / API wiring and legacy-code boundary

Current main source inspection:
- `src/index.js` has no `/api/koin/*` or `/api/admin/koin/*` handler integration. `/api/health` source response reports `KOIN_PREVIEW`, `koinEngine: NOT_CONFIGURED`, and `adminWinrate: NOT_CONFIGURED`; `/api/config` sets rounds disabled and both Global/Per User policy to NOT_CONFIGURED.
- `src/ui.js` Member refresh path fetches `/api/notifications` and `/api/auth/me` only; the Member home/arena/log/statistics/coin-bag views render unavailable placeholders. No Member Koin API fetch is wired.
- The Member `render()` allowlist maps authenticated Member pages to the Koin prototype views, and `memberNavigate('trade')` maps to `arena`; the old trading/wallet/exchange views are therefore not reachable from the mapped Member route flow.
- Legacy helper/view code and disabled endpoint strings still remain physically in `src/ui.js` and generic delegated handlers. The current main tests prove retired backend routes return 410 before D1 access and retired MOU/Dipay polling UI symbols are absent; they do not prove every obsolete wallet/trade UI helper has been physically removed. Record as static-cleanup follow-up, not as a claim that all legacy source is gone.
- Current main authentication model reads the HttpOnly session cookie, hashes it, looks up the server-side session and user, then enforces status/role. Member profile and notifications are scoped to `user.id` from that session. Role-specific Admin and Owner routes select separate cookies and call `requireRole`. PR #51 contains a separate fix for the first Owner bootstrap route, but is still unmerged.
