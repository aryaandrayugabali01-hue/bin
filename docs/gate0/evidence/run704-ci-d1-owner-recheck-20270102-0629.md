# G0-R704 — CI, D1, Worker and Owner recheck

**Timestamp:** 2027-01-02T06:29:29+07:00 (Asia/Jakarta)  
**Mode:** production read-only; GitHub QA branch only.  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** `unzip -t` PASS; 64/64 embedded manifest entries verified in the prior run and package re-opened in this run. The authoritative README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` inside the ZIP. The README, Master Plan, Gate 0 checklist and PUBLIC_BASELINE template were re-read. Direct BOS 19-Dec amendments remain controlling for the amended scopes.

## 1. Source and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch before this update: `audit/gate0-v11` at `e9ab716104cdd0ebbec9705c8d17b7a0adcec0a6`.
- PR #176: OPEN / DRAFT / UNMERGED; base `main`; current head after QA-only repair commits: `f8453f9609c26c53ebeb88bc1a985a58e6c6492d`.
- Production Worker: `biner`, version **v95**, 100% traffic; version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`; deployment timestamp `2027-01-01T17:42:34.072586Z` (2027-01-02 00:42:34 WIB).
- Active Worker source annotation: `f7d53334da560831c409a8425130416a13dce748`. This is five commits behind PR #176's pre-repair head `0684f485e15d5a06905cedfd3873bc815e9b8f1b`; the later PR head is not deployed.
- Worker settings binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap binding names are absent. No secret values were read.

## 2. Production D1 read-only evidence

