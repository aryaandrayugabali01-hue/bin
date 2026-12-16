# Run 165 — Auth registration limiter and fresh production snapshot

**Timestamp:** 2026-12-14T05:25:36.255+07:00 (Asia/Jakarta)  
**Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority verification

- Reopened and extracted the exact Library ZIP for this run.
- SHA-256 matched the required digest.
- `unzip -t`: PASS.
- Root README and active priority documents were read; README remains the highest authority.
- `MANIFEST.json`: 64/64 entries matched archive path, byte length and SHA-256; revision 7, dated 2026-12-11.
- `99_ARSIP_NON_AKTIF` was not used as active instruction.

## 2. Repository and candidate state

- Repository: `aryaandrayugabali01-hue/bin`.
- Production `main`: `109877939349191b5951fd765bf57c581642762e`.
- Audit branch before this evidence append: `audit/gate0-v11` at `601da6dfd4ec8e2ebf8c008fb68d52fb7e4b8a32`.
- PR #51: OPEN, unmerged, based on `main`.
- Current PR head after this run's changes: `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676`.
- Source change: `43093f5eabb7aa1854d82402b6e84becbadf8698`.
- Runtime regression: `0b728ec1c0063ce26212a79a306538acdc335510`.
- Source invariant regression: `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676`.
- GitHub Actions #769 / `49172215843` was IN_PROGRESS at evidence capture; no PASS claim is made.

## 3. Auth remediation performed on PR #51 only

A fresh unresolved P2 review finding showed that registration applied a shared account/email limiter to unverified phone/email identifiers before input validation. A third party could distribute invalid signup requests across source IPs and block a legitimate signup identifier.

Changes on the existing PR branch:

- Registration now uses source-IP-only admission for unverified signup identifiers.
- Shared `register:account:<phone>` and `register:email:<email>` lockout keys were removed from registration.
- Per-IP registration throttling remains in place.
- Successful registration clears only the current source-IP limiter key.
- No auth page/UI source was changed by this specific remediation.

Regression coverage added:

- Eight invalid registration requests from eight distinct source IPs against the same unverified phone all reach validation and do not create a shared phone/email lockout.
- A legitimate registration from a ninth IP succeeds.
- Eight invalid requests from one source IP are admitted for validation; the ninth request from that same IP receives HTTP 429.
- Source invariant test rejects reintroduction of shared unverified registration keys.

This is a non-production candidate. It has not been merged or deployed.

## 4. Fresh Cloudflare production identity and D1 snapshot

