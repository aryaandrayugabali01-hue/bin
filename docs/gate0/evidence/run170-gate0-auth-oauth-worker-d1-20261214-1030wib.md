# Run 170 — Gate 0 auth regression, deployment provenance, and D1 refresh

**Captured:** 2026-12-14T10:30:12+07:00 (Asia/Jakarta)  
**Mode:** production inspection read-only; candidate auth correction on the existing non-production PR branch; audit-branch documentation only.

## Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `unzip -t`: PASS.
- Manifest: revision 7, date 2026-12-11, expected 64 payload files; byte length and SHA-256 verified 64/64, zero mismatch.
- Root README, Master Plan, Product Decisions, Revision Notes, and Admin Winrate specification reopened. README remains the highest authority.

## Production identity and exact Worker source provenance

- Repository: `aryaandrayugabali01-hue/bin`; production branch `main`.
- Production main commit: `109877939349191b5951fd765bf57c581642762e`.
- Domain: `https://biner.my.id`.
- Worker: `biner`; active version number 71, ID `86341029-5724-49d2-8f1d-5a91d4e4109b`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; traffic 100%.
- GitHub Actions run [49041397913](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49041397913) is a successful `push` run whose `head_sha` is exactly the production main commit above.
- Successful production deployment job ID: `150848513439`. Its decoded log checks out the exact SHA `109877939349191b5951fd765bf57c581642762e`, runs `npm run deploy`, and prints `Current Version ID: 86341029-5724-49d2-8f1d-5a91d4e4109b`. Cloudflare deployment history independently reports that same version at 100%.
- This directly maps active Worker v71 to the main commit. The Worker version metadata itself still has no embedded Git SHA/build annotation; the GitHub deployment log is the provenance evidence.

## Production D1 read-only snapshot

- Binding: `DB` → `biner-db`.
- Database UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare database metadata: production, 19 tables including internal `_cf_KV`, file size 319488 bytes.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- Aggregate roles: Admin=1 ACTIVE, Member=3 ACTIVE; Owner=0.
- `owner_guard` rows=0; legacy wallet rows=18; legacy ledger rows=0.
- No table-name match for Koin/coin/round/winrate/policy/reservation.
- Current D1 Time Travel bookmark GET succeeded: `00000306-00000000-00005141-a9fe71e2f9138be30b6813bbc412bb7b`. No restore was invoked.
- D1 Studio statements were SELECT-only. Every statement returned `rowsWritten=0`; `changed_db=false`.

## PR #51 exact-head auth correction

