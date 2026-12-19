# Run 238 — Public pixel baseline and production Koin contract revalidation

- Timestamp: 2026-12-16T13:41:12.455+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package integrity: `unzip -t` PASS; `MANIFEST.json` declares 64 files excluding itself; all 64 path/byte/SHA-256 entries verified with zero mismatches. ZIP contains 65 entries including the manifest.
- Repository: `aryaandrayugabali01-hue/bin`; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11` (PR #60, draft/open). The audit branch is documentation/evidence only.
- Production identity: Worker `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`; D1 binding `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production boundary: all D1 statements in this run were SELECT-only. `rows_written=0`; `changed_db=false`.

## 1. Historical public reference located and verified

The earlier statement that no historical same-route reference was available was incomplete. The reference exists on branch `qa/gate0-local-d1-migration-check`:

- File: `baseline/public/home-390.jpeg`.
- Provenance: `baseline/public/README.md` states this is a real production capture from 11 December 2026 and must remain unchanged as the visual reference.
- Route/viewport: `/`, mobile/touch, 390×844 CSS px, full-page image 390×1675, JPEG quality 60.
- Bytes: 88,612.
- Git blob SHA: `9fe28addc6b615b345f66fbd78b85b8334cfbb10`.
- SHA-256 recomputed from decoded image bytes: `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7`.

## 2. Fresh production screenshot and pixel comparison

Fresh screenshot:

- File: `docs/gate0/evidence/public/run238-home-v89-390x844-fullpage-20261216-1342wib.jpeg.base64`.
- Metadata: `docs/gate0/evidence/public/run238-home-v89-390x844-fullpage-20261216-1342wib.json`.
- Route `/`; viewport 390×844 CSS px, DPR 1, mobile/touch; full-page output 390×1675; JPEG quality 60.
- Bytes: 88,763; base64 length 118,352; no truncation marker.
- Git blob SHA: `aa34c07d32a051dbd64467cbaa7881c514489029`.
- SHA-256 recomputed from decoded image bytes: `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650`.
- Browser user-agent override was set to HeadlessChrome/159.0.0.0. The actual Browser Rendering engine build is **BELUM DIKETAHUI**; the user-agent string is not proof of the underlying browser build. The historical baseline browser build is also **BELUM DIKETAHUI**.

Comparison method:

1. Decode both JPEGs to image pixels at the same 390×1675 dimensions.
2. Compare RGB values per pixel; count a pixel as changed when any RGB channel differs by more than 24.
3. Calculate changed-pixel ratio, normalized RGB MAE and PSNR.
4. Identify the changed-pixel bounding box, then mask only the moving awards-ticker text band. No other region is masked.

Results:

| Metric | Raw comparison | After dynamic mask |
|---|---:|---:|
| Changed pixels | 6,001 | 0 |
| Changed-pixel ratio | 0.9186% | 0.0000% |
| Normalized RGB MAE | 0.002936 | 0.000029 |
| PSNR | 30.029 dB | 61.664 dB |

- All thresholded changes are bounded by x=8..384, y=368..407.
- Dynamic mask: x=0..389, y=366..409 (exclusive upper bounds x=390, y=410), moving awards ticker text only.
- Static page content outside this mask has zero pixels above the change threshold. Residual masked MAE is JPEG-level noise.
- The live asset quote card, hero, navigation, content cards and footer show no thresholded pixel differences in this comparison.

Artifact correction:

- The previously referenced Run 229 and Run 235 base64 screenshot files contain `---TRUNCATED---` markers in the raw GitHub content and cannot be independently decoded/rehashed. Their old metadata hashes are not accepted as screenshot proof.
- Run 238 stores a complete base64 screenshot file and matching metadata; its full base64 length and SHA-256 were independently rechecked.

Public baseline status:

- The root 390×844 full-page comparison is now **PASS** for static layout parity after masking the moving awards ticker.
- The overall public baseline remains **PARTIAL**: other viewport sizes, legal pages, all public-route/asset smoke in the same run, and authenticated Admin/Owner pages still need their own evidence.
- The screenshot endpoint does not expose the origin HTTP status. The latest full route smoke remains Run 229: 38×200, 1×404 (`/sitemap.xml`), 1×410 (retired invalid MOU), and 22×200 static assets.

## 3. Fresh production D1 and source contract evidence

Cloudflare D1 Studio inventory and counts were SELECT-only:

- 24 application tables plus SQLite internal `sqlite_sequence` (25 table entries returned).
- Applied migration ledger: 28 migrations; latest `0028_winrate_multiplier_contract.sql`.
- `koin_accounts=0`, `koin_ledger=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_rounds=0`.
- No operational Koin balance, ledger, policy, batch or round data exists in production.

