# Run 196 — Owner bootstrap candidate comparison and UI readiness

- Observation timestamp: 2026-12-15T06:34:52+07:00 (Asia/Jakarta); Cloudflare API snapshot: 2026-12-14T23:34:52.090Z.
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package manifest: revision 7, date 2026-12-11; all 64 listed files matched byte length and SHA-256; archive integrity passed.
- Current production main: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Audit branch before this report: `aa6073ffe704cdd4dce15ee62bd3c4cb30512eff`.
- Production Worker: `biner`, version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment ID `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic.
- Production D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Candidate comparison

| Candidate | Verified source state | Result |
|---|---|---|
| Minimal audit-branch candidate | `src/index.js` blob `35af4f261ea46f25428cc72537422e946a025c5f`; `currentUser()` checks `owner_guard`; route selector routes first-time bootstrap through Member cookie | **Not mergeable**: bootstrap handler remains non-atomic, does not issue an Owner session or revoke the Member session, and does not reject an existing unguarded Owner row before claiming the singleton. Audit failure can leave partial promotion; successful promotion can leave the user without the Owner cookie. |
| PR #62 broad candidate | Exact PR head verified through `refs/pull/62/head`: `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`; 33 commits ahead / 0 behind current main; 4 net changed files | **Preferred code candidate for further review**, not approved for merge/deploy. It adds Owner guard enforcement, singleton adoption/creation, cookie selection, atomic D1 batch for guard/promotion/session/audit/member-session revocation, dual-key rate limiting, bootstrap-key format validation and origin checks. |

## Exact-head CI evidence

- GitHub Actions run #1086 / `49391033123`: completed SUCCESS.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: 319/319 PASS; 0 failures; 0 skipped.
- Wrangler integration subtest #133, “Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics”: PASS (about 22.9 seconds).
- Test applies all 22 migrations to an isolated local D1 store, starts `wrangler dev --local`, injects audit failure to verify batch rollback, tests first-time bootstrap, Owner-session rotation, second-Member rejection, cross-origin and same-site sibling-origin mutation rejection, A/B ownership and rogue Owner rejection.
- Production Worker deployment job: SKIPPED; workflow log says `Production runtime changes: false`.
- This is GitHub Actions evidence of Wrangler local D1 execution, not a manual run in this ChatGPT runtime and not a production test.

## Independent review

- PR #62 remains draft/open/unmerged.
- Review submissions: 0.
- No `CODEOWNERS` file found at repository root, `.github/CODEOWNERS`, or `docs/CODEOWNERS`.
- This run performed a source-level security review; it is **not** an independent reviewer approval. Independent review remains outstanding.

## Critical UI and production configuration gap

- Candidate `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`: occurrences of `/api/owner/bootstrap` = 0; `bootstrapKey` = 0; `/api/owner/login` = 2; `/api/auth/login` = 1.
- The Owner control form submits to `/api/owner/login`; it does not expose the bootstrap/recovery API or collect the bootstrap key.
- Production Worker secret binding names currently present: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. The Owner login UI therefore has no configured Owner credential pair, while the API bootstrap path has no configured bootstrap key. The candidate's API-only Wrangler test does not prove a usable production Owner setup through the current UI.
- This is a release/configuration and auth-client integration blocker. No auth/public UI change was made during Gate 0.

## Fresh production D1 SELECT-only snapshot

| Query | Result |
|---|---:|
| Active Admin | 1 |
| Active Member | 3 |
| Owner | 0 |
| Sessions | 3 |
| `owner_guard` | 0 |
| Wallet rows (legacy) | 18 |
| Ledger | 0 |
| Positions | 0 |
| User notifications | 0 |
| Idempotency requests | 0 |
| Audit logs | 10 |
| Applied migrations | 22 |

SQL was SELECT-only: `rows_written=0`, `changed_db=false`.

## Decision

**Gate 0 remains NO-GO.** The broad candidate is technically stronger and passes the exact-head local Wrangler D1 integration test, but it has no independent review, the current Owner UI does not call bootstrap/recovery, and required production Owner secret bindings are absent. Do not merge, deploy, provision an Owner, or write production D1 as part of this run.

## Next task

`G0-R197-OWNER-CONTROL-LOGIN-LOCAL-D1`: on the existing candidate branch, verify the Owner control-login path with synthetic local-only `OWNER_USERNAME`/`OWNER_PASSWORD`, including first Owner creation, adoption of one legacy Owner, rejection of multiple/inactive Owners, guard/session issuance, and account isolation. Record whether the current UI can reach the configured control-login flow. Keep all secrets synthetic and local; no production secret writes.


### Run 196 addendum — Owner control-login local D1 regression added

- Added test-only coverage to PR #62 candidate file `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` in commit `1efac9a04864e744c732de7e00a78c0b762bcbc1`.
- New Wrangler local D1 test uses synthetic `OWNER_USERNAME`/`OWNER_PASSWORD` in a temporary `.dev.vars` file and covers: first Owner creation, adoption of one active legacy Owner, rejection of multiple Owner rows, rejection of an inactive Owner, guard-bound Owner session issuance and Owner-only route access.
- Every migration command explicitly uses `--local`; the test creates and deletes an isolated temporary D1 store. No production secrets or production data are used.
- GitHub Actions #1108 / `49421108264` was created for exact candidate head `1efac9a04864e744c732de7e00a78c0b762bcbc1` and is **PENDING** at this observation. No pass is claimed yet.
- The Owner login UI path is `POST /api/owner/login`; the new test exercises that same server contract with local synthetic credentials. The UI still does not call the bootstrap-key API, which remains an API-only fallback.
- No runtime source, UI/auth page, public page, production Worker, D1, balances, ledger, rounds, settlements, users or secrets were changed. PR #62 remains draft/unmerged and independent review remains outstanding.
- Next exact task: `G0-R197-VERIFY-CI-1108-OWNER-CONTROL-LOGIN`; after CI, record the result and continue independent review/production secret readiness evidence.


### Run 196 addendum — D1 backup and restore capability evidence

- Cloudflare D1 metadata GET: `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 tables, 319,488-byte database file, region APAC, read replication disabled.
- Read-only Time Travel bookmark GET succeeded at 2026-12-15T06:37:48+07:00; current bookmark `0000035a-00000000-00005141-19ecfa414351acb84b2991d15d1ac62c`. Cloudflare exposes the Time Travel restore endpoint, but **no production restore was executed**.
- Exact candidate Actions #1086 local D1 test #60, “D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers”, PASS (21.9 seconds). This verifies a local export/restore round trip, not production restore.
- Backup/restore capability is therefore **PARTIAL/PASS for local mechanism**; production restore drill remains intentionally unexecuted and must use an isolated QA target.
- D1 counts remain SELECT-only: `rows_written=0`, `changed_db=false`.
