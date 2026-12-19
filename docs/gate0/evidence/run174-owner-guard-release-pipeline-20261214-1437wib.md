# Run 174 — Owner guard authorization and release-pipeline review

- Timestamp: 2026-12-14T14:37:14+07:00 (Asia/Jakarta).
- Authority: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; MANIFEST 64/64 file hashes PASS. README root, Master Plan, product decisions, revision notes, Admin Winrate specification and Gate 0 checklist reopened.
- Repository main: ee9762091a246d93b74f05bea7edd71e845ecb9d. Existing Gate 0 audit branch before this run: caf55f026fe44502ddf8449806d7cca0c69cca3b.
- Existing PR #51 head after this run: 26f7988d703a1c1d80f547a6013278b84db911d4; PR remains OPEN/unmerged.

## Owner authorization finding and fix

- Candidate source review found that the shared currentUser session query accepted any active users.role='owner' session without checking owner_guard. Owner API middleware then checked role only. A legacy or inconsistent Owner row with a valid old session but no matching singleton guard could therefore authenticate despite not owning owner_guard.
- Candidate fix commit 884457c599410e1a53b0c1647cf1970c71ca6ff5 adds an EXISTS predicate to currentUser: every Owner session must match owner_guard.singleton_id=1 and owner_guard.owner_user_id=u.id. Member/Admin session behavior is unchanged; same-Owner bootstrap recovery still works only when the guard matches.
- Regression test commit 553972c034808f49a34b9eabba4b294af17959d3 adds a synthetic role-matrix test for missing/mismatched guards. Local-D1 integration commit 26f7988d703a1c1d80f547a6013278b84db911d4 seeds a legacy Owner session without a guard and asserts Owner login and Owner API return 401.
- Exact-head GitHub Actions run 49236176130 (run 874): SUCCESS; npm run check PASS; npm test 339/339 PASS, 0 failures, 0 skipped; Worker deployment job SKIPPED. The earlier test-only run was cancelled when the source fix was pushed, so no separate pre-fix red CI log is claimed.
- Existing checks also confirm atomic dual-key rate admission before PBKDF2, the 24-request threshold boundary on local D1, one-time challenge replay rejection, same-Owner lost-cookie recovery, atomic bootstrap audit/session writes, paused recovery vs blocked first-time promotion, and Owner Google callback SameSite=Lax semantics.

## Residual Owner risks

- The browser-generated 20-bit proof-of-work challenge is compute friction, not an independent identity factor. Local phone/email registration does not verify ownership of those identifiers. No MFA/OTP/TOTP/WebAuthn/Turnstile identity challenge is evidenced.
- scripts/generate-owner-bootstrap-secret.mjs uses crypto.randomBytes(32) and emits 64 hex characters. This proves the supported generator, not the provenance of a production secret. Production has no BINER_BOOTSTRAP_KEY, OWNER_USERNAME or OWNER_PASSWORD binding; active Owner count is 0 and owner_guard row count is 0.
- Production owner_guard DDL is a singleton primary key with CHECK(singleton_id=1) and a foreign key to users. The live table has zero rows.

## Main CI deployment event and source identity

- Main commit ee9762091a246d93b74f05bea7edd71e845ecb9d adds only tests/d1-export-restore-local.integration.test.mjs. The current main blobs for src/index.js, src/ui.js, wrangler.jsonc and package.json are byte-identical to main commit 109877939349191b5951fd765bf57c581642762e.
- Main Actions run 49235536354 (run 871): validation PASS; npm run check PASS; npm test 285/285 PASS, 0 failures, 0 skipped. The new isolated local-D1 SQL export/import, schema/migration fingerprint and immutable-ledger-trigger test reports PASS.
- The existing main workflow nevertheless ran npm run deploy for this test-only commit. Cloudflare created Worker biner version 72 (46d4ffe7-72bf-4570-98b2-73ac940b06aa), deployment a9431602-5bd5-4ddf-bc73-463b76cf1be6, 100% traffic, at 2026-12-14T07:29:44Z. Version 72 script ETag fbf029a05c61b9df5c086966bf1bdd782562b54f542a403634eaced9eae56869 is identical to version 71; bindings and compatibility settings are unchanged. This was an automatic main-CI redeployment, not a PR #51 deployment or a code change in this run.
- .github/workflows/deploy.yml deploy-production condition runs on every main push or workflow_dispatch; there is no runtime-path filter. This caused an unnecessary production version upload for a test-only commit and is a release change-control risk.

## Live D1 read-only snapshot

- Worker DB binding -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; 22 applied migrations, latest 0022_dipay_qris_invoices.sql; 19 application tables plus internal _cf_KV.
- Active accounts: Owner 0, Admin 1, Member 3; sessions 3; owner_guard rows 0; auth_attempts rows 0; user_notifications rows 0.
- Legacy wallets: 18 rows, three each for BTC, ETH, HT, IDR, TEST and USDT. Every available/locked aggregate is zero. No KOIN wallet exists. Ledger rows 0; positions rows 0.
- All production D1 statements were SELECT-only. Query metadata reported rows_written=0 and changed_db=false. No DDL/DML/migration/provisioning/restore was run.

## Gate 0 decision

- Owner candidate authorization regression is fixed and exact-head CI passes, but the candidate remains unmerged and undeployed.
- Production Owner readiness remains NO-GO because the Owner/bootstrap bindings and singleton row are absent and secret provenance has not been established. Identity-factor risk remains open.
- Gate 0 remains NO-GO. Public historical approval/same-viewport reference and quantitative visual diff remain unresolved; Koin schema/API/ledger/round/outcome implementation and A/B isolation are absent; native D1 restore and production traffic rollback have not been run.
- Production impact: an automatic Worker version 72 deployment occurred from main CI, but the deployed script ETag and bindings are identical to version 71. No production D1, users, sessions, secrets, balances, ledger, rounds, settlements or public/auth source changed.

## Next exact task

- G0-RELEASE-WORKFLOW-PATH-GATE-175: harden the existing deployment workflow so test/docs-only main pushes cannot upload a production Worker version; validate the workflow on a non-main branch and ensure the deployment job remains skipped.