- D1: `biner-db`; binding `DB`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Tables: 24; triggers: 34.
- Latest applied migration: 0028, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Aggregate users: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No Owner row was found; `owner_guard`=0.
- Rows: `koin_accounts`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0.
- `admin_user_assignments` and `koin_topup_orders` tables are absent.
- Live stake trigger permits 100.00–100,000.00 Koin (`stake_cents < 10000 OR > 10000000)); required maximum is 50,000.00.
- Live `koin_rounds` symbol CHECK still lists six legacy `*.vxc` symbols. Its distribution CHECK still allows `BATCH_QUOTA`; `koin_policy_versions` also allows `BATCH_QUOTA`. `koin_policy_batches` has only a `BEFORE DELETE` guard; no INSERT/UPDATE retirement guard was found.
- All SQL was SELECT-only. `rows_written=0`; `changed_db=false`. No DDL, DML, migration, provisioning or settlement was run.

## 3. CI failure root cause and QA-only repair

Pre-repair exact-head results:
- PR #176 Biner CI run `53204422941`: 599 passed / 5 failed / 1 skipped; deploy job SKIPPED.
- PR #176 UI Boot/Mobile QA run `53204422834`: 598 passed / 6 failed / 1 skipped; Chromium steps did not complete.

Inspected failure causes:
1. Boot helper test expected `,$=(s,r=document)`; source correctly declares `$$=(s,r=document)` for `querySelectorAll`.
2. `src/ui.js` contained one empty reduced-motion media wrapper; it was removed as a no-op CSS cleanup.
3. Public/auth fingerprint test hashed a broad source slice containing the unrelated `assetPrice` helper. The separate fingerprints for `isPublicLandingRoute`, `publicLandingView` and `authView` match their intended values; the broad slice was a false positive.
4. A source test still required the old rotating SVG loader. It was updated to assert the approved logo-only breathing fade, 1.2-second minimum display and absence of spinner/keyframes.
5. Public browser chrome test expected the removed `initialPublicLanding` variable; it now checks the current `isPublicLandingRoute()` implementation and neutral-to-navy theme transition.
6. Historical v89 rollback test used `git archive` on commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, which was not present in the shallow CI checkout. GitHub confirms this commit is an ancestor of current main (50 commits behind). A fetch-by-SHA fallback was added before archive.

QA-only changes on existing PR #176 branch `arena/02e8dc21-bin`:
- `c18faeb8383a93070fe6b2848421a9a34917df4f`: removed the empty CSS wrapper; narrowed the public/auth source fingerprint; aligned loader and landing-route tests; added historical v89 commit fetch fallback.
- `f8453f9609c26c53ebeb88bc1a985a58e6c6492d`: corrected the query-all helper assertion to expect `$$`.
- These changes are not merged and were not deployed. At evidence capture, reruns `53217350585` (UI Boot/Mobile QA) and `53217350641` (Biner CI) were queued/pending; run `53217350730` was a read-only production observation in progress. No passing result is claimed until completed.

## 4. Public baseline and remaining release gates

- Existing accepted Run702 captures cover five core routes at 1365×900 and root at 360/390/430 widths. Current-v95 same-viewport visual comparison and full route/status revalidation remain open.
- Current public lookup returned no indexed results. Direct web open did not return the page; container HTTP probes failed DNS resolution. This run therefore does not claim fresh HTTP/screenshot evidence.
- Production Owner custody and Owner re-authentication remain unverified; current Worker bindings lack Owner credential/bootstrap names, and production has no Owner/owner_guard.
- D1 export/restore and Worker rollback rehearsal remain unverified. Earlier GitHub Actions export failed Cloudflare authentication (error 10000); connected Cloudflare D1 read access in this run does not prove restore.
- The active v95 source commit remains the previously audited PR #176 lineage containing product-contract mismatches (Top Up/Dipay, IDR-per-Koin and 12-symbol FX conversion). Current main is not the deployed source.

## 5. Decision and safety

**GATE 0: NO-GO.** Production parity, Owner custody, current public baseline, market feed, D1 restore/rollback and live acceptance remain incomplete.

During this run: no public/auth source was changed; no production Worker, traffic, D1, bindings, secrets, users, balances, ledger, rounds or settlements were changed. PR #176 changes are QA/test and empty-CSS cleanup only; no deploy occurred.

**Next exact task:** G0-R705 — poll CI runs `53217350585` and `53217350641`; inspect any remaining failures, then continue Owner re-auth, D1 export/restore and current-v95 public visual baseline evidence.


## 6. Live production observation (read-only)

Workflow #53217350730 completed SUCCESS; its only job was a non-mutating live observation.

- Custom domain `https://biner.my.id`: HTTP 403 Cloudflare challenge on `/`, `/api/health`, `/api/ready`, `/api/config`, `/api/member/instruments`, `/api/auth/me`, and `/api/koin/topups`. These are edge challenge responses, not origin route statuses.
- Worker dev domain `https://biner.premiumdigital-id.workers.dev`: `/` 200; `/api/health` 200; `/api/ready` 503 / `NOT_READY`; `/api/config` 200; `/api/member/instruments` 401; `/api/auth/me` 401; `/api/koin/topups` 401.
- Config response: engine READY, but Admin Winrate `NOT_CONFIGURED`; `configured=false`, `schemaReady=false`, `minimumConfigured=false`, `ready=false`; reason `MARKET_RESOLUTION_NOT_READY`; `adminConfigurable=false`.
- The 401 responses are unauthenticated probes and do not prove authenticated route behavior. The successful workflow result means the observation script completed, not that the application is ready.


## 7. Current main Member frontend/API source mapping

Current main source blobs: `src/ui.js` `42ff35cb316b221f7deb80b0598f4f821d11be34`; `src/index.js` `d44b03c4647336718de6e3e606899743bdec4a81`.

Nine artboards map to SPA states/renderers: `home → memberKoinHomeView`; `arena → memberKoinArenaView`; `contracts → memberKoinRoundsView`; `results → memberKoinLogView`; `profit → memberKoinStatsView`; `sim-wallet → memberKoinBagView`; `profile → memberKoinProfileView`; `messages → memberKoinNotificationsView`; `help → memberKoinHelpView`. Secondary states are all-symbols, Koin round/ledger/notification detail, account settings, password, verification and settings.

`loadMemberKoinData()` reads policy/account/rounds and optional ledger; polling is 2s while rounds run and 30s otherwise. Round submission posts symbol/direction/stake/duration with an idempotency key and no client user ID. `routeApi` resolves the session user via `requireUser` or `requireKoinAdminUser` before passing it to `handleKoinRequest`; A/B ownership tampering still needs runtime acceptance. Admin Winrate calls overview/policies GET and Global/Per User POST endpoints.

Confirmed UI gaps: `memberNavTarget('all-symbols')` returns `arena`; `memberNavTarget('koin-round-detail')` returns `results`, so these secondary/detail screens highlight a primary tab contrary to BOS's locked navigation rule. Global, Per User and policy history are sections inside one Admin Winrate tab, not three separate route transitions. Market quote/timeframe data remains placeholder-only in current main and the exact pre-confirmation disclosure remains incomplete.


## 8. D1 Time Travel and export safety

Read-only bookmark API results:
- Current bookmark: `000003e7-00000000-00005153-cf96499aca7a4041356d33c314d0eabf`.
- At/before `2026-12-24T00:00:00Z`: `000003a1-0000000c-0000514b-9906565817ad42ab19cbd0da25f0760d`.
- At/before `2026-12-08T00:00:00Z`: Cloudflare error 7400, `Requested time is before this database existed.`

The current audit-branch restore workflow is manual-dispatch only and requires `confirm_export=true` and repository variable `ALLOW_PRODUCTION_D1_EXPORT=true`. The existing trigger sentinel says not to trigger another automatic export. Cloudflare D1 export requires D1 Write; Cloudflare documents that a running export blocks other database requests. No export or restore was initiated in this run. Bookmark retrieval is not restore acceptance. See [Cloudflare D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) and [D1 export API](https://developers.cloudflare.com/api/d1/methods/export/).


## 9. Owner authentication preflight

Current main source `src/index.js` requires `OWNER_USERNAME` and `OWNER_PASSWORD` for direct Owner login. First claim while no Owner exists requires `BINER_BOOTSTRAP_KEY`, validated as 64 hexadecimal characters (256-bit); the endpoint also requires an authenticated Member session, dual rate limiting and an atomic owner_guard/role/session/audit batch. `scripts/check-owner-secrets.mjs` defines these three secret names and returns `OWNER_AUTH_MODE_NOT_CONFIGURED` when Owner count is zero and none is present; an initialized Owner requires direct credentials for future re-authentication.

Current production Worker v95 binding names contain none of `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Production D1 has Owner=0 and owner_guard=0. Owner first-claim and recovery preflight therefore cannot pass. No secret values were read or changed, and no user was provisioned.
