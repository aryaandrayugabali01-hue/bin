# Run 175 — Owner bootstrap security and release-path verification

**Timestamp:** 2026-12-14T14:56:54.100+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package checks:** `unzip -t` PASS; MANIFEST 64/64 payload files match declared byte lengths and SHA-256.

## 1. Repository and production identity

- Repository `aryaandrayugabali01-hue/bin`.
- Main current full SHA: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Audit branch `audit/gate0-v11`, pre-run full SHA: `f27b0e18dd076d7961c7f6c891dc0b31b33b41e4`.
- Production Worker `biner`, domain `https://biner.my.id`.
- Active Worker version 74: `f6cf84d8-7be2-415f-8a84-3b16fd232206`; deployment `de6a0a11-a099-4822-ad9d-3cd319a75841`; traffic 100%.
- Version 74 deployment job #877 checked out main commit `4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f` and logged the same Worker Version ID. The version metadata itself only reports source `wrangler`.
- Worker binding `DB` points to existing D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only Worker settings expose secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Missing: `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD`. No secret values were read.

## 2. Production D1 — read-only

- Catalog: 19 tables including `d1_migrations`; 18 application tables.
- Latest applied migration: `0022_dipay_qris_invoices.sql`; preceding entries are 0021 and 0020.
- Aggregate counts: active Owner rows 0; `owner_guard` rows 0; `auth_attempts` rows 0; sessions 3.
- `owner_guard` definition uses `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)` and `owner_user_id` FK to `users(id)`.
- All D1 calls in this run were single-statement SELECTs. `rows_written=0`; `changed_db=false`.

## 3. PR #51 — exact-head Owner bootstrap review

- PR #51 remains OPEN and unmerged. Current candidate branch: `fix/gate0-owner-bootstrap-main-20261213-current`.
- Exact head: `26f7988d703a1c1d80f547a6013278b84db911d4`.
- Exact-head Actions run #874 / `49236176130`: SUCCESS. `npm run check` PASS; `npm test` 339/339 PASS, 0 failures, 0 skipped; production deployment job SKIPPED.
- Source reviewed: `src/index.js` shared `currentUser` owner_guard predicate (line 83); Owner bootstrap routing/session selection (lines 833–835); bootstrap handler and singleton promotion/recovery (around lines 890–970); dual IP/account admission and one-time challenge (lines 512–635); Google Owner callback routing/cookie; `src/ui.js` browser challenge solver (lines 3372–3373).
- Runtime test evidence: role matrix rejects missing/mismatched Owner guard (test 59); guarded Owner Google re-entry (77–78); isolated local-D1 bootstrap recovery and dedicated Owner creation (120–121); bootstrap atomic-batch rollback (133); concurrent bootstrap admission (131); concurrent Owner login limiting (145).
- Targeted source review found no additional P1/P2 code finding in those paths beyond the already documented residuals. This is not an independent security sign-off.
- Independent exact-head review was requested in PR comment #7691595181. Response remains pending at capture.
- Residual risks remain: browser-computed 20-bit proof-of-work is compute friction, not an independent identity factor; local phone/email registration identifiers are not verified; no MFA/OTP/Turnstile path is evidenced; generator source uses `crypto.randomBytes(32)`, but production CSPRNG secret provenance is absent because the bootstrap key binding is not configured.
- Production Owner readiness remains NO-GO: no Owner account, no owner_guard row, and no Owner/bootstrap secret bindings.

## 4. Release path — PR #59 merged

- PR #59 is MERGED; merge commit/current main SHA: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- `.github/workflows/deploy.yml` now classifies changed paths. Tests/docs/Markdown/`.github`-only pushes do not deploy; runtime/config/migration and unknown non-document paths fail closed to deployment; `workflow_dispatch` on main remains an explicit manual release path.
- Main Actions run #886 / `49238363888`: SUCCESS; classifier output `runtime_changed=false`; `npm run check` PASS; `npm test` 292/292 PASS, 0 failures, 0 skipped; production Worker deploy job SKIPPED.
- This closes the prior automatic deployment caused by tests/docs/workflow-only pushes. It does not authorize manual production dispatch during Gate 0.
- Main branch protection is currently disabled and required status checks are off. Record as a release-governance risk; the path gate is workflow-level.
- The production D1 restore workflow is manual-only and uses a separate backup credential. No native D1 restore was dispatched. Local isolated D1 export/import remains verified; native D1 restore and production traffic rollback remain NOT RUN.

## 5. Decision and change boundary

- Owner candidate authorization: PASS on unmerged candidate only; production Owner readiness: NO-GO.
- Test/docs-only production deployment guard: PASS on main.
- Gate 0 overall: **NO-GO**. Critical Koin schema/API/ledger/outcome, account isolation, identity assurance, production Owner provisioning, historical approved public visual provenance, native D1 restore and production rollback remain incomplete or unverified.
- No public/auth source, main runtime source, production Worker, D1 data/schema, balances, ledger, rounds, settlements, users, sessions or secrets were changed in this run. Only a PR review request and audit-branch documentation were added.
- Next task: `G0-EXTERNAL-API-CONSUMER-INVENTORY-176`; keep `G0-OWNER-BOOTSTRAP-SECURITY-REVIEW-174` open until exact-head independent review returns.


## 6. Run 175 continuation — inbound API consumer recheck (2026-12-14T15:01:57.744+07:00)

- Current main source hashes: `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` `bd414ee9187e4690a13b92da92634bc5d75a82a8`; `wrangler.jsonc` `e413ba3f6f7005e860617ee98336f97a177cdfd5`.
- First-party UI API helper is same-origin relative fetch with credentials included. Worker domain inventory shows only `biner.my.id`; six zone-route inventories show zero routes mapped to `biner`; no service/queue binding; `workers_dev:true` remains enabled.
- 24h telemetry filtered to script `biner`: 1,178 fetch events on `biner.my.id`; 97 API host-aggregated events on the same host; no workers.dev/alternate host observed. Referer values are same-origin; no Origin values returned. The path aggregation totals 88 versus host aggregate 97, so nine events remain unclassified by the path grouping.
- No external HTTP/server-to-server consumer is verified. Clients without Referer/Origin, inactive clients, and traffic outside retention remain **BELUM DIKETAHUI**. Account-wide unfiltered values were excluded from host attribution.
- No raw IP, cookie, user-agent or personal-record values were queried or emitted. Queries were dry/read-only.
