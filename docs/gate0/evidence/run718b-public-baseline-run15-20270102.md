# G0-R718B — public route screenshot and HTTP baseline artifact review

**Review timestamp:** 2027-01-02T17:36+07:00  
**Workflow:** #53273539790  
**Artifact:** #18454709397, `biner-public-visual-baseline-5500811c6f48afcb395e3297599a4ad3d5a70e10`  
**Artifact ZIP SHA-256:** `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`

## Capture integrity

- Manifest schema: `BINER_PUBLIC_VISUAL_BASELINE_V3`.
- Capture commit recorded by the harness: `5500811c6f48afcb395e3297599a4ad3d5a70e10`. This is the artifact's harness/candidate commit and is not independently proven to be the deployed Worker source commit.
- 12 expected routes × 2 hosts × 2 viewports = 48 captures.
- Desktop viewport: 1365×900, deviceScaleFactor 1.
- Mobile viewport: 390×844, deviceScaleFactor 2.
- Screenshot file hashes: 48/48 verified against `manifest.json`.
- Manifest overall status: NO_GO.

## Results

- workers.dev: 24/24 screenshot captures PASS.
- custom domain: 24/24 screenshot captures NO_GO because Cloudflare challenge pages replaced the application.
- HTTP smoke: 90 requests, 72 PASS, 16 NO_GO, 2 OBSERVED.
- Four custom-domain application page routes (root, index, member login, member register) returned HTTP 403 Cloudflare challenge.
- `/api/ready` returned HTTP 503 on both hosts.
- Five expected hero assets returned HTTP 404 on both hosts:
  - `/hero/02-alternative-transactions.webp`
  - `/hero/03-expert-support.webp`
  - `/hero/1795070629700.webp`
  - `/hero/1795070738028.webp`
  - `/hero/biner-market-workspace.webp`
- `/robots.txt` was OBSERVED at HTTP 200 on both hosts.
- The workers.dev home screenshot confirms the frozen public landing page still describes a digital-asset wallet/trading ecosystem. No public copy or asset was changed.

## Acceptance

The capture artifact is complete and all 48 screenshot hashes verify, but **PUBLIC_BASELINE remains NO-GO** because the custom-domain routes cannot be captured as application pages, the readiness endpoint is 503, and the five expected hero assets are missing on both hosts. The run does not prove that the custom-domain WAF challenge is a production application regression, and no WAF setting was changed.

No production Worker, D1, binding, secret, user, balance, ledger, round, settlement, public or auth resource was changed.

Evidence artifact is retained by GitHub Actions run #53273539790; full evidence summary is in `docs/gate0/PUBLIC_BASELINE.md`.
