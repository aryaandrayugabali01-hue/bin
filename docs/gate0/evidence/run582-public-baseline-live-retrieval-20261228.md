# Run 582 — Public baseline live retrieval retry

**Timestamp:** 2026-12-28T16:25:36+07:00 Asia/Jakarta  
**Task:** `G0-582-PUBLIC-BASELINE-ROUTE-VISUAL-COVERAGE-AND-LIVE-RETRIEVAL-RETRY-001`  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** 65 entries; `unzip -t` passed; SHA-256 matched the pinned package.

## Identity recheck

- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this commit: `audit/gate0-v11` at `6adfe15298ad3106a19a9ab11d76c89be759f802`.
- Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: read-only public retrieval; no source, route, D1, Worker, secret, binding, or traffic mutation.

## Live retrieval

- Cloudflare Browser Rendering `content` request to `https://biner.my.id/`: **HTTP 200**, title `Biner | BINER`, final URL unchanged.
- Canonical desktop screenshot: **captured** at 1440×900, DPR 1, non-mobile; stored at `docs/gate0/evidence/run582-public-root-desktop-1440x900.jpg`.
- Screenshot SHA-256: `91723e2a51cd29eb8739f127460a1693699f192686587bf112587ab564a62fba`.
- Canonical mobile screenshot retry: **HTTP 429**, Cloudflare error 2001, Retry-After instruction 10 seconds; no screenshot artifact was produced.
- Follow-up route probes were not sent after the rate-limit response; no status is inferred for those routes from this run.

## Accepted prior baseline retained

Run 575 remains the accepted public baseline: 48/48 fixed-viewport captures, 28/28 HTTP route/asset checks, and 24/24 cross-host visual pairs accepted by exact encoded-byte equality. This run is a fresh supplemental root-page retrieval and desktop capture; it does not replace the full accepted manifest or claim a new 12-route recapture.

## Outcome

Public/auth pages remained unchanged. Production Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, and traffic remained unchanged. Public baseline remains **PASS on Run 575 evidence**, with this run's mobile recapture deferred due Browser Rendering rate limiting.


## Run 582 follow-up — Admin Login and production D1 read-only snapshot

**Timestamp:** 2026-12-28T16:25:36+07:00 Asia/Jakarta

- Cloudflare Browser Rendering content retrieval for `https://biner.my.id/admin/login`: **HTTP 200**, final URL unchanged, title `Biner | BINER`.
- Admin Login screenshot retry at 1440×900, DPR 1 returned **HTTP 429 / error 2001** with a 10-second retry instruction. No screenshot artifact was produced.
- Production D1 read-only query `SELECT * FROM d1_migrations ORDER BY id DESC LIMIT 5` returned five migration-history rows; latest applied migration is `0028_winrate_multiplier_contract.sql` (migration ID 28). Query metadata: `rows_read=5`, `rows_written=0`, `changed_db=false`.
- This D1 check confirms the previously recorded production snapshot; it does not authorize or perform migration, provisioning, or data mutation.


## Run 582 mobile root capture

- Captured `https://biner.my.id/` at 390×844, DPR 2, mobile/touch.
- File: `docs/gate0/evidence/run582-public-root-mobile-390x844.jpg`.
- SHA-256: `5eeac6e35274d08860df187f3184cdc3a85c82e502f1a0ac70792587ee304b44`.
- This is a fresh supplemental mobile capture; it does not replace the accepted Run 557/575 full route matrix.