- Independent Codex inline review comment [4907746554](https://github.com/aryaandrayugabali01-hue/bin/pull/51#discussion_r4907746554) found that guarded Google Owner login still redirected to `/` and issued the Member cookie `biner_session`, despite the UI boot flow at `/owner` requiring `biner_owner_session`.
- Fixed on the existing non-production PR #51 branch `fix/gate0-owner-bootstrap-main-20261213-current`.
- Source commit: `47b0999c5f3b1f6fd70b8e15b3f3b4b3fe6adbdc`.
- Test commit / current PR head: `77106a6523c78baaa9a8c035dab0d1dcfad42026`.
- Owner Google callback now issues `biner_owner_session`, `SameSite=Strict`, four-hour expiry, and redirects to `/owner`. Member Google callback remains at `/` with `biner_session` and `SameSite=Lax`.
- Runtime regressions assert the Owner route, cookie namespace, SameSite, expiry, and unchanged Member route. The static source-contract assertion is updated.
- Exact-head Actions run [49206046214](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49206046214) completed SUCCESS: `npm run check` PASS; `npm test` 337/337 PASS, 0 failures; Worker deployment job SKIPPED.
- Exact-head security re-review requested in PR comment [7686672799](https://github.com/aryaandrayugabali01-hue/bin/pull/51#issuecomment-7686672799). Review outcome pending.

## Remaining critical blockers

- Production Owner=0 and `owner_guard=0`; Worker has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding. Only secret names were inspected; values were not read.
- The automatic 20-bit proof-of-work challenge is compute friction, not MFA, human verification, or account-holder identity proof. This residual P2 remains open.
- CSPRNG generator source is tested in the candidate, but production secret provisioning provenance is absent.
- Production D1-native restore and production traffic rollback remain NOT RUN. The existing PR #54 local synthetic D1 export/import and PR #52 local Worker v70 rollback rehearsals are separate QA evidence, not production restore/traffic drills.
- Koin schema/API/ledger/round/policy/outcome remain absent in production. Exact searches for the Worker host, `biner.my.id/api`, and `https://biner.my.id` across both connected GitHub accounts returned no code matches. Worker v71 exposes no service/queue binding. External HTTP consumers outside those connected repositories remain BELUM DIKETAHUI.

## Change boundary

- PR #51 candidate source/tests changed only on its non-production branch.
- Audit branch receives documentation/evidence only.
- Production public/auth pages, Worker version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, and secrets: unchanged.
- No production deployment, migration, provisioning, D1 restore, or traffic rollback.
- Overall Gate 0 decision: **NO-GO**.


## Run 170 CI and review closeout — 2026-12-14T10:35+07:00

- Exact-head PR #51 Actions run #49206046214 completed successfully. Validation job #151374636594 passed `npm run check` and `npm test`: 337 tests, 337 pass, 0 fail. The production Worker deployment job was SKIPPED.
- Replied to inline review finding #4907746554 in PR #51 comment #4908048158 with the source/test commit and exact CI result.
- Exact-head independent security re-review remains pending; latest formal Codex review receipt still targets the prior head 0518571. Request #7686672799 targets 77106a6523c78baaa9a8c035dab0d1dcfad42026.
- PR #51 remains OPEN, not merged; production main and Worker v71 remain unchanged.

---

## Run 170 follow-up — OAuth cross-site callback cookie semantics (2026-12-14T10:39+07:00)

- A second standards check found that `SameSite=Strict` cookies are withheld on top-level navigations initiated from a cross-site document context. Google OAuth returns through such a cross-site top-level callback; Strict could prevent the newly set Owner cookie from accompanying the immediate redirect to `/owner`.
- Updated PR #51 candidate again: Owner Google OAuth callback keeps the distinct `biner_owner_session`, four-hour lifetime, and `/owner` destination, but uses `SameSite=Lax` for this OAuth callback. The dedicated Owner password login retains its existing Strict cookie. Member OAuth remains Lax.
- Source commit: `a18e96c5d1acf4ac1b90bf739744c47d4fd2b89b`; test commit/current PR head: `5d8ad594784f83d519fa2f7a308cbe7160079c19`.
- Runtime/source-contract assertion now requires Lax for the Owner OAuth callback. Prior head `77106a6523c78baaa9a8c035dab0d1dcfad42026` passed 337/337; the new head's Actions run #49206670867 was IN_PROGRESS at capture, so its result is pending.
- New exact-head security re-review request: PR comment `7686747148`. Replies posted to the two earlier Owner OAuth inline findings: `4908048158` and `4908054944`; follow-up cookie-semantics reply: `4908058389`.
- Standards references: MDN Set-Cookie SameSite guidance and RFC 6265bis §5.6.7.1 (Strict/Lax enforcement). This is a candidate-only auth correction; no production code or cookie changed.
- Residual identity-factor, CSPRNG provisioning, Owner secret, and production Owner readiness blockers remain open. Gate 0 remains NO-GO.

---

## Run 170 follow-up — D1 Time Travel restore contract (2026-12-14T10:42+07:00)

- Cloudflare confirms this D1 database reports `version=production`, which supports Time Travel.
- Current bookmark GET succeeded. A historical bookmark GET at `2026-12-08T16:45:00Z` also succeeded and returned a valid bookmark.
- Official Cloudflare D1 Time Travel documentation (last updated 2026-12-08) states Time Travel is always enabled; retention is 7 days on Workers Free or 30 days on Workers Paid. Account plan/retention tier is **BELUM DIKETAHUI**.
- Restore is a destructive in-place overwrite of the existing D1 database, cancels in-flight queries/transactions, and returns the pre-restore bookmark so the operation can be undone. Cloudflare does not yet support cloning/forking a production D1 database through Time Travel.
- A pre-creation timestamp request returned Cloudflare HTTP 500; it is not interpreted as proof of missing history. No restore endpoint was called.
- Because the only existing D1 is production and the restore operation is destructive, native restore rehearsal remains NOT RUN. PR #54 synthetic local SQLite export/import is not equivalent to a native D1 restore.
- References: Cloudflare [Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/), [restore API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/).
- No D1 data/schema, production Worker, user, balance, ledger, round, or settlement changed.


## Run 170 final exact-head CI result — 2026-12-14T10:44+07:00

- Latest PR #51 head `5d8ad594784f83d519fa2f7a308cbe7160079c19`; Actions run #49206670867 SUCCESS.
- Validation job #151376544253: `npm run check` PASS; `npm test` 337/337 PASS; 0 failed. Deployment job #151377229359 SKIPPED.
- The latest run validates the OAuth Owner callback's `SameSite=Lax` cookie change. Exact-head security re-review #7686747148 remains pending; no security sign-off or production readiness claim.
- PR #51 remains open/unmerged. No production change.

---

## Run 170 final integrity verification — 2026-12-14T10:45+07:00

- Audit branch HEAD: `c60f9eb117034d3ba2220bc5e99e6715105668a8`.
- Compare against production main `109877939349191b5951fd765bf57c581642762e`: 1,758 ahead / 13 behind, 229 changed paths, all under `docs/gate0/**`, zero non-Gate-0 paths.
- PR #51 remains open/unmerged at `5d8ad594784f83d519fa2f7a308cbe7160079c19`; Actions #49206670867 SUCCESS 337/337; deploy job SKIPPED.
- Exact-head Codex security review remains pending; latest receipt targets the earlier 0518571 head.
- Cloudflare current deployment GET still reports Worker v71 at 100%; no production deployment or traffic change.
