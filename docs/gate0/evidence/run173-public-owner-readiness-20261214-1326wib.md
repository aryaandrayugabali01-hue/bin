# Run 173 — Public approval provenance and Owner readiness revalidation

- Timestamp: 2026-12-14T13:26:46.050+07:00 (Asia/Jakarta).
- Task IDs: `G0-PUBLIC-BASELINE-PROVENANCE-173`, `G0-PUBLIC-SOURCE-FREEZE-173`, `G0-OWNER-BOOTSTRAP-READINESS-173`.
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification: `unzip -t` PASS; manifest 64/64 files and SHA-256 checks PASS; root README (all 548 lines), Master Plan, Product Decisions, Revision Notes, Admin Winrate Specification and public-baseline template reopened.
- Repository: `aryaandrayugabali01-hue/bin`; production main `109877939349191b5951fd765bf57c581642762e`; audit branch parent `77eb282e87d7e0601ebe75aefc84ddbba8d8dfca`.
- Worker: `biner`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100%; domain `biner.my.id`. Cloudflare architecture read at 2026-12-14T06:26:46.050Z.
- D1: binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 1. Public approval and freeze provenance

### Conversation record

- A retrieved prior conversation record at 2026-12-09T09:25:08Z contains the user's constraint to preserve existing public pages/configuration and avoid unnecessary changes. The current execution instruction again explicitly freezes already-approved public pages.
- The exact historical approval message, its timestamp, and the approved production commit are **BELUM DIKETAHUI** from the retrieved record. This confirms the preservation constraint, not a specific immutable screenshot or approval hash.

### Repository and Library search

- GitHub PR #31 remains OPEN/unmerged. Its only review is a bot `COMMENTED` receipt; it is not an `APPROVED` review and has unresolved automated findings.
- GitHub PR #52 remains OPEN/unmerged. Its two reviews are bot `COMMENTED` receipts; comments are review requests/automated receipts, not owner approval. Its archived 320×693 SVG is a later audit capture, not a verified approved historical reference.
- The earlier 390×844 pre-v65 JPEG candidate in the audit evidence was already classified as non-approved: capture timestamp/DPR/device metadata are incomplete and no approval artifact is attached.
- Library search for a BINER production landing screenshot found no production capture. It surfaced a NexusTrade landing design mockup, which is a design reference, not a production screenshot and is not used as the pixel baseline.

### Source freeze revalidation

- `src/public-shell.js` latest source commit: `ce53fd337484211b758b06add94097d6bb07eefd`, 2026-12-09T11:01:13Z.
- `src/legal-pages.js` latest source commit: `e8527280db5b8949a972068f1b217177df28776e`, 2026-12-09T18:08:19Z.
- Both source-file changes predate the 2026-12-10 public-page freeze.
- PR #49 merged as main commit `109877939349191b5951fd765bf57c581642762e` on 2026-12-12. It changed `src/mou-template.js`, `src/ui.js`, and regression tests; it did not change `src/public-shell.js`, `src/legal-pages.js`, or `src/index.js`.
- The `src/ui.js` diff removes retired MOU and finance polling handlers. The unauthenticated render branch that calls `publicLandingView()` and `authView()` is unchanged in that diff. The shared file was touched, but no public/auth render change was found in the patch.
- No public/auth source change, Worker deployment, or D1 write occurred in this run.

## 2. Current public baseline evidence

Run 168 remains the current active-v71 screenshot and route evidence:

| Route | HTTP | Viewport | Screenshot SHA-256 |
|---|---:|---:|---|
| `/` | 200 | 390×844 | `d0d2d82a863603e7b1a461244c43ccaf55168ee1ab594cbef36a46f393de1b0d` |
| `/` | 200 | 1440×1000 | `ba6556ad51a51773b53a1874266d635d2b2e3c7385c0485a8b88d71a9e2b3961` |
| `/terms-of-service` | 200 | 390×844 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` |
| `/privacy-policy` | 200 | 390×844 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` |
| `/?auth=register` | 200 | 390×844 | `d44eb1b8b374188a2e298453b9e651b8d320c3e9407943a1bcf4888344babc34` |
| `/admin/login` | 200 | 390×844 | `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735` |
| `/owner/login` | 200 | 390×844 | `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d` |

- Seven navigations returned HTTP 200 and zero page errors. Run 165's broader 38-route sweep recorded 37 HTTP 200 and one expected retired-MOU 410; 22 static assets returned 200.
- Browser Rendering executable was reported as Chrome/159.0.8154.59; screenshot sessions overrode the page User-Agent to Chrome/152.0.7977.64; DPR 1; JPEG quality 60. Mobile and desktop viewports are recorded above.
- No numeric pixel diff/SSIM is claimed. The historical candidate lacks verified approval and identical capture metadata; the 320×693 PR #52 capture is not a same-viewport reference. The prescribed comparison remains same route, browser build, viewport and DPR, with documented dynamic-region masks.

**Public baseline decision: PARTIAL.** Approval/freeze scope is established from the conversation record and current screenshots are hashed, but an approved historical production screenshot/commit and quantitative same-viewport comparison remain BELUM DIKETAHUI.

