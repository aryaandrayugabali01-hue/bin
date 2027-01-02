# G0-R722 — exact-head CI, Worker/D1 and provider recheck

**Timestamp:** 2027-01-02T20:31:45+07:00 (Asia/Jakarta)  
**Task ID:** G0-R722-CI-WORKER-D1-MARKET-RECHECK-001  
**Mode:** read-only production inspection; isolated GitHub CI/QA evidence only.

## Authoritative package
- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Size: 7,873,015 bytes. ZIP integrity test PASS.
- Root README is inside BINER_Rencana_Pengerjaan_Member_v1.1/README.md. MANIFEST declares 64 files; all 64 byte lengths and SHA-256 values PASS.
- Direct BOS authority dated 19-Dec-2026 supersedes only the conflicting ZIP clauses: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; stake 100.00–50,000.00 Koin; no IDR/Rupiah value or exchange rate; Top Up disabled; initial Member Koin 0; manual Admin provisioning; winning profit component 0.85–0.95 inclusive, step 0.01.

## GitHub and candidate CI
- Repository: aryaandrayugabali01-hue/bin; current main SHA: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.
- Audit branch before this evidence: audit/gate0-v11 at c0d8e5ae4f166fa4a5908f89d0340aa27eb7f9c6.
- PR #176: OPEN, Draft, unmerged; head ab64edd4a1dd74fbb324be38129eb543f55e02be.
- PR #176 Biner CI run 53242072447: SUCCESS. Command npm run check && npm test; 603 tests, 602 pass, 0 fail, 1 skipped. Skipped test: Admin list/claim/status HTTP isolation against a restored production D1 clone. The local isolated restore rehearsal passed with a synthetic migration-0028 snapshot, 38 migrations through 0041, candidate runtime PASS and schema-aware v89 rollback rehearsal PASS. This is not production D1 restore or production rollback evidence.
- PR #176 UI Boot QA run 53242072442: SUCCESS at workers.dev root, 393x852. Breathing-logo animation observed; old spinner/orbit absent; pageErrors=0; failedRequests=0; one expected unauthenticated 401 console response. Artifact 18442144028, SHA-256 72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13. This is root-only boot evidence, not full public-route or Member screen acceptance.
- PR #186: OPEN, Draft, unmerged; head bc30161458f47dd7c093280d782a127234460756. Exact-head Biner CI 53235613205 SUCCESS, 422/422 pass, 0 fail, 0 skipped; deployment skipped. It is the narrow fail-closed guard for active retired BATCH_QUOTA policy rows.
- PR #176 is not acceptable for merge under the active BOS authority. Its changed files include migrations/0041_koin_topup_qris.sql, src/koin-topup.js and a branch authority document asserting mandatory Dipay Top Up and 1 Koin=Rp100. Migration 0041 creates QRIS/Dipay top-up order and TOPUP_CREDIT ledger functionality; src/koin-topup.js defines IDR_PER_KOIN=100 and the Dipay callback. These conflict directly with the 19-Dec disabled-Top-Up/no-IDR contract. CI success does not cure the product-contract conflict.

## Live Cloudflare and D1 snapshot
- Worker biner: version 95 at 100% traffic; active version 64964be0-4b03-451b-a4ab-f89bad948723; deployment 836d7011-5551-432f-9756-cbd4b7406a8. Source annotation f7d53334da560831c409a8425130416a13dce748 is PR #176 lineage.
- Worker architecture inspection confirms the existing custom domain and workers.dev endpoint, DB binding to biner-db, and the existing every-minute schedule.
- Secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap binding names. Secret values were not read.
- Production D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485: 24 application tables; latest applied migration 0028_winrate_multiplier_contract.sql.
- Aggregate users status: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No active Admin and no Owner role row. owner_guard count=0.
- Koin accounts, Koin ledger, rounds, policy versions, policy audit and policy batches row counts are all zero.
- Current koin_rounds schema retains legacy symbol constraints and BATCH_QUOTA/batch columns. The probability-only trigger rejects BATCH_QUOTA on new round inserts, but the schema is not fully retired. Stake trigger still permits 100.00–100,000.00 Koin, not the required 100.00–50,000.00. Existing schema has six legacy symbols rather than the four approved visual reference pairs.
- All D1 checks were SELECT/PRAGMA only; rowsWritten=0. No production write or migration was sent.

## Market Reference source and licensing
- Current main src/market-data.js blob bc918d5466e2a308682e8bd54561ed3f8d0c2357 still uses Kraken, Binance and CoinGecko fallback for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, 24-hour ticker values, 5-second cache and 60-second stale fallback. It does not provide the approved BTC/USDT, ETH/USDT, XAU/USD and EUR/USD chart series across 1m, 5m, 15m, 30m and 1H.
- Current main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 validates the four approved pair labels but has no market-price/provider dependency; outcome remains source-separated from Market Reference.
- Kraken's official API guide requires prior permission for certain non-personal commercial use of public endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance API Market Data Terms provide a non-commercial CC BY-NC-SA grant and state commercial use requires a separate written enterprise data licence: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms prohibit use of its API for or to promote gambling. BINER's classification under that clause remains unresolved: https://www.coingecko.com/en/api_terms
- Twelve Data Terms limit ordinary data use to internal use unless a tier, add-on or written agreement authorizes display to third parties; its pricing page distinguishes internal/personal plans from customer-facing business plans: https://twelvedata.com/terms and https://twelvedata.com/pricing
- Account-specific rights, plan entitlements, written permissions and exact provider mappings remain BELUM DIKETAHUI.

## Gate 0 outcome and boundaries
- Gate 0 remains NO-GO. Critical blockers: production Owner custody and active Admin absent; D1 is still at 0028 with wrong stake ceiling/legacy symbol schema; PR #176 contains prohibited Top Up/IDR implementation; production restore and Worker rollback remain unverified; full public-route and all Member/Admin screen acceptance are not proven; Market Reference provider rights and exact chart coverage remain unresolved.
- No public/auth page, production Worker, D1, binding, secret, user, balance, ledger, round or settlement was changed in this run. No deployment, merge, restore, rollback, provisioning or migration was performed.
- Next task: continue evidence-led Gate 0 work on Owner custody/role isolation, complete public route baseline and restore/rollback proof, and close Market Reference provider-rights and exact instrument/timeframe coverage. Keep production changes blocked while Gate 0 is NO-GO.
