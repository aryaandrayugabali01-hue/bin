# Gate 0 Run 600 — PR #170 exact-head CI, restore, Owner/Admin QA and API boundary

- Timestamp: 2026-12-29T11:27:18+07:00 Asia/Jakarta
- Task ID: `G0-600-PR170-EXACT-HEAD-CI-RESTORE-OWNER-QA-AND-API-BOUNDARY-001`
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive: 65 entries including `MANIFEST.json`; manifest `file_count_excluding_manifest=64`. Root `README.md` is the highest authority. The 19 December BOS override remains active: (r=0.85)–(0.95), step (0.01); Admin Winrate is separate; PROBABILITY only; BATCH_QUOTA retired; no Koin/IDR conversion.

## Baseline identity

- Repository `aryaandrayugabali01-hue/bin`: main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `259df8828a987c0fb1e97ed89472439798ed7d57`.
- PR #170 exact candidate HEAD: `53d836b6ba83bbe3d2448acc247f0fab680fc382`; PR is OPEN / DRAFT / UNMERGED.
- Cloudflare Worker `biner`: active version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)), 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; latest applied migration 0028.

## Exact-head candidate acceptance

- Biner CI #4835 / run `52442047686`: SUCCESS. Source pack and `npm run check` passed. `npm test`: 501 tests, 500 passed, 0 failed, 1 skipped. Deployment job SKIPPED.
- Snapshot restore #957 / run `52442043939`: SUCCESS. Production D1 export was read-only; exact migration-0028 baseline verified; snapshot restored only into isolated local D1; candidate migrations and integrity/Global-policy checks passed; exact candidate test suite reported 501 passed, 0 failed, 0 skipped; ephemeral snapshot files were removed.
- G0-537 QA #34 / run `52442043940`: SUCCESS on disposable local D1 at candidate migration head 0040 (36 migrations). Direct Owner credential login, singleton Owner guard, Owner-created Admin, Admin direct login/role boundary, enabled Global 50.00% PROBABILITY policy and Admin-attributed audit all passed. No Cloudflare API, remote D1, production provisioning or deployment was used.
- The prior P1 workflow secret-scope finding is remediated in the candidate: the job-level secret was removed; the real Cloudflare token is scoped to the read-only export and explicitly approved release steps. Install/test steps do not inherit the token. Formal independent review is still missing.

## Live API boundary

- Candidate `src/ui.js:3817` uses `fetch(path, ... credentials:'include')`; Koin calls use relative `/api/koin/...` paths (e.g. lines 4913–5004).
- Candidate `src/index.js:16–24` defines security headers under `CORS_HEADERS`, but there are no `Access-Control-Allow-*` headers. Unsafe-method Origin / `Sec-Fetch-Site` validation is at lines 732–740. No explicit OPTIONS handler exists; unmatched API routes return 404 at line 1330.
- Run 599's live OPTIONS matrix returned HTTP 404 without Access-Control-Allow headers on 11 tested endpoints. Same-origin UI operation is not disproven; cross-origin preflight is unsupported. External browser/mobile/partner consumers remain BELUM DIKETAHUI. No CORS broadening was implemented without an approved origin contract.

## Live D1 parity

- Fresh aggregate SELECT: Owner=0; active Admin=0; owner_guard=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0.
- Live triggers include `koin_policy_config_only_winrate`, `koin_round_probability_only` and `koin_policy_batches_no_delete`; batch-table INSERT/UPDATE retirement guards are absent. Candidate migration `0040_retire_batch_quota_write_paths.sql:38–63` adds them but is not live.
- Live stake trigger caps at 10,000,000 cents (100,000.00 Koin). Candidate `0032_koin_max_stake_50000.sql` sets 5,000,000 cents (50,000.00 Koin) but is not live.
- Production schema lacks the Admin–Member assignment table and `auth_epoch` columns. Historical BATCH_QUOTA fields/checks and legacy symbols remain in the live schema.
- All D1 operations were SELECT/schema reads; `rows_written=0`; `changed_db=false`.

## Decision and next action

- Gate 0 remains **NO-GO**. Candidate CI/restore/Owner QA are PASS, but production schema/identity parity, external-consumer inventory, market acceptance, independent review and production rollback/live acceptance remain incomplete.
- No public/auth pages, production Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain or traffic were changed.
- Next exact task: `G0-601-PRODUCTION-PARITY-AND-INDEPENDENT-REVIEW-READINESS-001`.