## 3. Owner bootstrap and production readiness

### Current production source

- Main `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- The active main `POST /api/owner/bootstrap` handler is at lines 633–645. It requires `env.BINER_BOOTSTRAP_KEY`, compares the submitted value, inserts `owner_guard`, then updates the user role and appends audit separately. The endpoint exists in source but the required production binding is absent.
- The production main handler does not contain the same-owner lost-cookie recovery path now present in PR #51's candidate.

### Current Cloudflare configuration — names only

Read-only GET of Worker secrets and settings returned:

- Secret names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Non-secret `vars`: none.
- Resource binding: `DB` only, plus the four listed secret bindings.
- Missing from production: `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD`.
- No secret values were read or printed.

### Current production D1 — SELECT only

- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- Active Owner: 0; `owner_guard` rows: 0; active Admin: 1; active Members: 3.
- Legacy wallets: 18 rows; available and locked aggregates are both 0; legacy ledger rows: 0; positions: 0; system pause: 0.
- D1 metadata: `rows_written=0`, `changed_db=false`. No DDL/DML was executed.

### Existing Owner fix candidate

- PR #51 is OPEN/unmerged at exact head `5d8ad594784f83d519fa2f7a308cbe7160079c19`.
- The candidate adds same-owner lost-cookie recovery, atomic D1 session/audit batches, constant-time bootstrap-key comparison, and IP/user-scoped bootstrap throttling. The provisioning document specifies a 32-byte CSPRNG-generated key via `crypto.randomBytes(32)`; the generator has not been run and no production secret has been set.
- Exact-head Actions run #49206670867 completed SUCCESS: `npm run check` PASS; `npm test` 337/337 PASS; Worker deployment job SKIPPED.
- A general automated review receipt on the exact head says no major issues, but it is a `COMMENTED` receipt, not a formal `APPROVED` review or explicit security sign-off. The explicit security re-review request on the exact head remains pending.
- Candidate code, test and provisioning docs remain on the existing PR branch. No code was merged and no production resource was changed.

**Owner readiness decision: NO-GO.** Production cannot initialize or recover the Owner session until the missing binding and candidate/security/release requirements are resolved. No Owner provisioning or secret write is permitted during Gate 0.

## 4. Change boundary and next task

- Changed in this run: audit documentation only on `audit/gate0-v11`.
- Not changed: public/auth pages, main source, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets, or deployment.
- All production D1 statements were SELECT-only; `rows_written=0`; `changed_db=false`.
- Gate 0 remains **NO-GO**.
- Next exact task: `G0-OWNER-BOOTSTRAP-SECURITY-REVIEW-174` — review exact PR #51 head `5d8ad594784f83d519fa2f7a308cbe7160079c19` against bootstrap authorization, singleton guard atomicity, lost-cookie recovery, dual-dimension rate limiting, pause gates, OAuth cookie scope, identity-factor residual risk, and CSPRNG secret provenance. Keep production provisioning/deployment out of Gate 0.


### Run 173 evidence correction — approval timestamp not established

- The first Run 173 draft overstated the historical approval provenance by assigning a 2026-11-19 acceptance and a 2026-12-10 freeze timestamp. The retrieved prior-conversation evidence does not establish those exact approval events/timestamps; those claims are retracted.
- The verified prior user constraint is dated 2026-12-09T09:25:08Z and says to preserve existing public pages/configuration and avoid unnecessary changes. The current execution instruction independently reiterates the public-page freeze.
- Exact historical approval message/time, approved production commit and approved production screenshot remain **BELUM DIKETAHUI**. Public baseline stays PARTIAL; Gate 0 stays NO-GO.


## Run 173 — main release CI and active Worker identity cross-check (2026-12-14T13:26:46+07:00)

- Production main commit: `109877939349191b5951fd765bf57c581642762e` (PR #49).
- GitHub Actions run #49041397913 completed SUCCESS. Validation job #150848419994 completed 2026-12-12T23:40:24Z; source packaging, dependency installation, and source/regression validation steps passed.
- Existing Worker deployment job #150848513439 completed SUCCESS at 2026-12-12T23:40:44Z. The job targeted the existing Worker `biner`; Cloudflare currently reports deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic. The active version creation timestamp (23:40:41.144Z) aligns with the deployment job; no new deployment occurred in Run 173.
- Current PR #51 Owner candidate head `5d8ad594784f83d519fa2f7a308cbe7160079c19`: Actions #49206670867 SUCCESS; validation passed with 337/337 tests; deployment job SKIPPED. The candidate remains open/unmerged and explicit security review is pending.
- Run 173 audit commits are documentation-only. The final evidence correction commit `85360bf3889e6edc0750e3bbc7621ca530ca727d` changes only the Run 173 evidence markdown; prior Run 173 audit commits changed only `docs/gate0/*`. Patch inspection found zero added trailing-whitespace lines. No code test was run on the docs-only audit commit.
- Production deployment, Worker, D1, public/auth pages, users, sessions, secrets, balances, ledger, rounds and settlements were not changed in Run 173.
