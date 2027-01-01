# Run G0-R687 — Live Cloudflare/GitHub recheck

**Timestamp:** 2027-01-01 16:26 WIB (2027-01-01T09:26:09Z Cloudflare architecture read)  
**Task ID:** G0-R687-LIVE-PARITY-PR-SYNC  
**Mode:** production metadata + SELECT-only D1 + non-production GitHub branch synchronization.

## Authority package

- File Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Hash verified in runtime; ZIP integrity PASS; 65 entries.
- Direct BOS 19 December authority remains active for the exact amended scopes.

## GitHub

- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Main CI #53107088704: completed SUCCESS; production deploy skipped.
- PR #183 branch was behind main by one commit. Synced it with a two-parent merge commit `9a6b38ae3a76139cd851538b3b78bce35a551606`, preserving the exact tested tree from `ad83c8a847a96dc61e8b1af9d64aba187762be59` and adding current main as second parent.
- PR #183 now compares ahead 14 / behind 0; open, Draft, no review submissions. GitHub REST reports mergeable=true.
- Previous exact tree CI #53108239448: isolated D1 migration PASS; `npm run check && npm test` 422/422 PASS; deploy skipped. No workflow run is associated with the new merge commit; its tree is unchanged from the tested commit.
- PR #183 body updated to show the current head and exact CI scope. It remains Draft pending independent review and Gate 0 acceptance.

## Cloudflare production

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Production source provenance remains exactly attributable to Git commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (Run 686, 9/9 source-map entries matched).
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Read-only role/status aggregate: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No PII returned. Owner=0 and owner_guard=0.
- Koin counts: accounts=0, ledger=0, rounds=0, policy versions=0.
- Actual DDL still permits six legacy `.vxc` round symbols and retains `BATCH_QUOTA` checks/columns. Live stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- Live triggers include PROBABILITY-only policy and round INSERT guards, immutable policy/ledger/account guards and reservation/settlement guards. `koin_policy_batches` has a no-delete trigger only; no live INSERT/UPDATE retirement guard was found.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent from active secret-name listing. Values were not read.
- D1 Time Travel current bookmark exists. No restore rehearsal or production restore was run.

## Candidate source and Market Reference

- Current main `src/koin-engine.js`: four approved symbols, 50,000.00 Koin max, PROBABILITY; no BATCH_QUOTA runtime token found in that module.
- Current main `src/ui.js`: four symbol names are present; quote/chart are placeholders. Full-file string check found `1m`, `5m`, `15m`, `1H`, but not `30m`; exact BOS pre-confirmation disclosure is absent.
- Current main `src/market-data.js` remains a separate six-base PAXG/BTC/ETH/BNB/SOL/XRP feed using legacy provider paths (Kraken/Binance/CoinGecko); it is not evidence of the required four-symbol/five-timeframe Koin feed.
- Main `src/index.js` still has the direct Admin secret fallback. PR #183 removes it in the non-production branch; production v89 is unchanged.

## Public baseline and runtime limitations

- Existing accepted v89 public evidence remains: 48/48 captures, 28/28 HTTP checks and 26/26 accepted visual pairs.
- Fresh web-reader opens for `/`, `/privacy`, `/terms` returned “not accessible via this tool”; no HTTP status was obtained. This does not replace or invalidate the existing origin/screenshot evidence.
- Local `git clone` could not resolve `github.com` in the container runtime. GitHub connector and existing CI evidence were used; no local npm run was claimed.

## Change boundary

- GitHub PR branch synchronization and PR description update: YES.
- Audit branch evidence/docs: YES.
- Public pages/auth pages: NO.
- Production Worker/D1/bindings/secrets/users/balances/ledger/rounds/settlements: NO.
- D1 query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.

## Gate 0 decision

**NO-GO.** Critical blockers remain: production Owner bootstrap custody and direct Admin-secret fallback; production schema parity (symbols, stake cap and batch write guard); live four-symbol/five-timeframe Market Reference and exact disclosure; independent review; restore/rollback rehearsal and live acceptance.

## Next exact task

Complete Owner bootstrap custody evidence and independent review path for PR #183; then verify the Market Reference feed/timeframe/disclosure contract and run isolated D1 restore plus Worker rollback rehearsal.

## Existing QA resource and local restore evidence

- Existing QA Worker `biner-qa` is version 1, 100% traffic, and binds existing D1 `biner-qa-db` (UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`).
- QA D1 has 26 tables and latest applied migration 0041 `0041_koin_topup_qris.sql`; it also has migrations 0031 seed, 0032 50,000 cap, 0033 batch retirement, 0038 market master, 0039 assignment and 0040 batch write-path retirement.
- QA aggregate state: users=2, owner_guard=1, koin_accounts=0, koin_ledger=0, koin_rounds=0, koin_topup_orders=0. No personal fields returned.
- Current main migration directory ends at 0033. QA D1 is ahead on a divergent historical migration chain and already has an Owner Guard record. It is not a clean current-main QA target; it was left untouched.
- Existing `tests/d1-export-restore-local.integration.test.mjs` ran in PR #183 CI #53108239448 as subtest 61 and passed. It exports an isolated local D1 database to SQL, restores to a second local D1 persistence root, compares schema/migration ledger/synthetic rows, checks foreign keys, and verifies immutable-ledger trigger survival. Both Wrangler invocations assert `--local` and reject `--remote`.
- This closes the **local D1 export/restore test** only. Production backup restore and Worker rollback rehearsal remain unverified.
