# Run 273 — A/B Member isolation regression

Timestamp: 2026-12-17T16:29:19+07:00 (Asia/Jakarta)
Task ID: G0-RUN273-AUTH-ISOLATION-A-B-NOTIFICATION-PROFILE-STATS-REGRESSION

## Authority and identity
- Package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP CRC: PASS; manifest: 64/64 file size and SHA-256 entries PASS.
- Repository: aryaandrayugabali01-hue/bin
- Main: f7a23ff8dc5549f6980c213ff5fb69225a1ca797
- Audit branch before this run: 5e41554f1591f198e5e1881c4f6e40c079f0418f
- Worker: biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic.
- D1 binding: DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Mode: production inspection SELECT-only; regression fixtures isolated and synthetic.

## Source findings
- src/index.js: currentUser() resolves the account from the hashed biner_session cookie and session row; requireUser() passes that server-resolved user to protected handlers.
- src/index.js: PATCH /api/profile updates users with WHERE id=? bound to user.id; request-body userId is not used.
- src/index.js: notification list and unread count filter by user.id; single-read lookup/update filters by both notification ID and user.id; mark-all filters by user.id.
- src/koin-engine.js: /api/koin/account aggregates rounds with WHERE user_id=? bound to user.id; round list and ledger queries use the same owner filter; round detail filters by both round ID and user.id.
- src/ui.js: Member statistics are computed from state.koinRounds; loadMemberKoinData() fills that state from /api/koin/rounds?status=all. Therefore the statistics isolation boundary is the server-scoped round-list API, not a separate stats endpoint.

## Production D1 read-only availability
- Current applied migrations: latest 0028_winrate_multiplier_contract.sql (28 migrations).
- Active Owner users: 0; owner_guard rows: 0; active Member users: 3.
- user_notifications: 0 rows / 0 distinct notification accounts.
- Koin accounts: 0; Koin rounds: 0; Koin ledger rows: 0.
- SQL metadata: rows_written=0; changed_db=false.
- Production A/B empirical testing is unavailable because there are no notification or Koin operational records. No user rows, names, phone numbers, emails, or session tokens were selected.

## Regression changes in this run
- Added tests/gate0-account-ab-isolation.test.mjs:
  - two independent Member session cookies mapped to synthetic Member A/B identities;
  - profile mutation with spoofed body userId proves only the session owner is updated and audited;
  - notification list/unread count isolation for A/B;
  - cross-account notification ID read attempt returns 404;
  - mark-all-read for A does not mutate B;
  - static contract asserts Member statistics use the server-scoped round list and account aggregate.
- Extended tests/koin-engine-d1.integration.test.mjs:
  - A/B round list isolation;
  - A/B account statistics isolation before and after independent settlements;
  - A/B ledger list isolation and cross-account round-reference exclusion.
- No runtime source or migration changed.

## Test status
- GitHub Actions Biner CI #1535 / run 50021982328: SUCCESS on exact test commit 6afe4d754034a8862c3c3a2d6ca569acf9f3fc6f.
- npm run check: PASS.
- npm test: 350 PASS, 0 FAIL, 0 skipped, 0 TODO.
- Full local D1 migration step: PASS; production deploy job: SKIPPED.
- The three new A/B test cases and extended Koin D1 integration test all passed.

## Production boundary
No public/auth source, production Worker deployment/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. All SQL was SELECT-only; rows_written=0; changed_db=false. No deployment or migration was run.
