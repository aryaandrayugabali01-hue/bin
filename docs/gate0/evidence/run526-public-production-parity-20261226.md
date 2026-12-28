# Gate 0 Run 526 — Public baseline and production parity evidence

**Timestamp:** 2026-12-26T16:02:47+07:00 (Asia/Jakarta)  
**Mode:** Production read-only inspection; audit-branch documentation and screenshot artifacts only.  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS (`unzip -t`).

## 1. Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711` (verified from GitHub branch API).
- Existing audit branch: `audit/gate0-v11`; HEAD at run start: `9bf60b3197cfccd7f591c86c8710c9a22e18c9b8`.
- Production Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Cloudflare control-plane architecture snapshot fetched `2026-12-26T08:56:45.522Z` (15:56:45.522 Asia/Jakarta): custom domain `biner.my.id`, D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, workers.dev enabled, cron `* * * * *`.
- Runtime traffic allocation is control-plane configuration, not proof of actual route reachability or successful application acceptance.

## 2. Fresh public-route evidence

Cloudflare Browser Rendering `/content` was used against the production origin:

| Route | Origin HTTP | Title | Content bytes | Result |
|---|---:|---|---:|---|
| `/index.html` | 200 | Biner | BINER | 580,921 | Fresh success; response date 2026-12-26 08:59:13Z |
| `/privacy-policy` | 200 | Kebijakan Privasi | BINER | 19,368 | Fresh success; response date 2026-12-26 09:01:22Z |
| `/terms-of-service` | BELUM DIKETAHUI | BELUM DIKETAHUI | BELUM DIKETAHUI | The Browser Rendering API returned 429 rate-limit before an origin status was obtained; prior Run 478 recorded HTTP 200. |

A 429 from the Browser Rendering control API is not an origin HTTP status and is not evidence that the public route is down.

### Screenshot artifacts

Screenshots were captured through Browser Rendering with JavaScript enabled. The repository stores SVG wrappers containing the original PNG as a base64 data URI, so the pixel payload remains in the audit branch.

| Artifact | Route | Viewport | Device settings | SHA-256 of stored SVG artifact |
|---|---|---:|---|---|
| `docs/gate0/screenshots/run526-public-index-390x844.svg` | `/index.html` | 390×844 | Mobile, touch, DPR 1 | `21e842c5b25aa30a49e1530cf3b11a2627bf4d0001747b9a496e1671882c971e` |
| `docs/gate0/screenshots/run526-public-privacy-policy-1440x900.svg` | `/privacy-policy` | 1440×900 | Desktop, DPR 1 | `af28ba320e8bc26810c3dac7b71430b126c9e3b49e061c5597258f79c0d78f27` |
| `docs/gate0/screenshots/run526-public-terms-of-service-1440x900.svg` | `/terms-of-service` | 1440×900 | Desktop, DPR 1 | `6010cdb66872e03f9b8efe1e25a59d70154da4ece2ac5d5d9217aa5e6b3f1891` |

The screenshot endpoint does not expose an origin status or exact capture timestamp in its response. The associated content-status observations above are recorded separately. Numeric SSIM/pixel comparison for these new artifacts has not been run.

## 3. Production D1 read-only parity

D1 Studio read-only snapshots were captured at:
- 2026-12-26T15:58:51.493+07:00
- 2026-12-26T16:01:09.702+07:00

Verified production facts:
- Applied migration head: ID 28, `0028_winrate_multiplier_contract.sql`.
- Tables present: 24 application tables.
- Aggregate users: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner.
- `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: each 0 rows.
- `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: each 0 rows.
- `koin_policy_control` singleton exists with `is_paused=0`; no persisted Global/Per User policy version exists.
- Live stake trigger rejects values above 10,000,000 cents, so the production maximum remains 100,000.00 Koin rather than the approved 50,000.00 Koin.
- `koin_policy_batches` has only the no-delete trigger. Production INSERT/UPDATE retirement guards are absent.
- `koin_round_probability_only` exists and rejects non-PROBABILITY rounds/batch references; the retained table/schema compatibility is not equivalent to complete BATCH_QUOTA retirement.
- Last Run 524 evidence still records `users.auth_epoch` and `sessions.auth_epoch` as absent; those columns were not re-read in this run.

All production SQL statements in this run were SELECT-only. D1 Studio metadata reported `rowsWritten=0` for every statement. The Cloudflare D1 query endpoint independently reported `rows_written=0`, `changed_db=false`, and `changes=0` for the fresh migration-head query.

## 4. CI and review evidence

