# Run G0-R702 — 2 January 2027, 05:02 WIB

## Authority and package integrity

- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- `unzip -t` PASS. Read root README, Master Plan, Product Decisions, 11-Dec Revision Notes and Admin Winrate specification.
- The direct BOS 19-Dec authority governs. Run701's contradictory product classification (Top Up/QRIS active, Rp100/Koin, 12 symbols) is superseded. The 11-Dec ZIP remains immutable for non-conflicting detail.

## Repository and release identity

- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch: `audit/gate0-v11`; PR #60 remains Draft/open.
- PR #127 is closed/merged. PR #176 remains Draft/open/unmerged; head `0684f485e15d5a06905cedfd3873bc815e9b8f1b`. The active production Worker source lineage is `f7d53334da560831c409a8425130416a13dce748` from that unmerged PR.
- A separate Gate0 UI fix is on `qa/gate0-member-disclosure-20270102`, commit `e2722a2e588500f473a6e4599eb2ddd83bba3309`, Draft PR #185. Only the Member confirmation function in `src/ui.js` and its regression test changed.

## Production Worker and product parity

Cloudflare architecture recheck at 2027-01-01T22:02:33Z reports Worker `biner` version 95 at 100%, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, version `64964be0-4b03-451b-a4ab-f89bad948723`.

Source inspection at deployed commit `f7d53334da560831c409a8425130416a13dce748` confirms:
- `src/koin-topup.js`: `IDR_PER_KOIN=100`, Dipay invoice creation, QRIS payloads, top-up status/callback and ledger credit.
- `src/config/catalog.js`: 12 USD instruments and `INTERNAL_NOMINAL_PER_COIN_IDR=100`.
- `src/member-market.js`: bid/ask/mid and quote values are converted into Koin through FX rates.

These are critical live-contract violations under the 19-Dec authority. No deployment was performed.

Current main source is different:
- `src/koin-engine.js` SHA `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: PROBABILITY only, 100.00–50,000.00 stake, random winning profit component 85–95%, total return 1.85x–1.95x, and legacy batch API returns HTTP 410.
- `src/ui.js` SHA `42ff35cb316b221f7deb80b0598f4f821d11be34`: the Koin Arena lists the four approved symbols and Top Up is an inert disabled placeholder. Market Reference feed is still a placeholder/unwired.
- `src/index.js` SHA `d44b03c4647336718de6e3e606899743bdec4a81`: Owner bootstrap and role enforcement are present in source; live production Owner custody is not provisioned.
- The atomic Global pause check is present in main: round INSERT includes a server-side `EXISTS` check requiring `koin_policy_control.is_paused=0`.

## Production D1 — read-only evidence

- Database `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migration head 0028; 24 tables and 34 triggers.
- Aggregate counts: Owner 0; active Admin 0; closed Admin 1; active Member 5; owner_guard 0; Koin accounts 0; ledger 0; rounds 0; policy versions 0; policy audit 0; policy batches 0. `admin_user_assignments` table absent; `koin_topup_orders` table absent.
- Trigger `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). Only batch guard found is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- Migrations 0031 Global 50.00% seed, 0032 50,000 stake cap and 0033 batch write retirement exist in main but are not applied in production.
- Every D1 query was SELECT-only; `rows_written=0`, `changed_db=false`. No migration, DDL or DML was run.

## QA Owner and policy evidence

- Existing QA Worker `biner-qa` version 3 at 100%, D1 `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, applied migration 0041.
- QA read-only counts: owner_guard 1; active Owner 1; active Admin 1; Admin assignment rows 0; Koin accounts 0; one GLOBAL policy, target 5000 bp (50.00%), PROBABILITY, enabled; batch INSERT/UPDATE/DELETE retirement triggers present.
- QA Worker v3 binding metadata contains `BINER_BOOTSTRAP_KEY`, `DB` and `DIPAY_MODE=sandbox`; `OWNER_USERNAME` and `OWNER_PASSWORD` are absent. `resolveOwnerAuthMode` in main preflight requires both direct Owner credentials when an Owner already exists and returns `OWNER_REAUTH_CREDENTIALS_REQUIRED` otherwise.
- Owner re-auth acceptance remains blocked. No QA secret, account, session or D1 row was changed.

## Public baseline