Live trigger definitions from `sqlite_master`:

- `koin_policy_config_only_winrate`: accepts only `PROBABILITY`; batch configuration is rejected.
- `koin_round_probability_only`: rejects non-`PROBABILITY` rounds and batch fields; validates payout snapshot total multiplier 18,500–19,500 bp.
- `koin_round_validate_settlement`: enforces `win_profit_percent` 85–95 and total multiplier 18,500–19,500 bp.
- `koin_round_validate_stake_bounds`: enforces `stake_cents` 10,000–10,000,000 (100–100,000 Koin if one Koin is 100 cents).

Current main source:

- `src/koin-engine.js:137`: `resolvePolicy` hardcodes `distributionMode: 'PROBABILITY'`.
- `src/koin-engine.js:187-188`: `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`.
- `src/koin-engine.js:197-198`: stake bounds 100–100,000 Koin.
- `src/koin-engine.js:210`: validates the hard-coded stake bounds.
- `migrations/0026_koin_round_stake_limits.sql:7`: matching 10,000–10,000,000 cent trigger.
- `migrations/0028_winrate_multiplier_contract.sql:6,10,24-29,40-44,58-60,102-105`: 85–95% profit, 1.85x–1.95x total multiplier and PROBABILITY-only trigger rules.

Conflict with the active 11 December package:

- The package requires winning profit factor `r=0.89–0.95` in 0.01 steps; total prize is `M + (M×r)`, so total return is 1.89x–1.95x. Current source and live D1 still permit 0.85–0.95 / 1.85x–1.95x.
- The package requires both `PROBABILITY` and `BATCH_QUOTA`, with isolated GLOBAL/PER_USER batches, randomized server-side order and recorded partial/remainder/rounding. Current source and live triggers reject BATCH_QUOTA.
- The active README, master plan, product decision, revision notes and Admin Winrate specification do not establish a hard minimum/maximum stake. The 100–100,000 bounds are implementation facts, not an approved product limit; minimum/maximum remain **BELUM DIKETAHUI**.

## 4. Gate 0 decision

- Public root 390×844 static visual parity: PASS (dynamic awards ticker masked).
- Public baseline as a whole: PARTIAL.
- Repository / Worker / D1 identity: PARTIAL because deployed Worker-to-Git commit mapping and actual browser build remain BELUM DIKETAHUI.
- Database / ledger: NO-GO; operational Koin tables are empty and live trigger contracts conflict with the active package.
- Outcome / Admin Winrate: NO-GO; BATCH_QUOTA rejected and payout minimum differs from the active package.
- Stake bounds: NO-GO / BELUM DIKETAHUI in the active package.
- Auth / Owner: PR #102 exact-head CI #1365 is PASS (367 passed, 0 failed, 3 TODO), but PR #102 remains unmerged and has no independent review entries.
- QA / release: PARTIAL; D1 QA restore rehearsal and rollback acceptance remain incomplete.

**GATE0_DECISION: NO-GO.** No functional round, outcome, balance, ledger, provisioning, migration, production user/session mutation or production deployment is authorized.

## 5. Run 238 execution ledger

- Task ID: `G0-PUBLIC-PIXEL-DIFF-238`.
- Work completed: reopened exact ZIP; verified SHA and all 64 manifest entries; located historical production reference; captured and stored fresh full-page screenshot; verified screenshot SHA-256; completed same-dimension pixel comparison and dynamic mask; rechecked production D1 schema/triggers and main source contract.
- Files created: Run 238 screenshot base64, screenshot metadata, this evidence report.
- Files updated: `PUBLIC_BASELINE.md`, `DATABASE_LEDGER_MAP.md`, `OUTCOME_ADMIN_AUDIT.md`, `GATE0_DECISION.md`, `PROGRESS_LEDGER.md`, screenshot metadata.
- Validation: ZIP `unzip -t` PASS; manifest 64/64 PASS; D1 Studio SELECT-only; screenshot SHA-256 verified; pixel diff completed; no production writes.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions/secrets NO; `rows_written=0`; `changed_db=false`.
- Blockers: BATCH_QUOTA implementation/trigger mismatch; payout range mismatch; stake hard limits unspecified; PR #102 independent review outstanding; deployed-source SHA mapping unknown; market-reference freshness and D1 restore proof remain incomplete.
- Next task: `G0-OUTCOME-CONTRACT-RECONCILIATION-239` — reconcile the active package with pending migrations 0029/0030, Global default/effective-time semantics, pause admission, batch isolation/remainder handling and payout snapshot rules using source + local/QA evidence only. No production migration or data mutation.
