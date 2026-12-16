# Run 166 — Gate 0 live refresh

Timestamp: 2026-12-14T06:23:41+07:00 Asia/Jakarta

## Authoritative package
- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS.
- Root `README.md` and priority documents reopened; MANIFEST: 64 entries, 64 byte-length/SHA-256 matches, 0 mismatches.

## Repository and candidate
- Production source repository: `aryaandrayugabali01-hue/bin`, branch `main`, commit `109877939349191b5951fd765bf57c581642762e`.
- Non-production auth/Owner candidate: PR #51, exact head `0a2ae2a486b00d9e668b43028162801556ffbe66`; OPEN, unmerged, undeployed.
- Exact-head GitHub Actions #773 / `49173455090`: SUCCESS; `npm run check` PASS; `npm test` 334/334 PASS, 0 failures, 0 skipped; Worker deployment job SKIPPED.

## Cloudflare production identity
- Worker: `biner`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; traffic 100%.
- Domain: `biner.my.id`, enabled custom domain.
- D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker previews disabled; logs/traces enabled; `workers.dev` enabled. Architecture scan returned no configured service binding or queue consumer.
- Worker settings exposed secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were requested or emitted.

## Production D1 SELECT-only snapshot
- Database metadata: production version, APAC region, size 319,488 bytes.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- Users: Admin 1, Member 3, Owner 0; `owner_guard` rows 0.
- Legacy wallets: 18 rows; BTC/ETH/HT/IDR/TEST/USDT, 3 each; all available and locked unit aggregates are zero.
- Legacy ledger 0; positions 0; notifications 0; deposits 0; withdrawals 0; exchanges 0; `system_control.is_paused=0`.
- Schema name search for coin/Koin/round/winrate/policy/reservation returned no table matches.
- D1 query metadata for every query: `rows_written=0`; `changed_db=false`. All statements were SELECT-only.

## Exact-head auth source review (PR #51 only)
- Candidate `admitDualRateLimitAttempt` atomically admits account and source-IP keys in one D1 statement before password verification.
- Account-bound 20-bit SHA-256 proof-of-work challenge expires after 180 seconds. Consumption and one-attempt account reservation (attempts=8, 15-minute block) occur in a D1 batch before PBKDF2.
- `src/ui.js` automatically solves the proof-of-work challenge. This is compute friction, not human/account-holder identity verification. No Turnstile, OTP, WebAuthn, or MFA factor is evidenced in this candidate.
- Bootstrap format checks and the `crypto.randomBytes(32)` generator test do not prove the provenance/entropy of a deployed secret. The production bootstrap secret is absent.
- The candidate's Owner bootstrap session exception and singleton guard are not present in production main; candidate remains unmerged.

## Recovery and public baseline references
- PR #54 local synthetic D1 export/import rehearsal: Actions #744 / `49153823034`, 285/285 PASS. This is local-only, not Cloudflare D1-native or production restore.
- PR #52 local v70 Worker rollback rehearsal: run #6 PASS; production traffic rollback not run.
- Latest public smoke evidence: 37 final HTTP 200, one expected HTTP 410 for a retired MOU UUID, 22/22 current static assets HTTP 200. Screenshot hashes/viewport evidence are in `PUBLIC_BASELINE.md`; approved historical-reference pixel diff remains BELUM DIKETAHUI.

## Change boundary
- Audit branch documentation only.
- Public pages/auth pages, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed.
- No migration, DDL/DML, provisioning, deployment, production restore, or production rollback was run.
- Overall Gate 0 remains NO-GO.
