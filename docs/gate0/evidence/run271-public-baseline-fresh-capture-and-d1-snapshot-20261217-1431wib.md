# Run 271 — Fresh public baseline and D1 identity recheck

- Captured: 2026-12-17T14:33:06+07:00 (Asia/Jakarta); UTC 2026-12-17T07:33:06.933Z.
- Authoritative ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; CRC PASS; manifest 64/64 PASS.
- Repository main: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Audit branch: audit/gate0-v11 (existing branch).
- Worker: biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Domain https://biner.my.id. D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## Public route and asset smoke

- Cloudflare Browser Rendering content endpoint, GET-only same-origin fetch probe, cache disabled, no cookies/auth, 390x844 CSS px / DPR 1 / mobile-touch viewport.
- Root navigation: HTTP 200, title `Biner | BINER`, final URL https://biner.my.id/.
- Checked 42 URLs: 40 HTTP 200, 1 HTTP 404, 1 HTTP 410; no other status or fetch errors.
- Public page/API subset: 20 URLs; 18x200, expected /sitemap.xml 404, deliberately invalid retired MOU UUID 410.
- Static assets: 22/22 HTTP 200. `/favicon.svg` resolves to `/brand/biner-favicon.webp` (final status 200).
- Full path/status/content-type/byte-size rows: `run271-public-route-asset-smoke-20261217.json`.

## Same-viewport screenshot

- Screenshot: 390x844 CSS px, DPR 1, mobile/touch, JPEG quality 60; waited for visible h1 and 2.5 seconds.
- Captured: 2026-12-17T14:31:18+07:00; raw bytes 42341; SHA-256 53bcc39cc527fcedd1d5011190c5846362a79916247ca7f85947d7901986b3c3.
- Artifact: `run271-home-v89-390x844-ready-20261217.jpeg.base64`; metadata `run271-home-v89-390x844-ready-20261217.json`.
- Separate content probe confirms root HTTP 200. Screenshot endpoint itself does not return origin status.
- Numeric same-viewport pixel diff against Run265 completed: threshold >24 per RGB channel; raw 6,324 changed pixels (1.9213%), bbox x4..384/y368..406; after ticker mask x0..389/y366..409, 0 changed pixels outside mask, normalized RGB MAE 0.00006089, PSNR 58.906 dB. Static Home parity PASS. SSIM not calculated. Authenticated Admin/Owner visual comparison and exact browser build remain BELUM DIKETAHUI.

## Production D1 read-only snapshot

- SQL catalog: 26 table objects (24 application tables plus `_cf_KV` and `sqlite_sequence`); 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Active Owner 0; owner_guard 0; Koin accounts, ledger, rounds, policy versions, batches, admin operations, and policy audit each 0; legacy wallets 18.
- D1 list metadata reported `num_tables=0`, inconsistent with the SELECT-only `sqlite_master` result of 26 table objects. The SQL catalog is the stronger direct evidence; metadata discrepancy retained as a finding.
- D1 queries were SELECT-only; rows_written=0; changed_db=false.

## Decision and change boundary

- Public baseline route/asset smoke: PASS for this 42-URL set. Screenshot capture and same-viewport static Home comparison: PASS after the ticker-only mask.
- Gate 0 remains NO-GO because critical Owner readiness, Koin operational data/settlement acceptance, batch/payout contract compatibility, and production restore/rollback rehearsal remain unresolved.
- No public/auth page, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. No production deployment. Only audit-branch documentation/evidence updated.
- Next exact task: `G0-RUN272-PUBLIC-SAME-VIEWPORT-PIXEL-DIFF-AND-ADMIN-OWNER-BASELINE`.


## Pixel comparison detail

- Old screenshot: Run265, 390x844, DPR1, JPEG quality60, raw SHA-256 dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc.
- Current screenshot: Run271, 390x844, DPR1, JPEG quality60, raw SHA-256 53bcc39cc527fcedd1d5011190c5846362a79916247ca7f85947d7901986b3c3.
- Threshold: any RGB channel delta >24. Raw: 6,324 changed pixels (1.9213%); normalized RGB MAE 0.00675768; PSNR 25.837 dB; bounding box x4..384/y368..406.
- Dynamic awards ticker mask: x0..389, y366..409 (exclusive upper bounds x390/y410). After mask: 0 changed pixels outside the mask; normalized RGB MAE 0.00006089; PSNR 58.906 dB. No other page region was masked.
- CI: GitHub Actions #50001825958 SUCCESS; validation and isolated local D1 migration/test steps PASS; production Worker deploy SKIPPED.
