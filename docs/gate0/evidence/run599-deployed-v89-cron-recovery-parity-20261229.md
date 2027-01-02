# Gate 0 Run 599 — Deployed v89 Cron recovery parity and external API acceptance

- **Task ID:** `G0-599-DEPLOYED-V89-CRON-RECOVERY-PARITY-AND-EXTERNAL-API-ACCEPTANCE-001`
- **Timestamp:** 2026-12-29T10:31:08+07:00 Asia/Jakarta
- **Authority:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 archive entries, manifest 64/64 PASS.

## Verified facts

- `main` HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run `d91b7af9f397b9de07d2b971daff17093b1aee11`; PR #170 candidate pre-run `cff01d05321112c6669fe0df48776d34207cf23a`.
- Worker `biner` v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- Direct read-only Cloudflare Worker Script download returned active `index.js` bundle 1,204,895 bytes, SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. The deployed scheduled handler catches/logs `settleDueRounds` errors inside `ctx.waitUntil` but does not rethrow.
- Current main and PR #170 pre-run candidate share that failure-swallowing handler. Audit branch source uses `await settleDueRounds(env)`, logs, then rethrows. Audit-branch CI #4834 / run `52433741003` passed 444/444; deploy skipped.
- PR #170 QA branch updated in commit `53d836b6ba83bbe3d2448acc247f0fab680fc382` with the recovery fix, runtime failure/empty-scan tests, and a restore-workflow trigger. Exact-head CI #4835 `52442047686`, restore #957 `52442043939`, and G0-537 #34 `52442043940` were queued; results pending.
- Production D1 latest migration 0028; 24 tables. Owner guard/Owner/active Admin/Koin account/Admin operation/ledger/round/policy/audit counts are all zero. `admin_user_assignments` and `koin_topup_orders` are absent. Stake trigger still caps at 100,000.00 Koin; batch-table INSERT/UPDATE retirement guards are absent.
- D1 queries were SELECT-only; `rowsWritten=0`; `changed_db=false`.
- Cloudflare architecture scan found no named incoming Worker service binding/Queue consumer. External browser/mobile/partner consumers remain BELUM DIKETAHUI.
- Web-reader and local curl could not retrieve live HTTP/OPTIONS responses because the reader returned an access error and local DNS could not resolve the domain. No outage is inferred; live status remains BELUM DIKETAHUI.

## Decision

Gate 0 remains **NO-GO**. Production Owner/Admin and schema parity, market feed rights/freshness, live HTTP/OPTIONS, external client inventory, restore/rollback, and independent review remain open. Public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic were unchanged. No production deployment, migration, provisioning, or data mutation occurred.

**Next exact task:** `G0-600-VERIFY-PR170-RECOVERY-RESTORE-AND-HTTP-OPTIONS-ACCEPTANCE-001`.


## Browser Run live HTTP/OPTIONS follow-up — 2026-12-29T10:38:41+07:00 Asia/Jakarta

- `GET /`, `GET /admin/login`, `GET /owner/login`, `GET /api/health`, `GET /api/config`, and `GET /api/market`: HTTP 200.
- Unauthenticated `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/admin/koin/overview`, and `GET /api/admin/koin/batches`: HTTP 401. No private records were accessed.
- `OPTIONS /api/koin/rounds` (requested POST) and `OPTIONS /api/admin/koin/overview` (requested GET): HTTP 404; no Access-Control-Allow-Origin/Methods/Headers were returned.
- A second probe batch was rate-limited (HTTP 429 / code 2001, 20-second wait advised) and was not retried. No new screenshot was captured.
- These are live route facts; they do not change the accepted Run 575/582 screenshot baseline. No public/auth page, Worker, D1, or user data was changed.


## Browser Run expanded OPTIONS matrix — 2026-12-29T10:39:23+07:00 Asia/Jakarta

- 11 explicit OPTIONS requests (health, config, market, Koin policy/account/rounds/ledger, Admin overview/policies/global-policy/pause) all returned HTTP 404.
- No Access-Control-Allow-Origin, Access-Control-Allow-Methods, or Access-Control-Allow-Headers were present.
- No authenticated or mutating request was made. This confirms the sampled preflight gap and leaves external consumer inventory unresolved.
