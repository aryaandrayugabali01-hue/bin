# Gate 0 Run 140 — Current-main, production, UI, and release revalidation

**Timestamp:** 2026-12-13T07:32:29+07:00 (Asia/Jakarta)  
**Task ID:** `G0-CURRENT-MAIN-DOMAIN-D1-UI-QA-140`  
**Mode:** read-only production inspection; source review; candidate PR review; no local checkout  
**Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package verification

- Exact Library file materialized and reopened.
- SHA-256 matches the locked value above.
- ZIP integrity test: PASS.
- Manifest: 64/64 payload files match declared SHA-256 and byte size.
- Root README and priority product/master-plan/Admin Winrate documents re-read. The ZIP remains the sole active authority; repository documentation that conflicts with it is stale.

## 2. Current production identity

| Component | Verified value |
|---|---|
| GitHub repository | `aryaandrayugabali01-hue/bin` |
| Branch | `main` |
| Main HEAD | `109877939349191b5951fd765bf57c581642762e` |
| Current `src/index.js` blob | `7223896e43dfb229afc0d0d1e7d84a41874dbd18` |
| Current `src/ui.js` blob | `bd414ee9187e4690a13b92da92634bc5d75a82a8`  
Current `src/market-data.js` blob | `d6913319fcdf4268022f8ef6cee02b157f24fc43`  
Current `wrangler.jsonc` blob | `e413ba3f6f7005e860617ee98336f97a177cdfd5` |
| Worker | `biner` |
| Active Worker version | `86341029-5724-49d2-8f1d-5a91d4e4109b`, version number 71 |
| Active deployment | `d8e65006-b952-4e01-b5fa-4ec8c6176d65` |
| Worker traffic | 100% |
| Worker custom domain | `biner.my.id` → service `biner`, environment `production` |
| D1 binding | `DB` |
| D1 database | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |

The zone Worker-route list is empty because the domain is attached through the Worker Domains API. The Worker Domains API independently confirms the custom-domain mapping above.

## 3. D1 read-only snapshot

- 19 application tables; 22 applied migrations.
- Latest applied migration: `0022_dipay_qris_invoices.sql`.
- No `coin_*`, `winrate_*`, or Koin round/policy tables exist in production.
- Aggregate state: active Admin 1, active Member 3, Owner 0, `owner_guard` rows 0.
- Production balances remain in the legacy wallet schema; Koin balance/ledger semantics are not deployed.
- Every query was SELECT-only. Query metadata: `rows_written=0`, `changed_db=false`.
- No migration, DDL, DML, export, restore, provisioning, or production data mutation was executed.

## 4. Worker settings and transport security

- Secret/binding names observed only: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the current Worker settings. Secret values were not read.
- Zone settings: HSTS disabled, Always Use HTTPS = `off`, SSL mode = `full`.
- These settings are release blockers. No zone, Worker, DNS, route, binding, or secret setting was changed.

## 5. Current-main API and Owner bootstrap

Source inspection confirms:

- `GET /api/health` reports `mode=KOIN_PREVIEW`, `realExecution=false`, `koinEngine=NOT_CONFIGURED`, and `adminWinrate=NOT_CONFIGURED`.
- `GET /api/config` reports rounds disabled, Koin engine not configured, Admin Winrate not configured, precision 2, and the configured duration/minimum/maximum preview values.
- No `/api/koin/*` endpoint is present in current main.
- Existing Member refresh uses only session/profile and notification data; it does not call a Koin balance, round, log, ledger, or statistics API.
- Legacy money-movement, Dipay, and trading routes are guarded to return HTTP 410.
- Profile updates and notification queries use the server-resolved session `user.id`; client-supplied `user_id` is not the owner selector.
- The current `/api/owner/bootstrap` path is unreachable for the first Owner: the shared route dispatcher selects `biner_owner_session` for every `/api/owner/*` path before the bootstrap handler runs. No Owner or owner_guard record exists.

## 6. Candidate fixes reviewed, not released

| Candidate | Exact head | CI | Deployment | State |
|---|---|---|---|---|
| PR #50 Member notification poller | `8f06a7d84369cf96416216ea65e410978e05e8e0` | Actions #668, `npm run check` PASS, 287/287 tests PASS | Skipped | Open, unmerged |
| PR #51 first Owner bootstrap/profile ownership | `4c43bc0971fa18151043921104d2b54ec5fd42c0` | Actions #669, `npm run check` PASS, 294/294 tests PASS | Skipped | Open, unmerged |