- Browser Rendering content probe: root `/` at 390×844 DPR 2 returned HTTP 200; `/admin/login` at 1365×900 returned HTTP 200.
- `/privacy`, `/terms` and `/owner/login` attempts were rate-limited by Browser Rendering API with HTTP 429/error 2001; no origin status inferred. Screenshot endpoint was rate-limited, so no new screenshot artifact was stored.
- Same-viewport current-v95 screenshots and visual comparison remain incomplete. Public baseline stays NO-GO.

## Tests and checks

- Current main Biner CI #53107088704: SUCCESS, 419/419 reported PASS.
- PR #185 exact-head CI #53206245135 was in progress at capture. Setup, checkout, Node setup, runtime path detection and source packing passed; dependency install was running; isolated D1 migration and `npm run check && npm test` were pending.
- Seven static source checks on PR #185 passed: two-decimal effective Winrate; GLOBAL/PER USER source; exact disclosure opening; dynamic effective value; visual-only Market Reference sentence; old short disclosure removed; regression test present.
- Local repository clone was blocked by container DNS, so no separate local npm run is claimed.

## Decision and change boundary

**GATE0_DECISION: NO-GO.** Critical blockers remain production Worker v95 contract drift, production D1 migration/Owner parity, QA Owner re-auth, public screenshot/route parity, and restore/rollback acceptance. No production Worker, D1, domain, binding, secret, user, balance, ledger, round, settlement, public page or auth page changed.

**Next exact task:** poll PR #185 CI #53206245135 to completion; then continue current-v95 public route/screenshot baseline and isolated restore/Worker rollback evidence. Owner QA re-auth remains blocked by absent direct Owner credential bindings.


## Run G0-R702 final CI and route update — 2027-01-02 05:05 WIB