- Existing audit commit `9bf60b3197cfccd7f591c86c8710c9a22e18c9b8` exact-head Biner CI run `51923804468` / #3556 completed SUCCESS. Source packing, dependency installation, full isolated local D1 migrations and regression tests passed; `npm test` reported 435 passed, 0 failed. Worker deploy job was SKIPPED.
- Screenshot artifact commit `e20eb91075ea532184525f80f6830f87ae573952` had Biner CI run `51925137318` / #3558 IN_PROGRESS at the last poll. This is audit-branch validation only; no production deployment is authorized.
- PR #170 remains Draft/open and unmerged; latest fetched metadata shows no requested reviewers, no submitted reviews and no inline review threads. Independent human security approval is still missing.

## 5. Gate 0 result and safety boundary

**Gate 0: NO-GO.**

Critical blockers remain:
1. Public route/viewport coverage and quantitative visual comparison are incomplete.
2. Production D1 remains at migration 0028 with a 100,000.00 Koin stake trigger, no persisted Global Winrate version, and incomplete BATCH_QUOTA table write retirement.
3. Production has no Owner/owner_guard row or Admin–Member assignment enforcement; candidate PR #170 evidence is isolated QA only and still lacks an independent formal security review.
4. Exact approved Market Reference provider/symbol/timeframe/freshness acceptance remains BELUM DIKETAHUI.
5. Production restore/rollback and live acceptance remain incomplete.

No public page source, auth source, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, secrets, bindings, domain, traffic allocation or deployment was changed in this run.

## Run 526 follow-up — `/terms-of-service` status correction

At 2026-12-26T09:05:08Z, a later Browser Rendering `/content` request succeeded for `/terms-of-service`: origin HTTP 200, title `Syarat dan Ketentuan | BINER`, content type `text/html; charset=utf-8`, 19,794 HTML bytes. This supersedes the temporary 429 note in the first Run 526 capture batch; the 429 was a Browser Rendering API rate-limit response, not an origin response.

Additional mobile screenshot: `docs/gate0/screenshots/run526-public-terms-of-service-390x844.svg`, 390×844, mobile/touch, DPR 1; SHA-256 of stored SVG artifact `077a780de05678f7dcc35358787d27f42ff871d988d7926e80eb36f5406e291e`.

Public baseline remains PARTIAL / NO-GO because remaining routes, viewport pairs and quantitative comparison are incomplete.

## Run 526 root-link inventory

Cloudflare Browser Rendering `/links` on `https://biner.my.id/` succeeded at 2026-12-26T09:06:20Z, origin HTTP 200. The rendered root page links to `/`, `/?auth=register`, `/?auth=login`, `/privacy`, and `/terms`. The `/privacy-policy` and `/terms-of-service` paths are aliases not linked from the root. A subsequent `/privacy` content probe was rate-limited by the Browser Rendering API before origin status; this is not an origin error.

## Run 526 canonical `/privacy` status correction

At 2026-12-26T09:06:46Z, Browser Rendering `/content` returned origin HTTP 200 for `/privacy`, title `Kebijakan Privasi | BINER`, content type `text/html; charset=utf-8`, 19,368 HTML bytes. This supersedes the temporary 429 note for this route. The Run 522 390×844 screenshot remains the current canonical-route mobile artifact.

## Run 526 canonical `/terms` status correction

At 2026-12-26T09:07:03Z, Browser Rendering `/content` returned origin HTTP 200 for `/terms`, title `Syarat dan Ketentuan | BINER`, content type `text/html; charset=utf-8`, 19,794 HTML bytes. This confirms the canonical Terms link discovered from the root page. The `/terms-of-service` alias separately returned HTTP 200.

## Run 526 canonical/alias screenshot parity

The canonical and alias route captures produced identical stored SVG artifact SHA-256 values at matched viewports:
- `/privacy` and `/privacy-policy`, 1440×900 desktop: `af28ba320e8bc26810c3dac7b71430b126c9e3b49e061c5597258f79c0d78f27`.
- `/terms` and `/terms-of-service`, 390×844 mobile: `077a780de05678f7dcc35358787d27f42ff871d988d7926e80eb36f5406e291e`.
- `/terms` and `/terms-of-service`, 1440×900 desktop: `6010cdb66872e03f9b8efe1e25a59d70154da4ece2ac5d5d9217aa5e6b3f1891`.

The matching hashes mean the stored screenshot wrappers and embedded PNG payloads are byte-identical for these matched route/viewport pairs. This is alias-equivalence evidence, not a comparison to the historical Run 465 baseline.