PR #50 fixes the Member notification poller so new notifications re-render the Koin page rather than injecting the legacy messages view. PR #51 moves bootstrap authentication to the Member session, enforces Member role, batches the Owner guard/role/audit/session changes, and adds synthetic bootstrap/profile ownership tests. Both are candidate-only and remain outside production. PR #51 cannot initialize production Owner until the controlled bootstrap credential is present.

Current main Actions #667 passed `npm run check` and `npm test` with 284/284 tests; the existing Worker deploy job succeeded for the current main commit.

## 7. Frontend and product-scope findings

- Nine Member page functions map to internal routes: `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `profile`, `messages`, and `help`.
- Bottom navigation has four primary destinations. Secondary page navigation uses internal state/back/drawer.
- Member Koin screens remain preview scaffolding. No Koin API integration or persisted data hook exists.
- Arena preview is local and non-mutating; the confirm control remains disabled. The exact effective-winrate disclosure and server-sourced policy value are absent.
- Log filters still use legacy labels rather than the required terminal outcomes MENANG/KALAH.
- Koin Bag has no disabled Top Up placeholder yet.
- Admin has one disabled Winrate panel, not the three functional Admin Winrate screens; policy storage/API and server outcome are absent.
- Legacy wallet/IDR/Rp helper code remains elsewhere in `src/ui.js`, although the Member route map does not render those legacy views. Static cleanup remains pending after the baseline gate.

## 8. Public-page protection

- Current `src/public-shell.js` blob remains `6434c250fd31318fcda08d19b8545d2073522eec`.
- Current `src/legal-pages.js` blob remains `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`.
- Compared current main with baseline commit `23fd0943d00131526c7202321820a5c58d7c6fe5`: the public landing market-card block (8,841 characters), public landing block (7,789 characters), and auth block (8,170 characters) are byte-identical.
- PR #49 removed retired MOU/payment polling/template code; it did not change `src/public-shell.js` or `src/legal-pages.js`.
- Browser Rendering screenshot request was rate-limited with HTTP 429. No new screenshot or live HTTP status was captured in this run. Existing source-level baseline remains PARTIAL; current HTTP status and approved before/after screenshot comparison remain BELUM DIKETAHUI.
- Current repository `README.md` line 20 still states `1 Koin = Rp100`, which conflicts with the authoritative non-cash ZIP. The ZIP supersedes this stale repository documentation; it must be reconciled in a later controlled documentation change.

## 9. Gate 0 decision matrix

| Area | Result |
|---|---|
| Package identity | PASS |
| Repo/Worker/domain/D1 identity | PASS |
| Public source preservation | PASS at source level |
| Public live HTTP and screenshot provenance | PARTIAL / BELUM DIKETAHUI |
| Nine-screen source map | PASS at source level; functional acceptance NO-GO |
| Koin API and persisted data | NO-GO; absent |
| Existing legacy API retirement | PASS at source level |
| Actual D1 legacy schema map | PASS; Koin schema absent |
| Outcome/Admin Winrate | NO-GO |
| Market Reference final symbols/timeframes/freshness | NO-GO |
| Auth/profile/notification ownership | PARTIAL PASS |
| First Owner readiness | NO-GO |
| Koin resource A/B isolation | BELUM DIKETAHUI; resources/endpoints absent |
| Current-main CI | PASS, 284/284 |
| Candidate PR #50/#51 CI | PASS, deploy skipped |
| HSTS/Always Use HTTPS | NO-GO |
| D1 restore and Worker rollback rehearsal | NO-GO |

**Overall decision: GATE 0 NO-GO.** No implementation phase, production schema/data change, or production release is authorized by this evidence.

## 10. Production impact and next task

**Changed in this run:** audit evidence only.  
**Not changed:** public/auth pages, main source, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, bindings, DNS, zone settings, and deployment.

**Next exact task:** `G0-PUBLIC-HTTP-AND-APPROVED-SCREENSHOT-141` — locate any historical approved public screenshot in Library, then retry live route HTTP status and same-viewport screenshots after the Browser Rendering rate limit window. Keep the public baseline read-only and preserve unknowns where no approved reference exists.


## 11. Audit branch topology

- Existing branch `audit/gate0-v11` was reused as instructed.
- Compared with current `main`, the audit branch is `diverged`: 1,215 commits ahead, 13 behind; merge base `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- This branch is retained as an audit-only evidence archive. It must not be merged wholesale into `main`; any future code or documentation transfer must be isolated to reviewed paths/commits.
