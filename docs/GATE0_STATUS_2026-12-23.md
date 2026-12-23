# Gate 0 Status — 23 December 2026

## Active authority
- Immutable product baseline: BINER Member v1.1 Revision 6.
- Verified archive SHA-256: `123e345331f9036aac7d33f11abc0925cc2bf99008f61abb936264b99dac5533`.
- The BOS amendment dated 22 December 2026 supersedes the disabled Top Up placeholder only for Member Koin Top Up. All other Revision 6 requirements remain in force.
- Product constraints include the 12-symbol Market Master, PROBABILITY only, retired BATCH_QUOTA new writes, 15s/30s/45s/60s/5m durations, and the approved 5-minute Hybrid 2-pip resolution rule. Five-minute rounds remain fail-closed until the Resolution Feed passes runtime provider, symbol mapping, timestamp, freshness, and fallback validation.

## QA branch
- Branch: `qa/gate0-rev6-owner-topup-qr-clean-20261223`
- Base source: former PR #152 candidate.
- Changes in this QA branch:
  - invoice detail view renders only the payment amount and QR code image;
  - the pending invoice status is checked automatically while the detail view remains open;
  - Owner can freeze or permanently disable Admin, but cannot reactivate a frozen Admin;
  - Dipay invoice creation and status responses must carry an explicit boolean sandbox flag matching the selected mode;
  - README product rules now record the 22 December Top Up amendment and Revision 6 market baseline.
- Earlier exact-head CI on the pre-cleanup source head passed 473/473 tests (run #2488). That is baseline evidence only. The current branch requires its own exact-head CI result.

## Production snapshot — read-only checks
- Cloudflare Worker `biner`: version 89, 100% traffic.
- D1 `biner-db`: applied migrations 0001–0028.
- Tables `admin_user_assignments` and `koin_topup_orders` are not yet present in production.
- No Owner row exists in `owner_guard`.
- Production Koin accounts: 0.
- Worker secret-name inventory does not contain `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`. Secret values were not read.
- Production D1 export completed with Time Travel bookmark `0000039b-00000000-0000514a-b360c162e5ddaca26e227a61322105e6`.
- This proves a production snapshot is available; it does not prove that a restore rehearsal or rollback rehearsal has passed.

## Release decision
- Gate 0: NO-GO.
- No production D1 migration, Koin credit, ledger mutation, Worker deployment, traffic shift, or secret update was performed in this QA work.
- Production release remains blocked on exact-head CI, restore and rollback rehearsal against the candidate schema, Owner credential/bootstrap readiness, Dipay sandbox/live secret configuration and payment acceptance, five-minute Resolution Feed runtime acceptance, and post-deployment smoke tests.