- Domain: `https://biner.my.id`.
- Worker: `biner`.
- Active deployment: `d8e65006-b952-4e01-b5fa-4ec8c6176d65`.
- Active version: `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- Worker D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current Worker settings list secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding appears in the current binding list. Secret values were not requested or read.
- D1 migration ledger: 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- User counts by role: `admin=1`, `user=3`; Owner=0.
- `owner_guard=0`; `wallets=18`; `ledger=0`; `positions=0`; `user_notifications=0`; `auth_attempts=0`.
- D1 Studio returned 19 application/migration table names. A read-only `sqlite_master` search returned zero table names matching Koin/coin/round/winrate/policy/reservation.
- All production SQL in this run was SELECT-only. Each query reported `rows_written=0`; schema inventory reported `changed_db=false`.
- D1 Time Travel bookmark endpoint returned a current bookmark. No restore was requested or executed.

## 5. Review and unresolved risks

- PR #51 still has unresolved review threads; exact-head independent security sign-off is not recorded.
- P1 atomic account+IP admission before PBKDF2 has source and regression coverage from the prior candidate; its review thread remains open pending exact-head re-review.
- The registration cross-IP lockout P2 is addressed in the new candidate code/tests; review thread remains open pending exact-head re-review.
- P2 remains open: the automatic 20-bit proof-of-work challenge is compute friction, not MFA, human verification, or proof of account-holder identity. No Turnstile, WebAuthn, TOTP or OTP factor is evidenced.
- Production Owner remains absent; Owner secret provisioning is not evidenced.
- Koin round/balance/ledger/Winrate schema and APIs remain absent from production main.

## 6. Gate 0 decision and change boundary

**Overall Gate 0: NO-GO.** Critical public visual provenance/comparison, all functional Member states, Koin APIs/schema/ledger/outcome, Market Reference acceptance, full Koin ownership isolation, independent security sign-off, production D1 restore and production traffic rollback remain incomplete or unverified.

Production impact during this run:

- Public pages: unchanged.
- Production auth source/pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged; SELECT-only.
- Balances, ledger, rounds, settlements, users and sessions: unchanged.
- Secrets: unchanged.

## 7. Next exact work

1. Verify exact-head CI #769 for `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676`; fix any regression and rerun.
2. Request independent security re-review on that exact head; keep the compute-only identity limitation explicit.
3. Continue Gate 0 restore/rollback and public-baseline evidence without production restore, traffic mutation or deployment.


### Run 165 follow-up — exact-head CI failure isolated and local-D1 regression corrected

- Exact-head Actions #769 / `49172215843` failed `npm test`: 332 passed, 1 failed, 0 skipped. `npm run check` passed.
- The only failure was the local-D1 integration test at `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs:555`. It still expected the previous shared email limiter (8 HTTP 409 + 1 HTTP 429), which the new source-IP-only registration policy intentionally removes. This was a stale acceptance assertion, not a production runtime failure.
- Corrected the local-D1 test on PR #51 in commit `fd2bc831540cd7c13d4316ce2a68c025b09511ff`: invalid requests against one unverified phone from eight distinct IPs do not create shared phone/email keys; legitimate signup succeeds; duplicate email requests from nine distinct IPs return 409 without cross-IP lockout; 24 duplicate requests from one IP still produce 8 admitted conflicts and 16 HTTP 429; a new IP is not blocked by another IP's registration budget.
- New exact-head Actions run #770 was created for `fd2bc831540cd7c13d4316ce2a68c025b09511ff` and was IN_PROGRESS at capture. No PASS claim is made.
- PR #51 remains OPEN/unmerged/undeployed. Production pages, auth, Worker, D1, sessions and secrets remain unchanged.


### Run 165 follow-up — exact-head CI PASS and fresh public captures

- PR #51 exact head `fd2bc831540cd7c13d4316ce2a68c025b09511ff`.
- GitHub Actions #770 / `49172469613`: SUCCESS. `npm run check` PASS; `npm test` 333/333 PASS, 0 failures, 0 skipped. Local-D1 integration is included in the suite and passed. Worker deployment job SKIPPED.
- Replied with exact-head evidence to the P1 atomic account/IP admission review and P2 unverified signup lockout review. Requested independent exact-head security re-review in PR comment `7681698408`. Those threads remain pending reviewer re-check; the compute-only challenge/identity-factor findings remain open.
- Fresh production public screenshots captured at 390×844 and 1440×1000 on Worker version `86341029-5724-49d2-8f1d-5a91d4e4109b`. Mobile SHA-256 `64deabbbce6a6b0d4deb308c46cb64d671a22b05cd31420760001670273b2cfb`; desktop SHA-256 `63d6f328a179f4488a3b1ce3930678b4048ab5d0b1976a440141d59b117bf144`. Base64 and metadata artifacts are stored under `docs/gate0/evidence/public/`; details appended to `PUBLIC_BASELINE.md`.
- Current exact-head candidate remains OPEN/unmerged/undeployed. No production auth/public source, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed.


### Run 165 follow-up — recovery rehearsal and wallet asset evidence

- PR #54 local D1 export/import: head `5dac3195da698dd02d563227856c48b5fd88007d`; Actions #744 / `49153823034` SUCCESS; `npm run check` PASS; `npm test` 285/285 PASS, 0 failed, 0 skipped; deploy skipped. Test explicitly asserts `--local` and rejects `--remote`, uses separate disposable local source/restore roots, synthetic-only rows, restores SQL, compares migration/trigger/wallet/ledger snapshots and verifies ledger immutability.
- PR #52 local v70 Worker rollback rehearsal: head `3977e4da9b74f7df130db63fcef82d0e39fea67b`; workflow run #6 / `49103700952` SUCCESS. Exact deployed v70 source `431a01a8738d7545fa4ba40d4486e43927562db0` rebuilt with local D1 migrations; health/config/public routes pass and legacy routes fail closed. Validation run #707 / `49103700947` passes 284/284; deploy skipped.
- Existing production D1 export was imported into isolated SQLite WASM: 19 tables, 22 migrations, 15 triggers, integrity_check=ok, 0 FK violations. D1-native import into a separate Cloudflare D1 and production Time Travel restore remain untested.
- Fresh production wallet asset grouping: BTC/ETH/HT/IDR/TEST/USDT each 3 rows; no KOIN wallet row; ledger=0; positions=0. Query rows_read=36, rows_written=0.
- Production Worker v71 remains at 100%; no production traffic rollback or deployment was executed.


### Run 165 follow-up — bootstrap-key pattern regression and CSPRNG provenance

- Re-examined the unresolved P2 review sample `00112233445566778899aabbccddeeff0112233445566778899aabbccddeeff0`. Current `isValidBootstrapKeyFormat` rejects it: 32 distinct byte pairs notwithstanding, adjacent delta `0x11` occurs 29 times and exceeds the existing maximum of 23. A local Node reproduction returned `accepted=false`.
- Added the exact reviewer sample to `tests/owner-bootstrap-runtime.test.mjs` so it must return `BOOTSTRAP_KEY_CONFIGURATION_INVALID` before attempt-budget consumption or Owner promotion (commit `7715e389cbb10effc752df8e337010fdf236954c`).
- Added source-contract coverage that `npm run owner:bootstrap-secret` invokes `scripts/generate-owner-bootstrap-secret.mjs` and that the generator uses `crypto.randomBytes(32)` rather than `Math.random` (commit `a230919267b74771cbb9d3022742733eb96b23be`).
- Clarified provisioning evidence: format heuristics cannot prove entropy; only CSPRNG generation plus secure Worker secret provisioning is acceptable. Production currently has no `BINER_BOOTSTRAP_KEY` binding, Owner=0 and owner_guard=0. No secret was created or changed. P2 remains open until authorized CSPRNG provisioning and independent security review.
- Exact-head PR #51 is now `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` was IN_PROGRESS at capture. No PASS claim.
- Evidence and docs updated on audit branch; production source/Worker/D1/pages/users/secrets unchanged.


### Run 165 follow-up — bootstrap-key regression exact-head PASS

- PR #51 head `0a2ae2a486b00d9e668b43028162801556ffbe66`.
- Exact-head Actions #773 / `49173455090`: SUCCESS; `npm run check` PASS; `npm test` 334/334 PASS, 0 failed, 0 skipped; deploy job SKIPPED.
- Added exact review-sample bootstrap key to runtime rejection coverage (commit `7715e389cbb10effc752df8e337010fdf236954c`). Current guard rejects it because the adjacent-byte delta `0x11` repeats 29 times and the maximum allowed count is 23. Local Node reproduction also returned `accepted=false`.
- Added source-contract coverage that the provisioning generator uses `crypto.randomBytes(32)` (commit `a230919267b74771cbb9d3022742733eb96b23be`); provisioning instructions clarified in PR commit `0a2ae2a486b00d9e668b43028162801556ffbe66`.
- Replied to the predictable-key P2 thread in comment `4906624066`; requested exact-head independent security review in comment `7681819256`.
- P2 remains open until a CSPRNG-generated secret is actually provisioned under change control and independently reviewed. Production `BINER_BOOTSTRAP_KEY` remains absent; Owner=0, owner_guard=0. The 20-bit proof remains compute friction, not identity proof.
- PR remains OPEN/unmerged/undeployed; production pages/auth, Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets unchanged.