- PR #185 exact-head Biner CI run #53206245135 / run number 6607 completed SUCCESS on head `e2722a2e588500f473a6e4599eb2ddd83bba3309`. `npm run source:pack`, dependency install, full migration history on isolated local D1, `npm run check` and `npm test` all passed. Test summary: 420 passed, 0 failed. Production deployment job was SKIPPED.
- PR #185 remains Draft/open/unmerged. No production Worker or D1 change.
- Public content probes returned HTTP 200 for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login`. Screenshot endpoint remains rate-limited (429/error 2001); no screenshot artifact/hash or visual comparison is claimed.


## Run G0-R702 final evidence update — 2027-01-02

- Exact-head PR #185 CI #53206245135 completed SUCCESS: 420 passed, 0 failed; full migration history applied to isolated local D1; `npm run check` and `npm test` PASS; production deployment job SKIPPED.
- Public route probes: `/`, `/privacy`, `/terms`, `/admin/login`, `/owner/login` all returned HTTP 200. `/owner/login` proves shell route only, not Owner auth.
- Captured live root at 1365×900/DPR1. Artifact `docs/gate0/evidence/public-baseline-run702-home-1365x900.png`, SHA-256 `4c6820f192948a80e499bd674afa25a84f6d611748aec44bdaa664fef222f977`, 16,640 bytes. Remaining route screenshots and visual comparison are pending; screenshot API remains rate-limited.


## Run G0-R702 additional public artifact

- Captured `/privacy` at 1365×900/DPR1, origin HTTP 200, title `Kebijakan Privasi | BINER`.
- Stored `docs/gate0/evidence/public-baseline-run702-privacy-1365x900.png`; SHA-256 `f59d21ef7ea0d7fed760ecd9d868d416325c6d8ce318ac335f7cfd519767309d`, 18,045 bytes.
- Root and privacy desktop screenshots are now stored. Terms/admin/owner screenshots and visual comparison remain pending.


## Run G0-R702 same-viewport desktop screenshots

Captured all five core routes at 1365×900 CSS viewport / DPR1; each origin response was HTTP 200:

- `/`: `docs/gate0/evidence/public-baseline-run702-home-1365x900.png`, SHA-256 `4c6820f192948a80e499bd674afa25a84f6d611748aec44bdaa664fef222f977`, 16,640 bytes.
- `/privacy`: `docs/gate0/evidence/public-baseline-run702-privacy-1365x900.png`, SHA-256 `f59d21ef7ea0d7fed760ecd9d868d416325c6d8ce318ac335f7cfd519767309d`, 18,045 bytes.
- `/terms`: `docs/gate0/evidence/public-baseline-run702-terms-1365x900.png`, SHA-256 `a05c6b5c92eacd6aa2bd260bf58415a721144da8c521695a543c2cc00ce746f0`, 18,045 bytes.
- `/admin/login`: `docs/gate0/evidence/public-baseline-run702-admin-login-1365x900.png`, SHA-256 `35e9d0c15e92c201c34b3f9ace26c1b28a5b952ca4948740664d3bec7378f9d3`, 16,640 bytes.
- `/owner/login`: `docs/gate0/evidence/public-baseline-run702-owner-login-1365x900.png`, SHA-256 `7c1c5a023d7e79e957dce7865701560a154d5dc1993ddc8f87f5122ec9d04505`, 16,640 bytes.

All artifacts are stored under `docs/gate0/evidence/` on `audit/gate0-v11`. Owner login capture is only the route shell; it does not prove Owner authentication. Cross-page comparison and responsive captures remain pending.


## Run G0-R702 mobile screenshot

- Captured root `/` at 390×844 CSS viewport, DPR2, mobile/touch emulation; origin HTTP 200.
- Stored `docs/gate0/evidence/public-baseline-run702-home-390x844.png`; SHA-256 `68ecc036c5f42040c6b62d59cdf6d29a2fa953e6e650750e555008b93b7a0c2b`, 18,045 bytes.
- 360×800 and 430×932 captures and visual comparison remain pending.


## Run G0-R702 360px mobile artifact

- Captured root `/` at 360×800 CSS viewport, DPR2, mobile/touch emulation; origin HTTP 200.
- Stored `docs/gate0/evidence/public-baseline-run702-home-360x800.png`; SHA-256 `8d4a7174bcb8ff3d679d0c9755cb758953f15b5ebe070f68a46bfd035cf5eeee`, 18,045 bytes.
- Root desktop, 360px and 390px captures are stored; 430px and cross-viewport visual comparison remain pending.


## Run G0-R702 accepted fully loaded screenshot artifacts

Earlier PNG attempts are diagnostic only (pre-hydration loader or truncated response); do not use them as baseline. Accepted WebP captures were taken after `networkidle2` and a 5-second post-load wait, then visually inspected.

**Desktop, CSS 1365×900 / DPR0.4:**
- `/`: `docs/gate0/evidence/public-baseline-run702-home-1365x900-loaded.webp`; SHA-256 `e7255f6d2fd8226144633e9de3c65ab4edb1fee48a56ddb3dbf24eaafbc0e472`; 9,398 bytes.
- `/privacy`: `docs/gate0/evidence/public-baseline-run702-privacy-1365x900-loaded.webp`; SHA-256 `df35f736225c9c9e01f8a22bab32cee962c8a2518f50a2e904ab02c4a1095c1c`; 10,958 bytes.
- `/terms`: `docs/gate0/evidence/public-baseline-run702-terms-1365x900-loaded.webp`; SHA-256 `21f969ce9bc063e112e04a4e927c0003f304a6cad556887de16ecf4a89997794`; 10,306 bytes.
- `/admin/login`: `docs/gate0/evidence/public-baseline-run702-admin-login-1365x900-loaded.webp`; SHA-256 `d3cd98681e501930d4e32e92f0cecc73cb7c25091f9fe46eb8e93e435c9a3875`; 2,706 bytes.
- `/owner/login`: `docs/gate0/evidence/public-baseline-run702-owner-login-1365x900-loaded.webp`; SHA-256 `b7bfe81fd61c13ac4e811b522e445cf180d553378d2b1f9f00fa4e005590b27c`; 2,688 bytes.

**Mobile root, DPR0.5:** 360×800 `d0734f5362d24e439bdb36e797168f2fb15ad8f6f03eb81c5d1c518a73cb05c7` (7,728 bytes); 390×844 `6c4349468c49dd7b424aa7348155a328848afacbc2c021c202349684559ef37e` (8,100 bytes); 430×932 `478540615d138d61ddf74372b3ed03fd865ee375bf360940a739d5eebeb1d6f7` (9,654 bytes). All artifacts are in `docs/gate0/evidence/`.

The Terms page still contains Dipay/payment/transaction language, conflicting with the 19-Dec product contract. Public legal copy remains frozen. Owner login screenshot is shell-only. Cross-page visual comparison against Run700 remains pending.


### SHA-256 verification correction — 2027-01-02

The accepted WebP artifact hashes above were recomputed from the exact committed Git blob bytes after retrieval and verified against the standard SHA-256 `abc` test vector. Use the corrected values in the accepted screenshot tables; earlier Run702 hash strings in preceding notes are superseded.
