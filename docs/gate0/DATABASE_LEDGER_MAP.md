

## Run 330 — production D1 exact recheck — 2026-12-19T11:35:28+07:00

- Production D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 active Admin, 4 active Members, 0 Owner. `owner_guard` 0; `koin_accounts` 0; `koin_admin_operations` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0.
- `koin_policy_control` has one row and is not paused. Current production stake trigger remains 100–100,000 Koin; payout trigger accepts 85–95% profit and 1.85x–1.95x total multiplier; round trigger is PROBABILITY-only. Batch table still has only no-delete guard, not 0033 insert/update retirement guards.
- Migrations 0031/0032/0033 exist in main but are not applied to production. All SQL in this run was read-only: `rows_written=0`; `changed_db=false`.
## Run 329 production D1 schema and ledger parity

- Live database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 24 tables; applied migration head **0028**.
- SELECT-only row counts: Koin accounts 0; Admin Koin operations 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; Owner guard 0. D1 Studio metadata `rows_written=0`; no write operation was sent.
- Live payout settlement trigger accepts profit 85–95 and total multiplier 18500–19500 bp, matching the current 19 December authority.
- Live stake trigger still caps at 10,000,000 cents (100,000 Koin); migration 0032's 5,000,000-cent (50,000 Koin) cap is not applied.
- Live policy/round triggers reject BATCH_QUOTA, but migration 0033's retired batch INSERT/UPDATE triggers are not applied. The legacy batch table remains mutable at the D1 boundary.
- Migration 0031 Global 50.00% seed, 0032 stake cap, and 0033 batch retirement remain production release blockers. No migration or data mutation was performed.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current D1 contract reconciliation — Run 327 (2026-12-19T09:29:14+07:00)

**Current product contract:** profit component 0.85–0.95; total return 1.85x–1.95x including stake; PROBABILITY only; BATCH_QUOTA retired; initial Global Winrate 50.00%; new-round stake 100.00–50,000.00 Koin; non-cash/no IDR valuation. The 0.89–0.95 value in the 11 December ZIP is superseded by BOS's 19 December correction. See `../BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md`.

Migration chronology: migration 0029 does not seed Global Winrate; migration 0031 is the approved 50.00% seed and is not applied in production.

Production D1 read-only state:
- Applied migration head: 0028; migrations 0031 (Global 50% seed), 0032 (50,000 cap) and 0033 (batch retirement) are not applied.
- Users=5; owner_guard=0; Koin accounts/ledger/rounds/policy versions/policy audit/Admin operations=0.
- Payout trigger 85–95 / 18500–19500 bp matches current product contract.
- Batch rejection matches the approved PROBABILITY-only contract.
- Stake trigger 100–100,000 Koin does not match the approved 50,000 maximum; migration 0032 is not live.
- Legacy wallet/deposit/withdrawal/exchange tables remain historical and are not the Koin balance or valuation source. No 1 Koin=Rp100 conversion is part of the current product.
- SELECT metadata: rows_written=0; changed_db=false.

The source/database product mismatch is narrower than older entries below describe: payout and batch mode are aligned at the product level; production stake cap, migration parity, Owner readiness and live Koin transaction acceptance remain open. All older run entries below are historical evidence.

Evidence: `evidence/run327-bos-payout-correction-and-stale-pr-retirement-20261219.md`.

---

## Run 304 — production D1 schema and ledger revalidation (2026-12-18)

Production D1 `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`) has 28 applied migrations through `0028_winrate_multiplier_contract.sql`. Main migrations 0031–0033 are not applied.

SELECT-only aggregate counts: users=5 (admin=1, user=4, owner=0); owner_guard=0; wallets=18; legacy ledger=0; deposits=0; withdrawals=0; exchange trades=0; auth identities=4; notifications=0; audit logs=12; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions/audit/batches/admin operations=0.

Trigger contract:
- `koin_policy_config_only_winrate` rejects BATCH_QUOTA.
- `koin_round_probability_only` rejects non-PROBABILITY and batch identifiers.
- `koin_round_validate_settlement` enforces win-profit 85–95 and total multiplier 1.85x–1.95x.
- `koin_round_validate_stake_bounds` enforces 100–100,000 Koin.

The active ZIP requires BATCH_QUOTA and profit factor 0.89–0.95. It explicitly leaves nominal minimum/maximum unknown. Current production schema is therefore not contract-conformant. Materialized `koin_accounts` balances and immutable `koin_ledger` event triggers exist, but there are no production Koin rows to exercise atomic reservation/settlement/recovery.

All SQL was SELECT-only; metadata reports `rows_written=0`, `changed_db=false`.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — scheduled recovery cadence verified

Cloudflare's deployed Worker diagram confirms Cron `* * * * *` (every minute). The active `scheduled()` handler calls `settleDueRounds(env)` inside `ctx.waitUntil` and logs failures; due RUNNING rounds are therefore retried on the next scheduled invocation. Member GET account/rounds/ledger handlers also invoke settlement. This verifies backend recovery cadence, but Member UI still has no Koin GET calls, so client refresh/reconnect does not restore the displayed account/round/ledger state.

---

## Run 282 — trigger-backed balance, reservation and settlement mapping

The active Worker v89 source map and production `sqlite_master` schema/trigger catalog establish the following implementation design (production Koin tables currently contain zero rows, so live transaction behavior is not exercised):

- **Balance source:** `koin_accounts.available_cents` and `reserved_cents` are materialized integer-cent balances. `koin_ledger` is the immutable event/audit stream with deltas and after-balances; it is not the current balance aggregation source.
- **Provisioning:** `POST /api/admin/koin/accounts/:userId/provision` inserts `koin_admin_operations`. `koin_admin_operation_apply` creates the account and a `PROVISION` ledger event. `UNIQUE(actor_user_id,idempotency_key)` prevents duplicate admin provisioning requests.
- **Round reservation:** `POST /api/koin/rounds` requires `Idempotency-Key`; `UNIQUE(user_id,idempotency_key)` returns the existing round for an identical retry and rejects a different payload. The insert fires `koin_round_validate_reservation` then `koin_round_reserve_stake` in the same D1 statement: available decreases, reserved increases, and `ROUND_RESERVED` ledger event is written.
- **Settlement:** `settleDueRounds` conditionally updates due `RUNNING` rounds to `SETTLED`. `koin_round_validate_settlement` checks the planned outcome, due time, reserved stake and policy snapshot; `koin_round_apply_settlement` releases the reserved stake, credits `total_payout_cents` only for MENANG, credits zero for KALAH, and writes `ROUND_SETTLED_WIN/LOSS`. The conditional state transition and unique ledger idempotency key prevent double settlement.
- **Policy snapshot:** `policy_snapshot_json` is stored on round creation and `koin_policy_snapshot_immutable` prevents later modification. `planned_outcome` is chosen server-side from the resolved policy at round creation; terminal outcome values are MENANG/KALAH, with round status RUNNING/SETTLED.
- **Retry/recovery:** `settleDueRounds` is called by Member GET account/rounds/ledger handlers and by the Worker scheduled handler. The active Member UI does not call those Koin GET endpoints, and the exact deployed cron schedule is BELUM DIKETAHUI from current script settings; refresh/reconnect settlement through the Member UI is therefore not demonstrated.
- **Atomicity:** account/ledger side effects are D1 triggers on the same insert/update statement; source-level design is atomic. Local SQLite D1 integration CI passes, but production has no account/round/ledger rows to exercise it.
- **Current constraints needing review:** reservation trigger enforces 100.00–100,000.00 Koin; active ZIP does not state an explicit stake range in the reviewed active files, so accepted min/max is BELUM DIKETAHUI. Batch tables currently constrain batch_size 2–10,000; active ZIP does not define that range, so this is also BELUM DIKETAHUI.
- **Production data:** Owner=0, owner_guard=0, Koin accounts/ledger/rounds/policies/batches/audit/admin operations=0; legacy wallets=18. No SELECT changed data (`rows_written=0`, `changed_db=false`).

The design is present, but the current Worker/schema are not v1.1-conformant: BATCH_QUOTA is blocked by triggers and the payout range remains 85–95% / 1.85x–1.95x instead of 89–95% / 1.89x–1.95x.

---

## Run 282 — live production D1 schema and row-count refresh

- Applied migrations: 28, latest `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Current D1 has 24 application tables plus internal `_cf_KV`; Koin tables are present.
- Read-only counts: Owner 0; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_batches` 0; `koin_policy_audit` 0; `koin_admin_operations` 0; legacy `wallets` 18.
- Trigger inspection confirms `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. Settlement constraints remain 85–95% profit / 1.85x–1.95x. Production symbol CHECK still uses legacy `.vxc` values; migration 0030 is not applied.
- All statements were SELECT/catalog reads: `rows_written=0`; `changed_db=false`. No schema/data changes.

---

## Run 277 — fresh production D1 catalog and Koin row counts

- Read-only D1 Studio catalog returns 24 application tables including `d1_migrations`; Cloudflare list metadata reports `num_tables=0` while database detail reports 24. SQL catalog confirms the schema, so the API metadata disagreement is recorded as a provider inconsistency.
- 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`; main migrations 0029 and 0030 are not applied.
- Aggregate counts: `owner` users 0; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_batches` 0; `koin_policy_audit` 0; `koin_admin_operations` 0. Legacy `wallets` has 18 rows; legacy ledger/deposit/withdrawal/exchange counts are 0.
- `koin_policy_config_only_winrate` and `koin_round_probability_only` block BATCH_QUOTA at the trigger layer. Settlement constraints permit 85–95% profit, not the active ZIP's 89–95% payout factor. The current symbol CHECK uses `.vxc` symbols; migration 0030 adds canonical visual-only symbols but is unapplied.
- All statements were SELECT/catalog only; `rows_written=0`, `changed_db=false`. No production data or schema changed.
- Full evidence: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

## Run 11 — fresh production D1 schema snapshot — 2026-12-12T00:35:34.387+07:00

- Cloudflare D1 Studio read-only inventory reconfirmed database biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB.
- Current table set (19 total): audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests.
- Fresh SELECT from d1_migrations returned latest applied migration 0022_dipay_qris_invoices.sql at 2026-12-09 03:28:10; the applied count remains 22. D1 Studio query metadata: rowsRead=5, rowsWritten=0. No DDL/DML, migration, seed, provisioning or restore was executed.
- This current inventory still contains no Koin wallet, Koin ledger, round, round-event, reservation, policy, batch or outcome table. Production Koin balance/ledger semantics therefore remain NOT IMPLEMENTED / BELUM DIKETAHUI; the legacy asset wallet is not evidence of a Koin ledger.
- rows_written=0; changed_db=false. Production D1 data and schema were not changed.

---

## Current execution refresh — 2026-12-11

- Production D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, has 22 applied migrations through `0022_trade_open_rate_limit.sql`. D1 Studio reports 19 tables (18 application tables plus `d1_migrations`): `users`, `sessions`, `auth_identities`, `wallets`, `ledger`, `positions`, `idempotency_requests`, `owner_guard`, `system_control`, `user_notifications`, `audit_logs`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `trade_open_rate_limits`, `auth_attempts`, `invite_codes`, `mou_documents`, and migration metadata.
- Current read-only counts: 4 users (1 Admin, 3 Member), 3 sessions, 18 wallet rows (3 each for BNB/BTC/ETH/IDR/PAXG/USDT), zero aggregate available/locked units, zero ledger rows, zero positions, zero deposit/withdrawal/exchange rows, zero idempotency requests, zero notifications, and zero `owner_guard` rows. No PII or balance detail was emitted.
- Legacy wallet balance is materialized in `wallets.available_units/locked_units`; `ledger` is the append-only event trail. The app's legacy unit constant is 100,000,000 (8-decimal asset scaling), not the Koin integer-cent unit required by the package. Ledger update/delete guards and related integrity triggers are present. No Koin account, Koin ledger, reservation, round, policy, or batch table exists in production.
- Legacy idempotency uses a request record keyed by owner/operation/key and a request hash; PROCESSING/COMPLETED states exist. No Koin restart/reconciliation state exists. Legacy trade positions/locks are not reusable as Koin round reservations without a separately approved design.
- Current D1 Time Travel bookmark was read successfully: `000001b9-8d1c-4a8e-93f0-6b1e2a4c0f71` at `2026-12-11T09:37:05Z`. Restore capability is exposed by the existing Cloudflare D1 Time Travel API; no production restore was executed. PR #32 CI #426 passed local migration + export/restore into isolated SQLite: 19 tables, 22 migrations, 0 foreign-key violations.
- Every production database operation in this run was SELECT-only: `rows_written=0`, `changed_db=false`.


---

# Database and Ledger Map

**Database:** D1 `biner-db`  
**UUID:** `25ca82bc-ff0a-48ef-8a53-71cfa9832485`  
**Mode:** production SELECT-only inspection. No DDL/DML/migrations.

## Actual schema inventory

The inspected `sqlite_master` inventory includes the legacy application tables:

- `users`
- `sessions`
- `auth_identities`
- `auth_attempts`
- `wallets`
- `ledger`
- `idempotency_requests`
- `positions`
- `trade_open_rate_limits`
- `deposit_requests`
- `withdrawal_requests`
- `exchange_trades`
- `user_notifications`
- `audit_logs`
- `system_control`
- `owner_guard`
- `invite_codes`
- `mou_documents`
- plus D1/internal tables `d1_migrations`, `sqlite_sequence` and `_cf_KV`.

No Koin-specific accounts, Koin balances, round/round-event, round reservation, round settlement or winrate-policy tables were identified in the current schema.

## Applied migrations

22 rows were returned from `d1_migrations`:
`0001_initial.sql`, `0002_idempotency.sql`, `0003_whatsapp_auth.sql`, `0004_idr_deposit_proof_trade_settlement.sql`, `0005_system_control.sql`, `0006_account_review_audit_immutability.sql`, `0007_invite_codes.sql`, `0008_trade_contract.sql`, `0009_audit_entity_lookup.sql`, `0010_align_user_wallets_with_shariaearn.sql`, `0011_user_notifications.sql`, `0012_trade_open_rate_limit.sql`, `0013_withdrawal_payout_proof.sql`, `0014_invitation_whitelist.sql`, `0015_transaction_notifications.sql`, `0016_exchange_notifications.sql`, `0017_biner_invitation_whitelist.sql`, `0018_mou_digital_signature.sql`, `0019_mou_investor_fields_signature_image.sql`, `0020_trade_balance_snapshot.sql`, `0021_google_auth_identities.sql`, `0022_dipay_qris_invoices.sql`.

## Read-only operational snapshot

| Query | Result |
|---|---:|
| Users | 1 Admin ACTIVE; 3 Users ACTIVE; no Owner |
| Wallet rows | 18 |
| Wallet asset groups | BTC, ETH, HT, IDR, TEST, USDT (3 each) |
| Wallet available aggregate | 0 units for every listed asset |
| Wallet locked aggregate | 0 units for every listed asset |
| Ledger rows | 0 |
| Positions rows | 0 |
| Deposit requests | 0 |
| Withdrawal requests | 0 |
| Exchange trades | 0 |
| User notifications | 0 |
| Owner guard rows | 0 |
| Applied migrations | 22 |
| Database size | 319,488 bytes |

Every D1 statement in this audit used SELECT. Each returned `rows_written=0`, `changes=0`, `changed_db=false`. No production data was changed.

## Legacy balance and ledger model

- `wallets` stores materialized per-user/per-asset available and locked units; source reads this table for the legacy wallet API.
- `ledger` records balance deltas, event type, asset, reference and idempotency key.
- Migration 0001 creates `ledger_no_update` and `ledger_no_delete` triggers, making ledger rows immutable in the legacy model.
- `idempotency_requests` stores processing/completed request state and response replay metadata.
- Owner wallet view compares materialized wallet totals with aggregated ledger deltas.
- Current production wallets are zero and ledger has no rows. This proves no current balance data to migrate from those tables, but it does not establish a future Koin balance model.
- Legacy code uses asset-specific unit formatters and an asset `UNIT`; Koin denomination/cents scale is BELUM DIKETAHUI. Do not map old USDT/IDR units to Koin by assumption.

## Legacy reservation/debit/settlement semantics (source facts)

- Legacy trading open computes margin from a live market quote, debits available USDT, increases locked USDT, inserts a `positions` row and a ledger entry in a D1 batch. The open request uses idempotency and a per-user rate limit.
- User close endpoint currently returns 403 `ADMIN_SETTLEMENT_REQUIRED`; legacy Admin settlement manually sets profit/loss and closes OPEN position.
- Legacy Admin settlement validates locked margin and available balance, then updates position, wallet, ledger, notification, idempotency response and audit in a batch.
- Legacy deposit approval, withdrawal hold/release/settlement, and exchange similarly mutate legacy wallet and ledger.
- These semantics are economically denominated asset/currency operations and must not be repurposed for the Koin closed-loop game.

## Koin mapping — unresolved

| Question | Finding |
|---|---|
| Koin balance source (materialized vs ledger aggregate) | BELUM DIKETAHUI; no Koin schema/API exists. |
| Koin denomination / 2-decimal storage unit | BELUM DIKETAHUI; package rule exists, implementation absent. |
| Koin reservation/lock semantics | BELUM DIKETAHUI; no round reservation table/logic. |
| Atomic round creation + reserve | BELUM DIKETAHUI; no Koin round endpoint. |
| Double round creation / replay behavior | BELUM DIKETAHUI; generic idempotency exists but no Koin operation. |
| Recovery after Worker restart/disconnect | BELUM DIKETAHUI for Koin state. |
| Active/completed round invariant | BELUM DIKETAHUI in executable Koin persistence. |
| Double settlement protection | BELUM DIKETAHUI for Koin; generic legacy settlement idempotency does not prove it. |
| Restore after refresh/reconnect | BELUM DIKETAHUI; no persisted Koin round query exists. |
| Data migration/source mapping | BELUM DIKETAHUI; no migration approved at Gate 0. |

## Decision boundary

Do not run `npm run db:remote`, migrations, DML, provisioning, manual wallet adjustment or production round tests during Gate 0. Existing D1 production snapshot remains unchanged.

## Refresh verification — 2026-12-11T03:32:41.735+07:00

Fresh production D1 SELECT-only checks were repeated against UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

| Query/result | Current result |
|---|---|
| Cloudflare database metadata | biner-db, version production, 319,488 bytes, 19 reported tables |
| sqlite_master object count | 21 tables, 46 indexes, 15 triggers (table objects include D1/internal entries) |
| d1_migrations | 22 applied rows, latest 0022_dipay_qris_invoices.sql |
| Users by role/status | 1 admin/ACTIVE; 3 user/ACTIVE; no Owner row |
| Wallets | 18 rows; BTC, ETH, HT, IDR, TEST, USDT (3 each); all available/locked aggregates = 0 |
| Ledger / positions / deposit requests / withdrawal requests / exchange trades / notifications | 0 rows in each table |
| owner_guard | 0 rows |
| Koin/round/winrate/policy table-name scan | 0 matching tables |

The sqlite_master inventory query returned rows_read=164, rows_written=0, changes=0, changed_db=false; all follow-up aggregate SELECTs likewise returned rows_written=0 and changed_db=false. No SQL other than SELECT was executed.

The 18 wallet rows are legacy asset wallet records, not Koin. No Koin balance source, unit scale, reservation, round state, policy snapshot, or settlement persistence can be derived from this schema. The prior Koin mapping remains BELUM DIKETAHUI and the Gate 0 decision remains NO-GO.

## Fresh production snapshot — 2026-12-11T04:23:36+07:00

Cloudflare D1 metadata and SELECT-only checks were repeated against database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

| Evidence | Result |
|---|---|
| Database identity | `biner-db`, version `production` |
| Cloudflare metadata table count | 19 |
| Database size | 319,488 bytes |
| `sqlite_master` objects | 21 tables, 46 indexes, 15 triggers |
| `d1_migrations` | 22 applied; latest `0022_dipay_qris_invoices.sql` |
| Users | 4 total: 1 Admin ACTIVE, 3 User ACTIVE, 0 Owner |
| `owner_guard` | 0 rows |
| Wallets | 18 rows: BTC, ETH, HT, IDR, TEST, USDT (3 each); every available/locked aggregate is 0 |
| Ledger / positions / deposits / withdrawals / exchange trades / notifications | 0 rows in each |
| Koin/round/winrate/policy/batch name scan | 0 matching schema objects |

The 21 `sqlite_master` table objects comprise the 18 application tables, `d1_migrations`, and SQLite/Cloudflare internal tables `sqlite_sequence` and `_cf_KV`. Cloudflare's database metadata reports 19 tables. These are different inventory surfaces and are recorded separately rather than conflated.

Every successful statement was a `SELECT`. D1 query metadata consistently reported `rows_written=0`, `changes=0`, `changed_db=false`, and `size_after=319488`. No DDL, DML, migration, backup export, restore, or provisioning operation was run. No Koin balance, Koin unit scale, round reservation, round settlement, or policy snapshot can be derived from the existing legacy schema.


## Fresh D1 schema confirmation — 2026-12-11T06:24:41+07:00

- Cloudflare database metadata: production `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 tables, 319,488 bytes.
- Fresh sqlite_master inspection lists the legacy application tables: users, sessions, auth_identities, wallets, ledger, idempotency_requests, deposit_requests, withdrawal_requests, exchange_trades, positions, user_notifications, audit_logs, auth_attempts, invite_codes, owner_guard, system_control, trade_open_rate_limits, mou_documents, d1_migrations; plus internal `_cf_KV` and `sqlite_sequence`.
- `d1_migrations`: 22 applied records, latest `0022_dipay_qris_invoices.sql`.
- No coin/round/winrate/policy/batch table exists. Fresh counts: Owner users 0, owner_guard rows 0, notification rows 0; system pause is off.
- Every query was SELECT-only; all successful query metadata reports `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration/export/restore was executed.
- Current schema is legacy economic-asset wallet/trading, not a Koin game data model. Koin balance units, reservation, settlement and recovery are not implemented in this schema.


## Fresh production D1 snapshot — 2026-12-11T07:28:58+07:00

Database identity: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB` points to this existing database.

Fresh SQL read-only inspection:
- 21 SQLite tables including internal `_cf_KV`, `d1_migrations`, and `sqlite_sequence`; 18 application tables.
- 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- A table-name search for `coin`, `round`, `winrate`, `policy`, or `batch` returned zero matches.
- 4 users total: 1 active Admin and 3 active Users; 0 active Owner accounts.
- `owner_guard`: 0 rows; active Worker settings contain no Owner username/password/bootstrap-key binding names.
- Wallets: 18 rows; aggregate available units = 0 and locked units = 0.
- Ledger, positions, deposits, withdrawals, exchange trades, notifications, MOU documents, and idempotency requests: 0 rows each.
- Sessions: 3 rows; no token or account-identifying data is included in this report.

All SQL statements were SELECT-only. Each successful query returned `rows_written=0`, `changes=0`, and `changed_db=false`. No DDL/DML, migration, seed, backup export, restore or provisioning was executed.

This snapshot confirms the legacy wallet/ledger schema exists but contains no current transactions and no Koin/round/winrate persistence model. The Koin balance source, Koin units/scaling, reservation semantics, settlement atomicity, and recovery behavior remain **BELUM DIKETAHUI** because the corresponding schema and endpoints do not exist.


## D1 recovery bookmark evidence — 2026-12-11T07:39:18+07:00

The existing `biner-db` uses D1 `version=production` and was created `2026-12-08T16:39:40.339Z`. Read-only Cloudflare Time Travel API returned a current bookmark and a historical bookmark for `2026-12-10T23:00:00Z`. Requests for timestamps before database creation returned Cloudflare internal error 7500; no inference about plan retention is made. The official Cloudflare documentation describes Time Travel retention as 7 days (Free) or 30 days (Paid), but the account plan is not verified. No restore/export was executed; restore drill remains untested.

## Fresh production D1 snapshot — 2026-12-11T08:31:36+07:00 (SELECT-only)

Cloudflare D1 metadata:
- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; version `production`; size 319,488 bytes.
- Applied migration count: 22, latest `0022_dipay_qris_invoices.sql`.
- `sqlite_master` counts: 21 table objects, 46 index objects, 15 trigger objects. Cloudflare database metadata reports `num_tables=19`; internal SQLite/D1 objects are included in the sqlite_master count.
- No table/index/trigger name for Koin, rounds, winrate policy, batch quota or immutable round snapshots was found in the schema inventory.

Aggregate row counts (no personal fields selected):
| Table | Rows |
|---|---:|
| users | 4 (1 active Admin, 3 active User, 0 Owner) |
| owner_guard | 0 |
| wallets | 18 |
| ledger | 0 |
| positions | 0 |
| deposit_requests | 0 |
| withdrawal_requests | 0 |
| exchange_trades | 0 |
| user_notifications | 0 |
| mou_documents | 0 |
| idempotency_requests | 0 |
| sessions | 3 |
| auth_identities | 3 |
| audit_logs | 10 |

Wallet aggregate: `available_units=0`, `locked_units=0`. `system_control.is_paused=0`.

Every successful query was SELECT-only and returned `rows_written=0`, `changes=0`, `changed_db=false`; file size remained 319,488 bytes. No production DDL/DML, migration, provisioning or ledger operation was run.

Interpretation unchanged: current production persistence is legacy multi-asset wallets/ledger/trading schema; Koin unit scale, Koin balance source, reservation semantics and Koin settlement cannot be inferred from these legacy tables.


## Production schema and aggregate recheck — 2026-12-11T11:29:29+07:00

Direct Cloudflare D1 SQL API inspection was read-only. Applied migrations remain 22, through 0022_dipay_qris_invoices.sql. The current schema has 18 application tables plus _cf_KV and d1_migrations; sqlite_master reports 46 indexes and 15 triggers. No Koin-specific table or column family for accounts, Koin ledger, reservations, rounds, policy versions, batch quotas, immutable snapshots or settlements was found.

Fresh aggregate counts (no PII selected):
- Users: 4 total, 1 ACTIVE Admin, 3 ACTIVE Users, 0 Owner.
- owner_guard: 0 rows.
- Wallets: 18 rows across BTC, ETH, HT, IDR, TEST and USDT (3 rows per asset); every asset aggregate has available=0 and locked=0.
- Ledger: 0; positions: 0; deposits: 0; withdrawals: 0; exchange trades: 0.
- Sessions: 3; auth identities: 3; audit logs: 10; notifications: 0.
- Legacy system_control: is_paused=0.

Each of the five fresh SELECT queries returned rows_written=0, changes=0, changed_db=false, and size_after=319488. No DDL, DML, migration, provisioning or restore was performed.

The D1 database-list response reports num_tables=0, inconsistent with the direct SQLite catalog. This API metadata discrepancy remains BELUM DIKETAHUI and is not used to infer the actual schema.


## Fresh read-only production D1 recheck — 2026-12-11T05:36:04.707Z (2026-12-11 12:36:04 Asia/Jakarta)

Cloudflare D1 SQL queries were SELECT-only and returned no PII values. Applied migrations remain 22 (IDs 1–22), ending `0022_dipay_qris_invoices.sql`. SQLite catalog lists 18 application tables plus `_cf_KV`, `d1_migrations` and `sqlite_sequence`. Aggregate results: users = 1 active Admin + 3 active Users, no Owner; `owner_guard` = 0; wallets = 18 rows (3 per BTC/ETH/HT/IDR/TEST/USDT), all available/locked totals zero; `ledger` = 0; `positions` = 0. Each successful query returned `rows_written=0`, `changes=0`, `changed_db=false`, and `size_after=319488`. No Koin-specific account, ledger, reservation, round, policy, batch, snapshot or settlement schema is present. No DDL/DML or production data mutation occurred.


## Actual balance, ledger, reservation and recovery semantics — 2026-12-11T05:45:21.054Z (2026-12-11 12:45:21 Asia/Jakarta)

### Source of balance and unit
- `wallets` is the materialized balance source: `(user_id,asset)` primary key with non-negative INTEGER `available_units` and `locked_units`. `walletRows()` reads this table directly; `GET /api/wallet` formats those values and then adds live fiat/market valuation for legacy assets.
- `ledger` is a separate immutable event journal: INTEGER `available_delta` / `locked_delta`, `UNIQUE(user_id,idempotency_key)`, plus reference and event type. SQLite triggers `ledger_no_update` and `ledger_no_delete` reject mutation. No trigger derives or updates `wallets` from `ledger`.
- Admin reconciliation query aggregates ledger deltas by user/asset and compares them with materialized wallet rows. Fresh SELECT-only check found 0 mismatches; all 18 wallet rows and all ledger rows currently zero. The 0 mismatch result is vacuous because ledger=0 and no transaction history exists.
- Legacy numeric scaling is `UNIT=100000000` (8 decimal places) via `parseUnits`/`formatUnits`; positions also store `entry_price`/`exit_price` as REAL. This is not the final Koin two-decimal integer-cent contract.

### Reservation/debit and settlement
- There is no separate reservation table. Legacy `POST /api/trading/open` locks margin by one D1 batch: wallet `available_units -= margin`, `locked_units += margin`; inserts `positions.status='OPEN'`; appends `TRADE_MARGIN_LOCK` ledger delta; records notification, audit and idempotency response.
- Legacy Admin settlement uses another D1 batch: changes position OPEN→CLOSED, moves locked margin out, credits `margin + Admin-supplied pnl`, appends `TRADE_SETTLEMENT` ledger row, notification, audit and completed idempotency response. This is manual P/L settlement, not Koin MENANG/KALAH outcome or Admin Winrate.
- Position terminal schema only allows OPEN/CLOSED; no Koin round states, immutable policy snapshot or terminal MENANG/KALAH result.

### Idempotency and recovery
- `idempotency_requests` primary key `(user_id,operation,idempotency_key)`, request hash, status only PROCESSING/COMPLETED, response JSON and timestamps. Duplicate same payload replays COMPLETED response; changed payload returns 409; PROCESSING returns 409 `IDEMPOTENCY_IN_PROGRESS`.
- Normal caught errors release PROCESSING rows; successful D1 batch marks them COMPLETED. If the Worker terminates after the PROCESSING insert but before cleanup/commit, there is no lease, expiry, heartbeat, reconciliation state or automatic recovery endpoint; a retry remains 409 until manual repair. Current table count is 0, so no stuck row exists now.
- D1 `batch()` is atomic: Cloudflare documentation states statements run in order in one SQLite transaction and all changes roll back if a statement fails. This protects multi-write wallet/ledger/position consistency inside the batch; it does not resolve an orphaned PROCESSING row created before the batch or a timeout after commit. See https://developers.cloudflare.com/d1/worker-api/d1-database/ and https://developers.cloudflare.com/d1/best-practices/retry-queries/.
- Fresh production counts: sessions=3; idempotency_requests=0; deposits=0; withdrawals=0; exchanges=0; notifications=0; MOU=0; auth_attempts=0; trade_open_rate_limits=0; positions=0; ledger=0; reconciliation mismatches=0. Every query SELECT-only, rows_written=0, changed_db=false.

### Koin implications
Current schema cannot be treated as the final Koin ledger/reservation model: it has asset wallets, 8-decimal units, legacy trade positions, manual P/L settlement and no round/policy/snapshot/recovery tables. No migration or production data change was performed.


## Fresh production D1 SELECT snapshot — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

Cloudflare D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, was queried directly. Inventory: 21 sqlite_master table objects; 18 application tables (`audit_logs`, `auth_attempts`, `auth_identities`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, `withdrawal_requests`) plus `_cf_KV`, `d1_migrations` and `sqlite_sequence`.

Applied migration history contains IDs 1–22, ending `0022_dipay_qris_invoices.sql`. Fresh aggregate SELECTs returned:
- `users=4`; roles/status: 1 active Admin, 3 active Users, no Owner.
- `wallets=18`; `ledger=0`; `positions=0`.
- `deposit_requests=0`; `withdrawal_requests=0`; `exchange_trades=0`.
- `idempotency_requests=0`; `user_notifications=0`; `owner_guard=0`.

Every query reports `rows_written=0`, `changes=0`, `changed_db=false`, `size_after=319488`. No DDL/DML/migration was executed. D1 list endpoint `num_tables=0` disagrees with direct catalog inventory; meaning remains BELUM DIKETAHUI. Existing semantics remain: materialized `wallets`, separate immutable `ledger`, legacy 8-decimal units and `locked_units` reservation; no Koin-specific model.

## Fresh production D1 schema and row-count recheck — 2026-12-11T13:25:39.485+07:00

A new read-only `sqlite_master` query returned 19 table definitions: 18 application tables plus `d1_migrations`. A separate read-only migration query returned the complete applied sequence `0001_initial.sql` through `0022_dipay_qris_invoices.sql` (22 applied migrations).

The live schema confirms:
- `wallets` is a materialized legacy balance table with integer `available_units` and `locked_units`, keyed by `(user_id, asset)`.
- `ledger` stores integer `available_delta` / `locked_delta` and has `UNIQUE(user_id, idempotency_key)`.
- `idempotency_requests` uses `(user_id, operation, idempotency_key)` as its primary key and permits `PROCESSING` / `COMPLETED`.
- `positions` is the legacy LONG/SHORT model with `OPEN` / `CLOSED`, margin, entry/exit price and settlement fields.
- There is no dedicated Koin balance, Koin reservation, Koin round, policy snapshot, batch quota or Koin settlement table in the active production schema.

Non-PII aggregate SELECT returned: users 4; wallet rows 18; ledger rows 0; positions 0; deposits 0; withdrawals 0; exchange trades 0; notifications 0; Owner guard rows 0; MOU documents 0.

All production D1 queries in this recheck were SELECT-only. The schema and migration query each reported `rowsWritten=0`; the aggregate query reported `rowsWritten=0`. **`rows_written=0`; `changed_db=false`.** These findings describe the existing legacy schema only; final Koin balance source, unit scale, reservation/debit timing and recovery remain unimplemented / not established.


## Direct production catalog recheck — 2026-12-11T13:56:17+07:00

The Cloudflare D1 Query API executed only:
- `SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name`
- `SELECT name,applied_at FROM d1_migrations ORDER BY name`

The application schema has 18 tables: `audit_logs`, `auth_attempts`, `auth_identities`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, and `withdrawal_requests`; plus `d1_migrations`. Cloudflare internal `_cf_KV` was also visible in the catalog, separate from application-owned schema. The applied migration sequence is 22 entries from `0001_initial.sql` through `0022_dipay_qris_invoices.sql`.

Important live definitions reconfirmed:
- `wallets`: materialized integer `available_units` and `locked_units`, primary key `(user_id,asset)`.
- `ledger`: immutable integer `available_delta`/`locked_delta`, unique `(user_id,idempotency_key)`, with no-update/no-delete triggers.
- `idempotency_requests`: primary key `(user_id,operation,idempotency_key)`; status permits `PROCESSING` and `COMPLETED`.
- `positions`: legacy LONG/SHORT model, OPEN/CLOSED state, market price and manual settlement fields.
- No Koin balance/reservation/round/Admin policy/snapshot/quota/settlement table exists in production schema.

The catalog query metadata reported `rows_read=140`, `rows_written=0`, `changes=0`, `changed_db=false`, size unchanged at 319,488 bytes. The migration-list query read 22 rows and reported `rows_written=0`, `changes=0`, `changed_db=false`. No SELECT result contained user PII in the report. No DDL/DML ran.


## Read-only Time Travel bookmark availability — 2026-12-11T14:05:34+07:00

Cloudflare D1 API `GET /accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` returned a valid current bookmark for existing `biner-db`:
`000001a4-00000000-0000513e-55a68af5939d463ab988dde8d21846a1`.

Cloudflare's API specification exposes `POST .../time_travel/restore` with a bookmark or timestamp parameter. Neither that restore endpoint nor any production restore was called. A current bookmark and endpoint availability do not establish a verified recovery drill; production restore, point-in-time selection, replacement database behavior and post-restore application validation remain BELUM DIKETAHUI. Existing isolated SQLite export/restore evidence remains a local QA test only.


## Fresh production D1 read-only snapshot — 2026-12-11T14:25:56+07:00

Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; version `production`; reported size `319488` bytes. Cloudflare database metadata reports 19 user tables. `sqlite_master` returns 18 application tables plus `d1_migrations` and internal `_cf_KV`. Applied migration records remain 22, ending at `0022_dipay_qris_invoices.sql`.

### Aggregate records (no user identifiers or PII)
| Record set | Current count |
|---|---:|
| Users | 4: 1 active Admin, 3 active User, 0 Owner |
| Wallet rows | 18: three each for BTC, ETH, HT, IDR, TEST, USDT |
| Ledger | 0 |
| Positions | 0 |
| Deposit requests | 0 |
| Withdrawal requests | 0 |
| Exchange trades | 0 |
| Idempotency requests | 0 |
| User notifications | 0 |
| Owner guard | 0 |

All six legacy wallet assets have aggregate available and locked units equal to zero. The singleton legacy `system_control` row exists and `is_paused=0`.

### Confirmed unit and balance semantics from current main source
- `src/index.js` defines `UNIT=100000000`. Legacy non-IDR asset values are represented in 8-decimal integer units; IDR is parsed/stored as whole integer rupiah. This is not the final Koin two-decimal integer-cent model.
- `/api/wallet` reads `wallets.available_units` and `wallets.locked_units`; the materialized `wallets` row is the value returned to the Member UI.
- The `ledger` table stores integer available/locked deltas with a unique `(user_id,idempotency_key)`. Owner wallet reconciliation aggregates ledger deltas and compares them with materialized wallet values; this does not make the ledger the current API balance source.
- Existing legacy trading reservation moves USDT from available to locked and records corresponding ledger deltas in a D1 batch. This is legacy asset-wallet behavior, not an approved Koin reservation contract.
- Koin account/balance, reservation, Koin ledger, round, round-event, policy, batch-quota and snapshot tables remain absent. Koin scale, reservation atomicity, recovery and settlement are therefore not implemented in production.

Every successful SQL statement in this refresh was SELECT-only and returned `rows_written=0`, `changes=0`, `changed_db=false`. The failed compound SELECT returned an SQLite validation error before execution and was replaced by independent SELECTs. No DDL/DML/migration was executed.


## Production read-only recheck — 2026-12-11T15:32:13+07:00

The current `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` was queried using independent SELECT statements only.

| Read-only query | Result |
|---|---|
| `d1_migrations` | 22 applied; max id 22; latest `0022_dipay_qris_invoices.sql` |
| `users GROUP BY role` | admin 1; user 3; owner absent |
| `owner_guard` | 0 rows |
| `wallets` | 18 rows; 3 users; 6 assets; aggregate available_units 0; locked_units 0 |
| `ledger` | 0 rows |
| `positions` | 0 rows |
| `deposit_requests` | 0 rows |
| `withdrawal_requests` | 0 rows |
| `exchange_trades` | 0 rows |
| `idempotency_requests` | 0 rows |
| `user_notifications` | 0 rows |

All five successful query calls returned `rows_written=0`, `changes=0`, `changed_db=false`. No user-level or personal data was selected. These observations reconfirm the legacy production state; they do not create or imply a Koin balance model.

**Koin status remains VERIFIED ABSENT:** no Koin balance/ledger/reservation, round, policy, batch, snapshot, or settlement tables were found in the current production catalog. The legacy wallet/ledger units and semantics are not reusable as the final Koin cents contract without the post-Gate-0 architecture and migration work.


## Non-production migration collision — 2026-12-11T15:37:07+07:00

Repository branch inspection found three different, unmerged migration files all numbered `0023`:
- PR #33: `0023_koin_core.sql` (blob `f56bd11465e71bd69974c69dad7f8b539237c5d3`), Koin tables `koin_wallets`, `koin_ledger`, `koin_policy_versions`, `koin_policy_audit`, `koin_batches`, `koin_rounds`.
- PR #34: `0023_koin_engine.sql` (blob `15fd14f18059c40dbc26c82b421bc23d6a193d89`), Koin tables `koin_accounts`, `koin_policies`, `koin_policy_audit`, `koin_batches`, `koin_rounds`, `koin_ledger`.
- PR #35: `0023_koin_engine_winrate.sql` (blob `3c34e02fcd338e2c505d3e34cd9c9cb0ce82135d`), Koin tables `coin_accounts`, `coin_ledger`, `winrate_policy_versions`, `winrate_policy_audit`, `koin_batches`, `koin_rounds`, `coin_idempotency`.

These are mutually incompatible migration contracts and all branches are unmerged. The production D1 remains at 22 applied migrations with latest `0022_dipay_qris_invoices.sql`; no Koin table or migration 0023 exists in production. No migration was run against production. The conflict is a release blocker and must be resolved into one final migration sequence only after Gate 0 GO.

## Production D1 read-only reconciliation — 2026-12-11T17:29:07+07:00

- Rechecked Cloudflare D1 metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, file size `319488` bytes, metadata table count 19. Applied migration table confirms 22 migrations through `0022_dipay_qris_invoices.sql`.
- Current catalog names 18 application tables: `audit_logs`, `auth_attempts`, `auth_identities`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, `withdrawal_requests`; plus `d1_migrations`. Internal `_cf_KV` is visible in sqlite_master but is not an application table.
- Corrected current wallet asset inventory from direct SQL: BTC, ETH, HT, IDR, TEST and USDT, three rows per asset (18 total). Every group has aggregate `available_units=0` and `locked_units=0`. Older audit text listing BNB/PAXG is stale for this snapshot.
- Role/status aggregate: `admin / ACTIVE = 1`; `user / ACTIVE = 3`. `ledger=0`, `positions=0`, `deposit_requests=0`, `withdrawal_requests=0`, `exchange_trades=0`, `idempotency_requests=0`, `user_notifications=0`, `owner_guard=0`.
- Production schema still has legacy materialized `wallets.available_units/locked_units` plus append-only legacy `ledger`; the current legacy app unit constant is 1e8. No Koin wallet/account, Koin ledger, reservation, round, policy or batch table exists on production.
- Queries were individual SELECT statements only. All successful results reported `rows_written=0`, `changes=0`, `changed_db=false`; database size remained unchanged. No DDL/DML, migration, provisioning, backup restore or production mutation occurred.

 
## Run 6 live D1 and source-of-balance verification — 2026-12-11T19:29:18+07:00

Eight production SQL statements were executed through the D1 query API. Every statement was a single `SELECT`; every returned `rows_written=0`, `changes=0`, `changed_db=false`, and `size_after=319488`.

| Read-only query | Result |
|---|---|
| Migration history | 22 applied; latest `0022_dipay_qris_invoices.sql` |
| Account roles/status | 1 active Admin, 3 active Member; no Owner |
| `owner_guard` | 0 rows |
| Wallet aggregate | 18 rows across BTC/ETH/HT/IDR/TEST/USDT; available and locked totals are zero for every asset |
| Legacy ledger | 0 rows; available/locked delta aggregates zero |
| Koin/round/policy/batch/reservation table-name search | No matching table |
| Legacy positions/deposit/withdrawal/exchange/notifications/idempotency | 0 rows in each |
| `system_control` | `is_paused=0`, empty reason |

### Source semantics verified on current main

- `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: `UNIT = 100000000`; legacy wallet rows use 8-decimal base units.
- `walletRows(env,userId)` reads `wallets.available_units` and `wallets.locked_units` filtered by the authenticated `userId`. `GET /api/wallet` derives displayed balances from those materialized wallet rows, not by summing the ledger.
- `GET /api/transactions` reads ledger rows and deposit/withdrawal/exchange/position records separately, each scoped by the authenticated `user.id`, then combines them for history. This establishes the legacy displayed-balance source as `wallets`; the ledger is an event/history record. A non-zero ledger-to-wallet reconciliation cannot be empirically checked because all live wallet units and ledger rows are zero.
- Legacy idempotency uses `Idempotency-Key`, stores a request hash, replays completed responses, rejects changed payloads, and returns `IDEMPOTENCY_IN_PROGRESS` for an unfinished ticket. `runIdempotentBatch` uses D1 batch execution. This is evidence for the legacy transaction path only, not a Koin implementation.
- Current main has no Koin account, reservation, round, policy, batch or Koin-ledger schema. Koin cents/scaling and production balance semantics therefore remain **BELUM DIKETAHUI**.

Production D1 was not altered; no DDL, DML, migration, provisioning, balance, ledger, position or round mutation occurred.


## Run 7 fresh production D1 read-only snapshot — 2026-12-11T20:29:46+07:00

D1 Studio confirmed database biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, with 19 application tables. Seven successful SELECT steps returned:

- Applied migrations: 22; latest 0022_dipay_qris_invoices.sql.
- Account aggregates: 1 active Admin and 3 active Member accounts; no PII returned.
- owner_guard: 0 rows.
- Legacy wallets: 18 rows; aggregate available_units=0, locked_units=0.
- Legacy ledger: 0 rows.
- Legacy positions: 0 rows.
- SQLite object-name scan using LIKE patterns for coin/koin/round/winrate/policy/batch/reservation returned 0 rows.
- GitHub main migration directory independently lists 0001_initial.sql through 0022_dipay_qris_invoices.sql; no migration 0023 is present on main.
- Every successful D1 query reported rows_written=0; changed_db=false. An initial exploratory query using unsupported SQLite REGEXP failed read-only and was replaced by the successful LIKE scan; it made no database change.
- Production still has no Koin account, Koin ledger, reservation, round, Winrate policy or batch persistence. No DDL/DML/migration/provisioning/restore was executed.



## Run 8 — production schema and legacy ledger refresh (2026-12-11T14:32:29.338Z)

D1 Studio's read-only catalog and aggregate checks reconfirm the current production model:

- `d1_migrations` contains 22 applied migrations through `0022_dipay_qris_invoices.sql`.
- `sqlite_master` returns 20 table objects including Cloudflare internal `_cf_KV`; the D1 Studio application table list has 19 entries including migration metadata (18 application tables).
- `users.role` is constrained to `user`, `admin`, or `owner`; aggregate count is 1 Admin and 3 User, with no Owner.
- `wallets` uses `(user_id, asset)` as primary key and materialized integer `available_units` and `locked_units` columns. It is the legacy available/locked balance source; units are the existing 10^8 scale, not the final Koin cents model.
- `ledger` is a separate legacy event table with `available_delta`, `locked_delta`, `event_type`, references, and unique `(user_id,idempotency_key)`. Current row count is zero.
- Current aggregate counts: 18 wallet rows; 0 ledger rows; 0 positions; 0 deposits; 0 withdrawals; 0 exchange trades; 0 idempotency requests; 0 notifications; one `system_control` row with pause off; 0 `owner_guard` rows.
- No Koin account/balance, Koin ledger, reservation, round, policy, batch, immutable snapshot or outcome table is present on main/production.
- Sixteen SELECT-only statements were run through D1 Studio across the two read-only snapshots. Each successful statement reports `rowsWritten=0`; no DDL/DML/migration/provisioning/restore was attempted, and no database mutation occurred.

The schema above is legacy inventory only. It does not authorize mapping legacy USDT/IDR wallets or economic trading positions into the final closed-loop non-cash Koin system.



### Legacy trade reservation/settlement semantics — main source only
Source review of `src/index.js:1398-1495` and the Admin settlement handler around `1630-1745` confirms the existing economic-trading model:
- `POST /api/trading/open` reads the authenticated session user, checks a USDT wallet row and available units, then uses a D1 batch to decrement `wallets.available_units`, increment `wallets.locked_units`, insert an open `positions` row, append a `TRADE_OPEN` ledger event, and store idempotency/rate-limit records.
- `POST /api/admin/trades/:id/settle` is an Admin-only manual settlement path. It reads the position's locked margin and Admin-supplied `pnlUnits`, then atomically releases locked units, credits the return/PnL to the legacy USDT wallet, updates the position, appends a `TRADE_SETTLEMENT` ledger event, records audit/notification and completes idempotency.
- This is a materialized wallet + event ledger + locked-margin position model for economic USDT trading. It is not the final closed-loop Koin model and must not be reused as the Koin outcome or payout engine.
- Legacy deposit/withdrawal/exchange handlers remain in source. No production POST, settlement, debit, credit or reservation was executed during this audit.



### Local export/restore verification (PR #32 CI #426)
The existing CI job ran `npx wrangler d1 export biner-db --local --output /tmp/biner-local-d1.sql`, restored the SQL into an isolated in-memory SQLite database, asserted all expected tables and 22 migration records, and ran `PRAGMA foreign_key_check`. Result: **19 tables, 22 migrations, 0 foreign-key violations**. This validates the local migration/export/restore procedure only; it does not contain production rows or prove a remote production-data restore. The current production Time Travel bookmark is separately recorded in GATE0_BASELINE.md; remote restore remains intentionally unexecuted.

## Run 9 — production D1 snapshot (2026-12-11T22:30:32+07:00)

Read-only Cloudflare D1 API queries against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:

- Metadata: 19 tables; 22 applied migrations; latest `0022_dipay_qris_invoices.sql`; database size 319,488 bytes.
- Aggregate counts: `users=4`, `wallets=18`, `ledger=0`, `positions=0`, `owner_guard=0`, `sessions=3`.
- Direct SELECT probes for `koin_wallets`, `koin_ledger`, `koin_rounds`, `koin_winrate_policies`, `koin_policy_audit`, and `koin_policy_batches` returned SQLite `no such table`. No production Koin schema exists.
- The live schema still contains legacy materialized `wallets`, append-only `ledger`, `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, and legacy notification triggers. These are not the approved closed-loop Koin ledger.
- Successful query metadata: `rows_written=0`, `changes=0`, `changed_db=false`. Database size remained 319,488 bytes.
- No DDL, DML, migration, seed, provisioning, export, or restore was executed.

## Run 9 supplemental read-only verification (2026-12-11T22:31:20+07:00)

- Wallet aggregate by asset: BTC, ETH, HT, IDR, TEST, USDT each have 3 rows; every asset has `SUM(available_units)=0` and `SUM(locked_units)=0`.
- User role aggregate: 1 ACTIVE Admin, 3 ACTIVE Member users; no Owner role.
- Legacy `deposit_requests`, `withdrawal_requests`, `exchange_trades`, and `user_notifications` each have 0 rows.
- Cloudflare D1 Time Travel bookmark endpoint returned a current bookmark: `000001d5-00000000-0000513e-c73dad76b397b596f0e4c5c1af4662d6`. This proves a bookmark is available, not that a restore has been exercised.
- All SQL operations in this supplemental check were SELECT; query metadata reports `rows_written=0`, `changed_db=false`, and unchanged size 319,488 bytes. No restore was invoked.

## Run 10 — current D1 schema and aggregate refresh (read-only)

Capture: 2026-12-11T16:23:50Z–2026-12-11T16:25:35.666Z (UTC; 23:23:50–23:25:35.666+07:00).

- Cloudflare D1 metadata still reports biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, production version, 19 tables and 319,488 bytes.
- Applied migration ledger contains 22 migrations, from 0001_initial.sql through 0022_dipay_qris_invoices.sql; no 0023 is applied.
- Live table inventory: audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests. No Koin wallet, Koin ledger, round, policy, batch or round-event table exists.
- Fresh sqlite_master SELECT reconfirmed the legacy schema:
  - users: identity/email/display name/password hash, role constrained to user/admin/owner, status constrained to ACTIVE/FROZEN/CLOSED, profile/phone/verification fields.
  - wallets: materialized per-user/per-asset available_units and locked_units, integer units, primary key (user_id, asset).
  - ledger: per-user/per-asset integer available/locked deltas, reference fields, unique (user_id, idempotency_key).
  - positions: LONG/SHORT economic-asset position, integer margin/quantity, leverage, entry/exit price, P/L, OPEN/CLOSED state and Admin settlement metadata.
  - sessions: token hash, user ID and expiry; auth_identities: provider subject linked to user; owner_guard: singleton Owner user reference.
- Fresh aggregates: 1 ACTIVE Admin, 3 ACTIVE Member users; 18 wallet rows; 3 sessions; 0 Owner guard rows; 0 legacy ledger rows; 0 positions; 0 deposit requests; 0 withdrawal requests; 0 exchange trades; 0 user notifications. All six wallet assets (BTC, ETH, HT, IDR, TEST, USDT) have zero available and locked aggregates.
- Current D1 Time Travel bookmark is readable: 000001d7-00000000-0000513e-0dd6dbf0055f00700f7ae12d9d9adb81. Bookmark availability is not restore verification; no restore was invoked.
- Every D1 query in this run was a single SELECT. Query metadata reports rowsWritten=0; no DDL/DML/migration/seed/provisioning/restore was executed. Record rows_written=0, changed_db=false.


## Run 12 — current production D1 read-only recheck — 2026-12-12T01:29:35+07:00

- sqlite_master lists 19 application/migration tables: audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests. Cloudflare internal _cf_KV and SQLite sqlite_sequence are also present.
- Migration ledger: 22 rows, latest ID 22 / 0022_dipay_qris_invoices.sql, applied 2026-12-09 03:28:10.
- Aggregate-only counts: 1 ACTIVE Admin, 3 ACTIVE Member; owner_guard=0; legacy wallets 18; legacy ledger 0; positions 0; deposits 0; withdrawals 0; exchanges 0; notifications 0.
- No production table for Koin accounts, Koin ledger, reservations, rounds, winrate policy, batch quota, outcome or settlement exists. Candidate migration 0023 remains unmerged and is not production schema evidence.
- Three D1 Studio queries were SELECT-only. Each returned rows_written=0; changed_db=false. No migration, DDL/DML, balance, ledger, round, settlement or user write occurred.

## Run 13 — production D1 read-only snapshot (2026-12-12T02:26:50+07:00)

- Live D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` was queried using SELECT statements only. Application table count: 19. Latest applied migration row: ID 22, `0022_dipay_qris_invoices.sql` (applied 2026-12-09 03:28:10). The current table-name scan for coin/round/winrate/policy returned no matches.
- User aggregate: 1 ACTIVE `admin`, 3 ACTIVE `user`, no Owner role. `owner_guard` count: 0.
- Legacy `wallets`: 18 rows across BTC, ETH, HT, IDR, TEST and USDT (3 rows per asset); all available and locked aggregate units are zero. `ledger`, `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, and `user_notifications` each returned zero rows.
- Successful query metadata consistently reported `rows_written=0`, `changes=0`, `changed_db=false`; database size remained 319,488 bytes. A current D1 Time Travel bookmark is available, but no restore was executed. No DDL/DML, migration, provisioning, or production restore was performed.
- The 19-table/22-migration production schema still has no Koin account, Koin ledger, reservation, round, winrate-policy, batch, or settlement-recovery persistence.

## Run 15 — live production D1 schema and row-count refresh (2026-12-12T04:39:32+07:00)

Cloudflare D1 API was called using SELECT statements only against existing database `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`).

- `sqlite_master`: 19 application/migration tables plus Cloudflare internal `_cf_KV`; no Koin account, Koin ledger, reservation, round, policy, batch, outcome or recovery table.
- `d1_migrations`: 22 rows; latest `0022_dipay_qris_invoices.sql`, applied `2026-12-09 03:28:10`.
- Role aggregate: 1 ACTIVE `admin`, 3 ACTIVE `user`; `owner_guard` has 0 rows.
- Counts: `wallets=18`; `ledger=0`; `positions=0`; `deposit_requests=0`; `withdrawal_requests=0`; `exchange_trades=0`; `user_notifications=0`.
- Confirmed legacy model: `wallets.available_units` and `locked_units` are materialized integer fields keyed by `(user_id,asset)`; `ledger` stores integer available/locked deltas and unique `(user_id,idempotency_key)`. Production ledger is empty, so no live aggregate reconciliation sample exists.
- All successful queries report `rows_written=0`, `changes=0`, `changed_db=false`; database size remains 319,488 bytes. No DDL/DML, migration, provisioning, restore or seed was executed.
- Decision remains NO-GO for Koin schema/ledger/provisioning: actual production schema is legacy asset-wallet/trading only and cannot establish Koin source-of-truth or settlement semantics.


## Run 16 — production D1 schema and account-count refresh — 2026-12-12T05:27:01+07:00

- Re-read production D1 through the existing Worker binding UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; every statement was SELECT-only.
- Applied migration ledger remains 22 entries, latest `0022_dipay_qris_invoices.sql`. The live schema contains 19 application/migration tables plus Cloudflare's internal `_cf_KV`; no table name matched coin/koin, round, winrate, policy or batch.
- Aggregate counts: `users` grouped by role = 1 `admin`, 3 `user`; `owner_guard` = 0; `wallets` = 18; `ledger` = 0; `positions` = 0; `idempotency_requests` = 0; `user_notifications` = 0.
- Query metadata for all statements: `rows_written=0`, `changes=0`, `changed_db=false`. No personal records or account identifiers were read.
- Result: production still has no Koin account, round, winrate-policy or batch schema. Existing wallet/ledger structures remain legacy economic-asset structures and cannot be assumed to satisfy the final closed-loop Koin contract.

## Run 17 — production D1 schema and aggregate refresh (2026-12-12T06:25:15+07:00)

Database: existing biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, reached through the existing Worker DB binding.

- sqlite_master application/migration inventory: 19 tables. The separate catalog card also exposes Cloudflare internal _cf_KV, which is not counted as an application table.
- Applied migration ledger: 22 rows, latest ID 22 / 0022_dipay_qris_invoices.sql.
- Aggregate roles/status: 1 ACTIVE admin and 3 ACTIVE user accounts; owner_guard count 0.
- Legacy aggregate counts: wallets 18; ledger 0; positions 0; deposits 0; withdrawals 0; exchanges 0; user_notifications 0.
- Koin/coin/round/policy/batch table-name search returned zero rows.
- Every query was a single read-only SELECT. D1 Studio metadata reports rowsWritten=0; no data/schema changes were performed. Record changed_db=false.
- This confirms the existing legacy wallet/ledger model remains the only production balance model. No Koin account, Koin balance, Koin ledger, reservation, round, Winrate policy, batch, immutable snapshot or settlement-recovery schema exists on production.
- No production migration, DDL/DML, provisioning, balance mutation, ledger mutation, round/settlement mutation, export/restore or backup restore was executed.

## Run 17B — live D1 key, foreign-key and idempotency structure (2026-12-12T06:26:57+07:00)

Read-only PRAGMA evidence from the existing production D1:

- wallets primary key is the composite (user_id, asset); available_units and locked_units are INTEGER columns.
- ledger has primary key id and a separate unique index on (user_id, idempotency_key). Its user_id foreign key references users.id with NO ACTION on delete. available_delta and locked_delta are INTEGER columns.
- sessions uses token_hash as primary key; user_id references users.id with ON DELETE CASCADE; expires_at is TEXT.
- idempotency_requests primary key is (user_id, operation, idempotency_key); user_id references users.id. The row contains request_hash, PROCESSING/COMPLETED status, response_json and timestamps.
- owner_guard singleton_id is INTEGER PRIMARY KEY; owner_user_id is a required TEXT foreign key to users.id with NO ACTION on delete. The table has no additional secondary index. The primary key permits at most one guard row; current aggregate count remains zero.
- positions.user_id references users.id with NO ACTION on delete.
- system_control uses singleton_id INTEGER PRIMARY KEY, is_paused INTEGER default 0, reason, updated_by and updated_at.
- All PRAGMA calls were read-only. D1 metadata reported rowsWritten=0; changed_db=false. No row values, session tokens, credential hashes or personal account records were retrieved.
- These are legacy asset-wallet constraints, not a Koin ledger contract. They do not establish Koin integer-cent scale, reservation, settlement, policy snapshot or technical recovery semantics.


## Run 19 — fresh D1 inventory (2026-12-12T08:36:00+07:00)

- `d1_studio` listed 19 table objects including `d1_migrations`; the 18 application tables remain the existing legacy schema. `PRAGMA table_info('d1_migrations')` confirms `id INTEGER PRIMARY KEY`, `name TEXT`, `applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`.
- Latest applied migration is ID 22, `0022_dipay_qris_invoices.sql`, timestamp `2026-12-09 03:28:10`. No Koin, coin account, coin ledger, round, winrate policy, batch, reservation or settlement table/view/trigger name was found in the read-only schema search.
- Aggregate-only rows: users by role/status = 1 ACTIVE Admin and 3 ACTIVE Members; `owner_guard=0`; legacy `wallets=18`; `ledger=0`. No wallet balance values or user identifiers were read. Existing wallet rows do not establish Koin balance semantics.
- All production D1 statements were read-only; every query returned `rows_written=0`. The result does not prove a production Koin ledger, reservation, debit, settlement or recovery contract; those remain absent from the inspected production schema.


## Run 20 — fresh schema and aggregate-only production snapshot — 2026-12-12T09:30:22+07:00

- D1 Studio database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; fresh schema query returned 19 table objects: 18 application tables plus `d1_migrations`.
- Application tables: `audit_logs`, `auth_attempts`, `auth_identities`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, `withdrawal_requests`.
- Applied migration ledger: 22 rows, latest `0022_dipay_qris_invoices.sql`. Aggregate-only SELECT results: 1 ACTIVE Admin, 3 ACTIVE Member users; `owner_guard=0`; `wallets=18`; `ledger=0`; `sessions=3`; `idempotency_requests=0`. No identifiers, balances, token hashes, credential hashes or PII were retrieved.
- Existing legacy `wallets` stores integer `available_units` and `locked_units`, composite PK `(user_id, asset)`, FK to users; `ledger` has integer deltas and UNIQUE `(user_id,idempotency_key)`; `sessions.token_hash` is PK with FK to users; `idempotency_requests` is keyed by `(user_id,operation,idempotency_key)` with only PROCESSING/COMPLETED states. These constraints describe the legacy multi-asset wallet, not the Koin integer-cent model.
- No Koin account/ledger, round, round-event, reservation, winrate policy, batch, outcome, house-counter or settlement schema exists in production. Koin unit/scaling, allocation/provisioning, reservation/debit and recovery semantics remain unimplemented/unknown.
- All production statements were SELECT-only. D1 Studio metadata reported `rowsWritten=0` on schema and aggregate queries; `changed_db=false`. No DDL/DML, migration, seed, provisioning, restore, balance or ledger mutation occurred.


## Run 21 — authoritative package and fresh production D1 schema/aggregate verification — 2026-12-12T03:27:12Z (2026-12-12 10:27:12 Asia/Jakarta)

### Authority integrity
- Reopened Library artifact `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; archive SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (exact match).
- Extracted root README and all active work-breakdown, decision, Admin Winrate, data-contract, flow, QA and release documents. The package manifest declares 64 non-manifest files; all 64 entries were checked for exact byte length and SHA-256, with 0 integrity errors. The 99_ARSIP_NON_AKTIF directory remains historical only.

### Current infrastructure identity
- Repository `aryaandrayugabali01-hue/bin`: current `main` HEAD `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` HEAD at inspection `771655d0618fb3bb8c1f5bc2c4581d8851677551`.
- Cloudflare architecture read at `2026-12-12T03:26:24Z`: Worker `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` receives 100% traffic. Custom domain `biner.my.id`; D1 binding `DB` points to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

### Fresh SELECT-only production D1 evidence
- `sqlite_master` query returned 19 table definitions: 18 application tables plus `d1_migrations`. Core DDL confirms legacy `wallets.available_units/locked_units` are INTEGER, keyed by `(user_id, asset)`; `ledger` uses integer available/locked deltas and UNIQUE `(user_id,idempotency_key)`; `positions` are LONG/SHORT OPEN/CLOSED records; `idempotency_requests` is keyed by `(user_id,operation,idempotency_key)` with only PROCESSING/COMPLETED and timestamps, no lease/expiry/recovery columns.
- Aggregate-only query returned: users 4; owner_guard 0; wallets 18; ledger 0; positions 0; idempotency_requests 0; sessions 3; user_notifications 0; applied migrations 22. No identifiers, balances, token hashes, credential hashes or PII were selected.
- Latest five applied migrations confirm latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`; preceding latest entries are 0021 through 0018. The database contains no Koin-specific account/ledger, round, round-event, reservation, winrate policy, batch, outcome or settlement table.
- D1 Studio metadata for all three statements: `rowsWritten=0`; no write, DDL, DML, migration, restore or mutation was issued. `changed_db=false`.

### Gate 0 effect
- Fresh production schema evidence reconfirms the active database is the legacy multi-asset wallet/trading schema, not the final Koin simulator contract. Owner bootstrap remains blocked by the empty `owner_guard`; production idempotency table has no stranded rows but the crash-window recovery design remains incomplete.
- This evidence does not authorize any schema migration, provisioning, round, balance, ledger or outcome mutation. Gate 0 remains NO-GO.


## Run 22 — idempotency operation boundary and recovery semantics — 2026-12-12T03:31:14.191Z (2026-12-12T10:31:14.191+07:00 Asia/Jakarta)

- Current-main `src/index.js` helper call-site inventory contains seven operations: `dipay-invoice`, `deposit`, `withdrawal`, `exchange`, `trade-open`, `trade-settlement`, `admin-wallet-adjust` (lines 809, 1305, 1329, 1370, 1429, 1648, 1930). Shared PROCESSING/COMPLETED behavior is at lines 289–336.
- Six operations have no external write side effect between ticket creation and their D1 batch; their local resource mutations and idempotency COMPLETED transition are inside the same batch. Cloudflare D1 docs confirm batch is a single SQLite transaction with all-or-nothing commit. This gives a provable local-only recovery boundary, but stale-ticket reclamation still needs a lease/fencing token to prevent a delayed original request from committing after recovery.
- `dipay-invoice` is the exception: it calls external Dipay `/create` after ticket creation and persists the invoice ID/ref only after the provider response. A crash after provider creation but before the local batch can orphan the provider invoice. The callback requires a local row by invoice ID/ref; the status path polls by invoice ID. Provider lookup-by-ref/idempotency capability is BELUM DIKETAHUI. The catch currently releases the ticket after post-provider D1 failure, allowing a later retry to call provider create again.
- Tests cover only caught batch failure for withdrawal/exchange/Admin wallet adjustment; deposit success/replay; Dipay callback signature/method checks. Abrupt interruption and provider-create/local-persist failure are untested.
- Production D1 currently has 0 idempotency rows; no live stuck key was observed. This source finding does not change production data.


## Run 23 supplemental — production D1 schema and applied-migration SELECT verification — 2026-12-12T04:31:16Z / 2026-12-12T11:31:16+07:00 Asia/Jakarta

- **Resource identity:** Worker diagram read at 2026-12-12T04:31:10.640Z confirms Worker `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%, and binding `DB` to production D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- **Metadata discrepancy:** D1 database metadata reports `version=production`, file size 319,488 bytes, but `num_tables=0`. This count conflicts with the actual SQLite schema query below and must not be used as the schema count.
- **Actual schema SELECT:** `sqlite_master` returned 20 table rows: 19 application tables plus internal `_cf_KV`. Application tables are `audit_logs`, `auth_attempts`, `auth_identities`, `d1_migrations`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, and `withdrawal_requests`.
- **Applied migrations SELECT:** 22 rows in `d1_migrations`; latest is `0022_dipay_qris_invoices.sql`, applied at `2026-12-09 03:28:10`.
- **Koin schema finding:** no Koin balance, Koin ledger, round, policy, batch-quota, or Admin Winrate tables appear in the current production schema. Existing wallet/ledger/position and payment tables belong to the legacy economic-asset system and cannot be treated as the final Koin model.
- **Read-only safety:** schema SELECT returned `rowsRead=102`, migration SELECT returned `rowsRead=22`; both returned `rowsWritten=0`. No DDL/DML/migration was executed; `changed_db=false`.
- **Decision:** actual production schema baseline is now re-confirmed, but Koin schema/ledger and safe remote QA restore remain unproven. Database/ledger item remains PARTIAL / Gate 0 NO-GO.


## Run 24 — fresh production D1 catalog refresh — 2026-12-12T12:31:08+07:00 (Asia/Jakarta)

- Cloudflare D1 Studio read-only target: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name` returned 20 table objects: 19 application tables plus internal `_cf_KV`.
- `SELECT COUNT(*) FROM d1_migrations` returned 22 applied migrations.
- Current catalog contains legacy auth, wallet, ledger, deposit/withdrawal, exchange, positions, MOU, notification, audit, invite, session, system-control and rate-limit tables. No Koin account/balance, Koin ledger, round/event, policy, batch or Admin Winrate table exists.
- Query metadata: schema catalog rowsRead=102, rowsWritten=0; migration count rowsRead=22, rowsWritten=0. Both statements were SELECT-only; `changed_db=false`. No DDL, DML, migration or restore was executed.
- Database identity/schema snapshot is refreshed; Gate 0 remains NO-GO for Koin schema, provisioning, balance/ledger/round or settlement work.


## Run 25 — fresh D1 schema and privileged-account aggregate (2026-12-12T13:32:00+07:00)

- Existing production biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 was read through D1 Studio SELECT-only queries.
- sqlite_master returned 19 application tables (plus Cloudflare/internal _cf_KV); d1_migrations contains 22 applied migrations through 0022_dipay_qris_invoices.sql.
- Privileged-account aggregate: owner_guard rows=0; active Owner=0; active Admin=1; active Member=3.
- No Koin balance/ledger, round, policy, batch or Admin Winrate schema exists. Legacy wallet/ledger/positions/deposit/withdrawal tables remain the existing economic-asset model and are not a Koin contract.
- D1 metadata for both catalog and aggregate reads reports rowsWritten=0. No DDL/DML, migration, restore, account, role or balance mutation occurred.


## Run 34 recovery capability supplement

Evidence: [D1 Backup/Restore and Worker Rollback Audit](evidence/backup-rollback-audit-20261212.md).

- Production D1 metadata reports storage version `production`; read-only Time Travel bookmark endpoint returns current bookmark `00000209-00000000-0000513f-12f56fb86db97e7a7e934187f73f1355`.
- Account subscription/billing profile requests returned 403 Authentication error; Time Travel retention plan (7-day Free vs 30-day Paid) remains BELUM DIKETAHUI.
- Candidate CI #553 local export/restore passed: 22 migrations, 19 tables, 0 FK violations. This is not a production restore test.
- No production D1 restore/export was run. No database writes or schema changes occurred.


## Run 35 previous Worker/schema compatibility

- Cloudflare previous v64 version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` maps to successful GitHub deploy run #319 / source commit `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- Active v65 version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` maps to successful deploy run #432 / source commit `e11a6a5e5370b452828a695d638af722f05c9adf`.
- Source compare between v64 and v65 changed documentation only; no application source, migration, Wrangler config or package changes. Both commits contain the same 22 migrations, and current production D1 has 22 applied migrations.
- Repository-level v64 rollback compatibility is therefore VERIFIED for the current 22-migration set. Historical production schema at each deployment and manual schema drift remain BELUM DIKETAHUI.


## Run 46 — legacy wallet/trade ledger lifecycle — 2026-12-12T15:14:21.800+07:00

- Production schema confirms materialized wallet available_units/locked_units keyed by user_id+asset; ledger stores asset/event_type/available_delta/locked_delta and unique user/idempotency key; positions are LONG/SHORT USDT margin trades with OPEN/CLOSED, entry/exit price, PnL and Admin settlement fields.
- Existing /api/trading/open uses session user.id, live market price, USDT margin, 5x–160x leverage, D1.batch, position insert, wallet lock, ledger and idempotency. /api/admin/trades/:id/settle is Admin-only and accepts Admin-entered PnL, then atomically closes the position and updates USDT wallet/ledger/notification/audit.
- No Koin balance/ledger/round/reservation/policy/batch/outcome schema. No scheduled settlement/reconciliation handler. Legacy OPEN/CLOSED and Trade Impas states do not satisfy Koin technical-state and MENANG/KALAH contract.
- Evidence: docs/gate0/evidence/legacy-trade-ledger-lifecycle-20261212.md. D1 SELECT-only; rows_written=0; changed_db=false.


## Run 47 — balance source, scaling and reconciliation — 2026-12-12T15:15:32.175+07:00

- GET /api/wallet reads materialized wallets.available_units/locked_units via walletRows() (src/index.js:352, 1132); it does not aggregate ledger. Ledger is a mutation/audit record.
- Legacy UNIT=100,000,000. Non-IDR assets use 1e8 storage units with input precision caps USDT 2, BTC 8, ETH 6, HT 4, TEST 4; IDR is stored as whole rupiah integers. This is not Koin two-decimal integer cents.
- Read-only aggregate: 18 wallet rows (3 per asset across BTC/ETH/HT/IDR/TEST/USDT), all available/locked balances zero; ledger 0 rows; wallet/ledger mismatches 0; positions 0, exchange trades 0, deposits 0, withdrawals 0, idempotency 0, processing tickets 0.
- Reservation semantics are legacy available->locked wallet units; D1.batch and idempotency protect trade/withdrawal settlement. No Koin reservation or recovery exists.
- Potential legacy IDR conversion defect: GET /api/wallet balance helper divides IDR integer units by UNIT; current IDR balances are zero, so not observed. No change made.
- Evidence: docs/gate0/evidence/wallet-ledger-unit-reconciliation-20261212.md. D1 SELECT-only, rows_written=0, changed_db=false.


## Run 50 — fresh production D1 schema and applied migration snapshot

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. D1 Studio returned 19 application tables plus internal `_cf_KV` in sqlite_master.
- 22 applied migrations, latest `0022_dipay_qris_invoices.sql` recorded 2026-12-09T03:28:10Z.
- Schema confirms materialized `wallets.available_units/locked_units` and append-style `ledger.available_delta/locked_delta`; also legacy positions, deposits, withdrawals, exchanges and Dipay invoice tables. The DDL alone does not prove balance authority or atomic settlement; these remain BELUM DIKETAHUI.
- Owner state: `users` aggregate admin=1, user=3, owner=0; `owner_guard` count=0.
- D1 Studio metadata: `rows_written=0`, `changed_db=false`; all queries SELECT/metadata only.
- Evidence: `evidence/d1-schema-owner-guard-20261212.md`.


## Run 52 — fresh read-only production aggregate snapshot (2026-12-12T17:29:36+07:00)

- D1 catalog still has 19 application tables and `d1_migrations` records 22 applied migrations.
- Aggregate roles: admin=1, user/member=3; `owner_guard`=0; `wallets`=18; `ledger`=0. Grouped `deposit_requests`, `withdrawal_requests`, and `positions` status queries returned no rows.
- The snapshot confirms that Admin/Owner legacy financial endpoints exist in source but current production tables contain no deposit/withdrawal/position records in the queried groups. It does not prove those routes can never receive future requests.
- D1 Studio reported `rowsWritten=0` on all reads; `changed_db=false`. No PII or secret values read. Evidence: `evidence/admin-owner-legacy-financial-consumer-map-20261212.md`.


## Run 52 supplemental — Dipay invoice state (2026-12-12T17:29:36+07:00)

- `migrations/0022_dipay_qris_invoices.sql` adds provider invoice/reference/status/QRIS/credit fields and unique indexes to legacy `deposit_requests`; it does not create a separate invoice table.
- Current production `deposit_requests` schema contains those provider fields, but the table has 0 rows; provider invoice/ref rows=0; paid/credited rows=0. The D1 catalog has no standalone table named for Dipay or invoice.
- SELECT/PRAGMA only; every D1 query reports `rowsWritten=0`; `changed_db=false`. Evidence: `evidence/public-callback-contracts-20261212.md`.


## Run 54 — Koin/Winrate schema absence (2026-12-12T17:29:36+07:00)

- Fresh read-only production D1 scan of `sqlite_master` returned no table names containing Koin/Coin/Winrate/round/policy/outcome; applied `d1_migrations` name scan returned no matching migrations. Total applied migration rows remain 22.
- No production Koin balance, round, policy, batch, outcome or Koin ledger table is evidenced. Existing `wallets`, `ledger` and `positions` remain legacy economic-asset structures.
- All reads were SELECT-only; `rowsWritten=0`; `changed_db=false`. Evidence: `evidence/outcome-admin-winrate-current-main-audit-20261212.md`.


## Run 70 — fresh production D1 schema and ledger snapshot — 2026-12-12T23:22:11+07:00

- Cloudflare metadata confirms `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production/APAC, 19 user tables, 319,488 bytes, replication disabled. The `sqlite_master` read returned 20 table objects including internal `_cf_KV`; 19 remain after excluding it.
- Applied migrations: 22, IDs 1–22, latest `0022_dipay_qris_invoices.sql`. Current catalog has legacy `users`, `sessions`, `wallets`, `ledger`, `positions`, `idempotency_requests`, `owner_guard`, `system_control`, deposits/withdrawals/exchange and notifications; no Koin/round/reservation/Winrate policy tables.
- `wallets` is a materialized `(user_id,asset)` table with INTEGER available/locked units. There are 18 rows across BTC, ETH, HT, IDR, TEST and USDT; every aggregate is zero. `ledger` has zero rows, so no current balance can be reconstructed from ledger events. Existing schema does not prove the Koin two-decimal cents scale.
- Aggregate-only counts: users 4; owner_guard 0; ledger 0; positions 0; deposits 0; withdrawals 0; exchanges 0; notifications 0; idempotency 0; audit logs 10. No personal records were queried.
- Evidence file: `evidence/d1-production-readonly-snapshot-20261212-2322wib.md`. All queries were SELECT-only: `rows_written=0`, `changes=0`, `changed_db=false`.
- Result: legacy wallet/ledger semantics are documented; Koin accounting and round lifecycle remain absent. Gate 0 remains NO-GO.

## Run 81 — fresh production legacy wallet/ledger aggregate — 2026-12-12T23:58:33+07:00

- Read-only D1 Studio snapshot for `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 19 application tables and 22 applied migrations.
- Aggregate counts: 18 wallet rows, 0 ledger rows, 0 deposit requests, 0 withdrawal requests, 0 positions, 0 notifications, 10 audit rows, 0 Owner role rows.
- Wallets grouped by asset: three rows each for BTC, ETH, HT, IDR, TEST and USDT; available and locked totals are zero for all six groups; nonzero wallet count is zero.
- SQL was SELECT-only. D1 Studio reports `rows_written=0`; `changed_db=false`. No user-level rows or personal records were read.
- Evidence: `evidence/admin-owner-legacy-financial-dependency-refresh-20261212-2358wib.md`.
- This describes current legacy data state only; it does not establish external consumer absence or permit route retirement. Gate 0 remains NO-GO.


## Run 91 — G0-DB-LEDGER-ATOMICITY-091 — 2026-12-13T00:33:46.193+07:00 (Asia/Jakarta)

- Production schema confirms `wallets` is materialized integer balance; `ledger` is append-only with unique `(user_id,idempotency_key)` and immutable UPDATE/DELETE triggers; `idempotency_requests` stores PROCESSING/COMPLETED request state.
- Production SELECT snapshot: 18 wallets (3 each BTC/ETH/HT/IDR/TEST/USDT), all balances/locks zero; ledger=0; idempotency=0; deposits=0; withdrawals=0; positions=0; Koin tables=0. Wallet↔ledger aggregate mismatch count=0 at this all-zero baseline.
- D1 batch writes update wallet/request/ledger/audit atomically. However, idempotency ticket is inserted separately before the batch; a process crash in that gap can leave PROCESSING indefinitely. No TTL/lease/recovery/cron/scheduled handler found. Existing failure test covers thrown batch cleanup, not process crash.
- Evidence: `docs/gate0/evidence/database-ledger-atomicity-20261213-0033wib.md`. DB/ledger source mapping complete; crash recovery and Koin schema remain NO-GO.

## Run 106 — current production D1 schema and Koin absence — 2026-12-13T04:15+07:00

- Read-only SQLite inventory returns 21 tables including Cloudflare `_cf_KV` and `sqlite_sequence`; 19 app/migration tables.
- Core schema definitions confirm legacy `wallets` materialized integer-unit balances; `ledger` integer available/locked deltas with unique per-user idempotency; `positions` LONG/SHORT OPEN/CLOSED; deposits, withdrawals, exchange trades, notifications, sessions, users and idempotency records.
- No Koin round/policy/batch/snapshot/reservation/settlement/statistics tables exist.
- Production schema SELECT only; rows_written=0; changed_db=false.
- Evidence: `evidence/auth-ab-ownership-20261213-0415wib.md`.



## Run 116 — candidate migration/engine contract mismatch

- PR #38 migration `migrations/0023_koin_engine.sql` blob `5b9328538ba7d8889428b76ba7579f4710c39aae` requires `decision_mode TEXT NOT NULL` without a default; its round CHECK requires outcome to remain NULL unless technical_status is SETTLED, and SETTLED requires `resolved_at`.
- Candidate `src/koin-engine.js` blob `c559b64e7d1b9c6fa64e3b32c954b3b83742d6aa` creates ACTIVE rounds with a non-null outcome and omits `decision_mode`, so the INSERT cannot satisfy the migration schema if the readiness gate is enabled.
- Candidate `settleRound` updates `settled_at` but not `resolved_at` or applied-policy resolver fields required by the migration's terminal-state contract. It does not write a house-side round posting.
- Engine flag remains false, so no round writes or settlement run; current production D1 still has no Koin tables. This is candidate source evidence only.
- Evidence: `evidence/outcome-candidate-admin-winrate-only-20261213-0405wib.md`.


## Run 117 — candidate round state and ledger invariants

- Migration 0023 declares explicit state transitions and immutable accepted/resolved facts. SETTLED requires MENANG/KALAH plus `settled_at` and `resolved_at`; VOID_REFUNDED requires terminal timestamps and no outcome.
- Candidate runtime selects only due ACTIVE rounds. PENDING_SETTLEMENT, PROCESSING, DLQ and RECONCILIATION_REQUIRED have no worker recovery path; reconciliation writes an audit event but remains outside the sweep.
- Candidate createRound violates migration constraints by inserting non-null outcome on ACTIVE and omitting NOT NULL `decision_mode`. settleRound omits `resolved_at`, and invalid/null outcome is treated as loss before a CHECK failure.
- Member ledger has no refund event. House ledger supports round profit/loss counter-postings, but the settlement function never writes them. No proof of balanced Member/house round ledger exists.
- Batch slot is decremented and SLOT_ASSIGNED recorded at acceptance; technical failure/reconciliation has no slot restoration/reconciliation path.
- Evidence: `evidence/round-state-recovery-ledger-invariants-20261213-0405wib.md`.


## Run 118 — candidate batch stream and quota mapping

- Batch stream key is GLOBAL + NULL target or PER_USER + session user ID; both use Global version, and Per User additionally uses override version. Open-batch uniqueness is enforced by a partial unique index over scope/target/policy versions.
- Remainder is carried only from COMPLETED batches within the same policy stream/version; partial closures record remaining wins/losses and remainder in immutable events but do not carry remainder into a new policy version.
- Slot assignment and remaining quota decrement occur in the same round-create D1 batch at acceptance. A later technical/reconciliation state has no batch slot rollback/reconciliation path.
- Candidate has no actual D1 integration test for cross-Member Per User stream isolation or lazy stale batch closure.
- Evidence: `evidence/batch-quota-isolation-20261213-0407wib.md`.


## Run 119 — policy version and round snapshot persistence

- `winrate_policy_versions` and `winrate_policy_audit` have no-update/no-delete triggers; policy changes append versions with actor, reason and effective window.
- Candidate round INSERT stores only partial policy version/scope/target/mode fields. It omits `decision_mode` (required without default) and `policy_context_at_open` (defaults to empty JSON), so the migration's immutable accepted context is not fully persisted and the INSERT cannot satisfy the schema.
- Migration distinguishes accepted context from expiry-applied policy/resolver fields; the expiry helper uses policy effective at expiry, contrary to the final acceptance-time snapshot rule. Engine does not integrate that resolver.
- Evidence: `evidence/policy-snapshot-immutability-20261213-0407wib.md`.


## Run 123 — idempotency and ledger retry map

- Current-main idempotency PROCESSING rows are released on caught batch errors, but generic helper has no TTL or cleanup in source; a crash after ticket insert can leave a stuck PROCESSING record. Table-level TTL/trigger remains BELUM DIKETAHUI.
- Dipay settlement uses conditional deposit state transition + wallet update + unique ledger key in one D1 batch, preventing duplicate wallet credit on callback replay.
- Dipay invoice provider call precedes local D1 row/commit; crash or caught local failure can leave an orphan provider invoice, and no automatic reconciliation/cancel path is present.
- Candidate Koin create/admin writes use request-hash idempotency and atomic batches; settlement uses unique round ledger key and account/state guards but technical-state recovery is missing.
- Evidence: `evidence/api-retry-idempotency-20261213-0409wib.md`.


## Run 127 — production D1 schema and row-count refresh

- Current D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 19 tables and 22 applied migrations.
- Read-only counts: users 4; wallets 18; legacy ledger 0; positions 0; owner_guard 0; auth_identities 3; sessions 3.
- sqlite_master lookup found no Koin tables: `coin_accounts`, `coin_ledger`, `coin_rounds`, `coin_house_ledger`, `winrate_policy_versions`, `winrate_policy_audit`, `winrate_batches`. Only generic `idempotency_requests` matched the lookup.
- All queries were SELECT-only. D1 metadata reports `rows_written=0`; `changed_db=false`. Candidate PR #38 migration was applied only in isolated CI/local D1; no production migration.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 128 production schema refresh — 2026-12-13T06:23:24+07:00

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- Live table inventory: 19 tables including `d1_migrations`; 22 applied migrations; latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`.
- Read-only counts: 4 users (1 Admin, 3 Member), 18 wallets, 0 legacy ledger rows, 0 positions, 0 owner_guard rows, 0 user_notifications rows.
- `sqlite_master` contains no `coin_accounts`, `coin_ledger`, `coin_house_ledger`, `coin_rounds`, `winrate_policy_versions`, `winrate_policy_audit`, or `winrate_batches`.
- Each executed statement was SELECT-only; all result metadata reports `rows_written=0`; `changed_db=false`. No DDL/DML/migration/restore/provisioning was run.
- Production balance source remains legacy wallet schema; Koin account/balance/ledger semantics are candidate-only and not deployed.

## Post-PR #47 deployment D1 verification — 2026-12-13T06:29:30+07:00

- Latest production migration remains `0022_dipay_qris_invoices.sql`; 22 applied migrations and 19 live tables.
- The post-deployment SELECT returned migration 22 and `rows_written=0`. Current table inventory contains no `coin_accounts`, `coin_ledger`, `coin_house_ledger`, `coin_rounds`, `winrate_policy_versions`, `winrate_policy_audit`, or `winrate_batches`.
- PR #47 deploy changed Worker source only; no D1 migration/schema/data change detected.

## Run 134 backup/restore metadata

- Cloudflare D1 Time Travel bookmark GET succeeded for production `biner-db`; bookmark recorded in `evidence/d1-time-travel-and-release-rollback-20261213-0638wib.md`.
- Export/import/restore APIs exist; no export or restore was executed. Current bookmark is not proof of a successful restore.
- No D1 backup artifact or restore script exists in the repository. 22 forward migrations only; `source:restore` is not a database restore.


## Production schema revalidation — Run 138 (2026-12-13T06:51:47.326+07:00)

Cloudflare D1 Studio read-only result for `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`): 19 application tables; `d1_migrations` contains 22 rows and latest `0022_dipay_qris_invoices.sql`. No table matching `coin_%` or `winrate_%` exists. Owner metadata aggregate: active Owner 0, `owner_guard` rows 0. All statements were SELECT-only; rowsWritten=0; changed_db=false. Koin schema remains candidate-only on PR #38.


## Run 140 — production D1 schema refresh

- `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`: 19 application tables and 22 applied migrations; latest `0022_dipay_qris_invoices.sql`.
- No `coin_*`, `winrate_*`, Koin account/ledger/round/policy tables exist. Owner=0; owner_guard=0.
- All queries were SELECT-only; `rows_written=0`, `changed_db=false`. No DDL/DML/migration/export/restore/provisioning was executed.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — production D1 exact table and aggregate snapshot

- SELECT-only inspection of `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: D1 metadata reports 19 application tables; `sqlite_master` shows 18 product/application tables + `d1_migrations` + internal `_cf_KV` (20 total including internal). This reconciles the prior count terminology.
- Applied migrations: 22; latest `0022_dipay_qris_invoices.sql`.
- `wallets`: materialized integer columns `available_units` and `locked_units`, composite key `(user_id, asset)`; 18 rows across BTC/ETH/HT/IDR/TEST/USDT (3 each). Unit scale per asset is BELUM DIKETAHUI. No wallet amount values were read.
- `ledger` 0 rows; `positions` 0; `idempotency_requests` 0; `user_notifications` 0; `audit_logs` 10; `sessions` 3; `users` 4 (1 Admin, 3 User); `owner_guard` 0 and Owner 0.
- No table name matches Koin/coin/winrate/round/reservation. Existing wallet assets are legacy state and cannot be treated as Koin. Since ledger is empty, ledger aggregate/recovery semantics remain unproven.
- Every D1 query reported `rows_written=0`, `changed_db=false`; no DDL/DML/migration/export/restore/provisioning.
- Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Run 143 — full active schema and migration reconciliation

- Evidence snapshot: `evidence/gate0-prod-d1-schema-snapshot-run143-20261213.md`.
- Current production `sqlite_master` returned 18 application tables plus `d1_migrations`; all 19 DDL definitions are recorded in the evidence file.
- Applied migration rows: 22. Current main `migrations/` files: 22. Exact filename match: 22/22; applied-but-missing: 0; unapplied repo migrations: 0.
- Read-only row counts: users 4 (1 active Admin, 3 active Member, 0 Owner); wallets 18; ledger 0; positions 0; deposit_requests 0; withdrawal_requests 0; exchange_trades 0; idempotency_requests 0; owner_guard 0; user_notifications 0; audit_logs 10; sessions 3.
- Wallet asset groups: BTC 3, ETH 3, HT 3, IDR 3, TEST 3, USDT 3. No balance values or PII recorded.
- Schema includes legacy `wallets` (materialized integer available/locked units), asset `ledger` (integer deltas and per-user idempotency key), legacy `positions` (LONG/SHORT OPEN/CLOSED), deposit/withdrawal/exchange/MOU tables, auth/session tables and notifications.
- No Koin coin ledger, reservation, round, round-event, winrate-policy, batch-quota or immutable policy-snapshot table exists. No separate `dipay_invoices` table exists; provider fields are embedded in `deposit_requests`.
- Current main `src/index.js` has no active wallet/ledger/position mutation SQL; legacy routes are globally blocked with 410 `LEGACY_FEATURE_DISABLED`. Therefore legacy table presence does not establish an active balance source/settlement path.
- Every D1 query was SELECT-only; all query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. D1 size remained 319,488 bytes.

## Run 145 — fresh production D1 schema and aggregate snapshot

- Read-only schema query confirms 18 application tables plus d1_migrations; Cloudflare internal _cf_KV is separate.
- Applied migrations: 22; latest 0022_dipay_qris_invoices.sql.
- Koin/round/Winrate/policy/reservation table-name matches: 0.
- Aggregate rows: legacy wallets 18; legacy ledger 0; positions 0; owner_guard 0; active Owner 0, Admin 1, Member 3. No personal records or balance amounts selected.
- D1 metadata: rows_written=0; changed_db=false.
- This confirms the current production database still has no Koin ledger, round, reservation, or policy schema.
- Evidence: evidence/gate0-run145-pr53-review-d1-schema-20261213.md.

## Run 145 — legacy idempotency and position counts

- Read-only counts: wallets=18, ledger=0, positions=0, idempotency_requests=0.
- idempotency_requests exists, but its generic helper functions have no active runtime callsites for a round lifecycle.
- No Koin/round/reservation/policy table exists. Existing wallet/position tables are legacy and do not provide Koin ledger semantics.
- SELECT-only metadata: rows_written=0; changed_db=false.
- Evidence: evidence/gate0-round-outcome-recovery-source-audit-run145-20261213.md.

## Run 145 — legacy wallet/ledger DDL and operational semantics

- Applied migration count=22; latest 0022_dipay_qris_invoices.sql. Main migration directory contains 0001–0022.
- wallets: per-user/per-asset materialized rows with integer available_units and locked_units.
- ledger: immutable event rows with integer available_delta/locked_delta and UNIQUE(user_id,idempotency_key); database triggers reject UPDATE/DELETE.
- positions: legacy LONG/SHORT, margin/leverage/quantity/prices/PnL/fees, OPEN/CLOSED and settlement snapshot fields.
- idempotency_requests: composite user/operation/key, request_hash and PROCESSING/COMPLETED state.
- No reservation table; only legacy locked_units/locked_delta fields. No Koin/round/policy/batch/outcome tables.
- Row counts: wallets=18, ledger=0, positions=0, idempotency_requests=0, deposit_requests=0, withdrawal_requests=0, exchange_trades=0, trade_open_rate_limits=0, owner_guard=0.
- Migration 0010 shows a one-time guarded wallet correction after ledger insertion; it does not prove current runtime balance source-of-truth. Schema suggests materialized wallet rows plus immutable ledger journal, but active reconciliation semantics remain BELUM DIKETAHUI because endpoints are retired and ledger is empty.
- Integer asset scaling is not universal/documented. Migration 0010 provides a USDT 10^8-unit example; Koin scaling does not exist.
- No active wallet/ledger/position DML route remains in inspected current main after the 410 legacy guard. Generic idempotency helpers have no active callsites.
- Evidence: evidence/gate0-legacy-wallet-ledger-semantics-run145-20261213.md.


## Run 147 — production D1 metadata and Time Travel recheck

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; database version production, region APAC, 19 tables, 319,488 bytes, read replication disabled.
- Applied migrations=22; active Owner=0; owner_guard=0; Owner bootstrap attempt rows=0.
- Aggregate rows: wallets=18; ledger=0; positions=0; idempotency_requests=0.
- Read-only schema inventory confirms the 19 application/migration tables; D1 Studio metadata reports rowsWritten=0.
- Current Time Travel bookmark and historical bookmarks at sampled timestamps 2026-12-08T17:00Z, 2026-12-09T17:00Z, 2026-12-10T17:00Z, 2026-12-11T17:00Z and 2026-12-12T06:00Z were retrievable. This proves sampled bookmark availability, not restoration or the full retention window.
- D1 export endpoint documentation warns export can make the database unavailable to serve queries. Previous signed URL download returned HTTP 403; R2 API returned 10042; no existing QA D1 target or retained GitHub export artifact was found.
- Time Travel restore was not called because it rewrites the selected production database. No export was started because the export may interrupt live queries and the retrieval path remains blocked.
- **Backup bookmark availability: PASS. Production export retrieval / isolated restore rehearsal: NO-GO.**
- Evidence: `evidence/gate0-run147-owner-atomic-admission-d1-time-travel-20261213.md`.


## Run 148 — backup and ledger recovery capability recheck

- Production D1 `biner-db` remains the only BINER-specific D1; no dedicated BINER QA D1 exists in the account database listing.
- Time Travel bookmark API returned both current and historical bookmark IDs successfully. This proves bookmark read availability only, not successful restore.
- R2 bucket listing returned HTTP 403 / code 10042 because R2 is not enabled on the Cloudflare account. No existing R2 bucket can currently be verified for export storage.
- D1 export and restore endpoints were not invoked; export may affect live database availability and no isolated restore target exists. Production restore remains BELUM DIKETAHUI / NO-GO.
- Existing ledger remains legacy; no Koin-specific ledger, reservation, round or policy schema was found in the current production catalog.


## Run 149 — exact production D1 catalog reconciliation

- Fresh read-only `sqlite_master` query returned 20 catalog entries: **18 application tables**, `d1_migrations`, and internal `_cf_KV`. Cloudflare D1 metadata reports 19 non-internal tables. Earlier wording “19 application tables” is corrected: the application-table count is 18.
- Applied migration table contains 22 rows; latest is `0022_dipay_qris_invoices.sql`.
- Read-only counts: `users=4`, `role='owner'=0`, `owner_guard=0`, `wallets=18`, `ledger=0`, `positions=0`.
- `owner_guard` schema: singleton primary key constrained to 1, `owner_user_id` references `users(id)`.
- Legacy `wallets` contains materialized `available_units` and `locked_units`; legacy `ledger` contains asset/event/delta/idempotency columns but has zero rows. Whether any current active endpoint reads the wallet materialization is **BELUM DIKETAHUI**; current `src/index.js` has no direct `FROM wallets`, `UPDATE wallets`, or `INSERT INTO ledger` query.
- Legacy tables still exist for deposits, withdrawals, exchange trades, positions, MOU, wallets and ledger. Their existence does not make them active BINER v1.1 Koin contracts.
- Four immutability triggers confirmed: `audit_logs_no_delete`, `audit_logs_no_update`, `ledger_no_delete`, `ledger_no_update`. Local integration must use disposable isolated D1 state rather than deleting immutable audit/ledger rows.
- Production D1 queries were SELECT-only; `rows_written=0`; `changed_db=false`.
- Evidence: `evidence/gate0-run149-dedicated-owner-login-singleton-d1-catalog-20261213.md`.


## Run 152 — Owner/auth schema DDL revalidation

Production D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, queried read-only through Cloudflare D1 API.

- owner_guard DDL: singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1); owner_user_id TEXT NOT NULL REFERENCES users(id); created_at TEXT NOT NULL with timestamp default.
- auth_attempts DDL: key TEXT PRIMARY KEY; attempts INTEGER NOT NULL DEFAULT 0; window_started_at INTEGER NOT NULL; blocked_until INTEGER NOT NULL DEFAULT 0.
- users DDL includes email UNIQUE COLLATE NOCASE, role CHECK IN ('user','admin','owner'), and status CHECK IN ('ACTIVE','FROZEN','CLOSED').
- sessions DDL includes token_hash TEXT PRIMARY KEY and user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE.
- Trigger catalog query returned no triggers on owner_guard, users or sessions. The singleton constraint is represented by the owner_guard primary key/check/FK and application transaction logic.
- Fresh counts: users=4, Owner=0, owner_guard=0, sessions=3. Applied migrations=22 through 0022_dipay_qris_invoices.sql.
- All successful D1 queries were SELECT-only and reported rows_written=0, changed_db=false. One separate pragma-table-info join query returned a syntax error near the unquoted notnull identifier; no write occurred and direct sqlite_master DDL was used as the schema evidence.
- Candidate PR #51's owner bootstrap and dedicated-login singleton logic remains non-production code. No production Owner was created and no migration was applied.
- Evidence: evidence/run152-package-worker-d1-and-pr-review-20261213.md.

## Run 153 — fresh production schema and row-count verification

- Timestamp: 2026-12-13T12:27:06Z / 2026-12-13T19:27:06+07:00 (Asia/Jakarta); D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- `sqlite_master` confirms 18 application tables, metadata/system tables `d1_migrations`, `_cf_KV`, `sqlite_sequence`, and 15 triggers.
- `d1_migrations`: count=22, max(id)=22; latest migration `0022_dipay_qris_invoices.sql`.
- SELECT-only counts: users=4; active Owner=0; owner_guard=0; wallets=18; ledger=0; sessions=3; positions=0.
- Schema-name scan for `koin`, `round`, `winrate`, `policy`, and `reservation` returned no objects.
- Every query meta: `rows_written=0`; `changed_db=false`. No migration, DDL, or DML was run.
- Evidence: `evidence/run153-live-cloudflare-d1-and-pr-review-20261213.md`.


## Run 154 — exact production D1 read-only snapshot

- Timestamp: 2026-12-13T13:36:11Z / 2026-12-13T20:36:11+07:00; D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`.
- `sqlite_master` confirms 18 application tables, `d1_migrations` (22 applied, max ID 22), `_cf_KV`, `sqlite_sequence`, and 15 triggers.
- SELECT-only counts: users=4; active Owner=0; owner_guard=0; wallets=18; ledger=0; sessions=3; positions=0; deposit_requests=0; withdrawal_requests=0; exchange_trades=0.
- No table/index/trigger name matching Koin, round, reservation, policy, batch or outcome was found. Existing wallet/ledger/position and money-movement tables remain legacy schema; they are not a Koin ledger contract.
- Direct D1 Query API metadata for the aggregate SELECT: `rows_written=0`, `changed_db=false`, `changes=0`, `rows_read=52`. No DDL/DML, migration, provisioning or restore was run.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 156 — production D1 catalog and control-count refresh

- Read-only table catalog confirms 18 application tables and 15 triggers, plus platform/system tables. Applied migration count remains 22.
- Read-only count snapshot: active Owner 0; owner_guard 0; legacy wallets 18; ledger 0; sessions 3.
- SELECT metadata: rows_read=47, rows_written=0, changed_db=false. No DDL/DML/migration was executed.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 158 — fresh production D1 schema/data snapshot (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB. 22 applied migrations through 0022_dipay_qris_invoices.sql. Read-only sqlite_master catalog: 18 application tables, plus d1_migrations and platform/system tables; no table name matching coin, round, winrate, or policy.
- SELECT-only counts: users=4 (admin=1, user=3, owner=0); auth_identities=3; sessions=3; owner_guard=0; wallets=18; ledger=0; positions=0; deposit_requests=0; withdrawal_requests=0; exchange_trades=0; user_notifications=0; idempotency_requests=0; trade_open_rate_limits=0; system_control=1 (is_paused=0).
- Wallets contain 3 rows each for BTC, ETH, HT, IDR, TEST and USDT; every asset aggregate available_units=0 and locked_units=0. Legacy wallet balances are materialized in wallets.available_units/locked_units; ledger has unique (user_id,idempotency_key) but currently 0 rows. These are legacy asset-unit semantics, not a Koin unit contract. Koin precision/scaling remains BELUM DIKETAHUI until the new ledger design is approved after Gate 0.
- Legacy deposit_requests, withdrawal_requests, exchange_trades and positions tables remain in production schema; corresponding APIs are disabled/410. No reservation table or Koin round table exists. wallets.locked_units is a legacy materialized lock field, not proof of a Koin reservation lifecycle.
- Time Travel bookmark endpoint returned a bookmark; no export, restore, DDL, DML, migration, provisioning or production data mutation was run.
- SELECT metadata across all queries: rows_written=0 and changed_db=false.

## Run 159 — fresh production D1 counts (2026-12-14T00:59:23+07:00)

Read-only D1 Studio evidence against existing database `biner-db` / UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` through Worker binding `DB`:

| Check | Result |
|---|---:|
| Applied migrations | 22 |
| Latest migration | `0022_dipay_qris_invoices.sql` |
| Admin accounts | 1 |
| Member accounts | 3 |
| Owner accounts | 0 |
| owner_guard rows | 0 |
| Legacy wallet rows | 18 |
| Ledger rows | 0 |
| Position rows | 0 |
| Notification rows | 0 |
| Koin/coin/round/winrate/policy table-name matches | 0 |

D1 Studio query metadata: `rowsRead=82`, `rowsWritten=0`. `changed_db=false`. No SQL write, DDL, migration, seed, provisioning, balance/ledger/round mutation, export or restore was performed. Koin unit/scaling and all Koin reservation semantics remain BELUM DIKETAHUI because the production schema has no Koin or round tables.

## Run 161 — production D1 read-only refresh (2026-12-14T02:33:52+07:00)

- Database: existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- Fresh D1 Studio SELECT-only snapshot: 22 applied migrations; latest `0022_dipay_qris_invoices.sql`; 18 application tables plus `d1_migrations`; 4 users; Owner=0; `owner_guard`=0; 18 legacy wallet rows; ledger=0; positions=0.
- Current schema object list continues to show legacy `wallets`, `ledger`, `positions`, deposits, withdrawals, exchanges, and auth/session tables. No Koin game balance, round, reservation, Winrate policy, or outcome tables are present.
- Query metadata: rowsRead=131, rowsWritten=0. All statements were SELECT-only. `changed_db=false`.
- Current Time Travel bookmark available: `000002d1-00000000-00005140-fb9370a26a2b3c268433344adee1b388`. Bookmark retrieval does not prove a restore; no production restore was invoked.
- Local restore rehearsal added separately in PR #54: synthetic local-only user/wallet/ledger rows were exported from one disposable Wrangler D1 persistence root and imported into a second disposable local D1 root. CI #744 passed the round-trip assertions, migration-ledger equality, and immutable-ledger-trigger check. No production data was exported or copied into the test.


## Run 163 — exact production auth-attempt schema

Read-only query against D1 `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`) returned the active `auth_attempts` DDL:

```sql
CREATE TABLE auth_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
)
```

Applied migration count is 22 (latest id 22). The PR challenge uses this existing table; no new table or migration is introduced. The D1 query metadata was `rows_written=0`, `changed_db=false`. Koin, round, reservation, and settlement schema remains absent from the current production inventory.

## Run 164 — fresh production D1 SELECT snapshot (2026-12-14T05:01:16+07:00 Asia/Jakarta)

Read-only D1 Studio query returned: 22 applied migrations; Owner accounts=0; `owner_guard` rows=0; wallets=18; legacy ledger rows=0; positions=0; notifications=0; unexpired sessions=2. Current table inventory: `audit_logs`, `auth_attempts`, `auth_identities`, `d1_migrations`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `ledger`, `mou_documents`, `owner_guard`, `positions`, `sessions`, `system_control`, `trade_open_rate_limits`, `user_notifications`, `users`, `wallets`, `withdrawal_requests` (18 application tables plus migration ledger). Query metadata rowsRead=46, rowsWritten=0; changed_db=false. No Koin-specific balance, round, reservation, policy or settlement tables are present in this inventory. No production DDL/DML/migration was run.


## Run 165 wallet asset distribution — production SELECT-only

- Fresh production D1 grouped query: `wallets` contains six legacy asset codes (BTC, ETH, HT, IDR, TEST, USDT), three rows each; no production wallet row has `asset='KOIN'`.
- Production `ledger` total remains 0 rows; `positions` 0; notifications 0. Total `wallets` rows remains 18.
- The generic `wallets` table can accept a synthetic `KOIN` row in isolated local-D1 tests, but that is QA-only schema capability, not evidence of a production Koin balance or Koin ledger. Production has no Koin-specific round/reservation/policy tables.
- Query metadata: `rows_read=36`, `rows_written=0`; no production data changed.
- PR #54 local D1 export/import regression uses two disposable local Wrangler state roots and synthetic-only user/wallet/ledger rows; exact-head CI #744 passes. This does not prove a Cloudflare D1-native restore or production Koin provisioning.


## Run 166 — current production D1 ledger/schema refresh (2026-12-14T06:23:41+07:00 Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- `d1_migrations`: 22 applied; latest `0022_dipay_qris_invoices.sql`.
- Current application schema remains 18 application tables plus `d1_migrations` and platform tables. A read-only `sqlite_master` scan found no table name matching Koin/coin, round, winrate, policy, or reservation.
- Counts: users Admin=1, Member=3, Owner=0; owner_guard=0; wallets=18; legacy ledger=0; positions=0; notifications=0; deposits=0; withdrawals=0; exchanges=0; system_control pause=0.
- Wallet distribution: BTC, ETH, HT, IDR, TEST, USDT, 3 rows each. Every asset's aggregate `available_units` and `locked_units` is zero. No `KOIN` wallet row exists.
- Existing `wallets.available_units/locked_units` are materialized legacy asset balances; legacy `ledger` has available/locked delta columns and idempotency uniqueness but zero rows. Neither establishes Koin unit scale, reservation, settlement, or source-of-truth semantics.
- Koin scaling, integer-cent representation, reservation/debit timing, round state machine, policy snapshot, idempotent settlement, and technical recovery remain BELUM DIKETAHUI because the corresponding Koin schema/API is absent.
- All queries were SELECT-only; every D1 response reported `rows_written=0`, `changed_db=false`. No DDL/DML/migration/seed/provisioning was run.
- Evidence: `evidence/run166-gate0-live-refresh-20261214-0623wib.md`.


## Run 167 — production schema and balance units rechecked (2026-12-14T07:26:11.082+07:00 Asia/Jakarta)

- Re-read `d1_migrations`: exactly 22 applied entries through `0022_dipay_qris_invoices.sql`.
- `sqlite_master` confirms the existing `wallets` definition: `available_units INTEGER`, `locked_units INTEGER`, primary key `(user_id, asset)`; no `total_units` column. The table is a legacy asset wallet and does not establish the Koin contract.
- Grouped SELECT: BTC/ETH/HT/IDR/TEST/USDT each have 3 rows; aggregate available and locked units are 0 for every asset. Total 18 rows; no KOIN asset row.
- Counts: Owner guard 0; legacy ledger 0; positions 0; user_notifications 0; deposits 0; withdrawals 0; exchanges 0. Role counts: Admin 1, Member 3, Owner 0.
- `sqlite_master` name search returned no Koin/coin/round/winrate/policy/reservation table.
- Current D1 Time Travel bookmark GET succeeded: `000002f5-00000000-00005141-5e59ad9fd4ffe9d6b0a4eb2be347a592`. This is capability evidence only; no restore was run.
- All successful queries were SELECT-only with `rows_written=0`, `changed_db=false`. No DDL/DML/migration/provisioning occurred.
- Evidence: `evidence/run167-gate0-live-auth-d1-refresh-20261214-0726wib.md`.

---

## Run 168 — fresh production D1 snapshot (2026-12-14T08:38:42.984+07:00)

**Database:** `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Worker binding `DB`.

| Check | Read-only result |
|---|---:|
| Applied migrations | 22 |
| Latest migration | `0022_dipay_qris_invoices.sql` |
| Application tables (excluding `d1_migrations`) | 18 |
| Users | 4 total: Admin 1, Member 3, Owner 0 |
| `owner_guard` rows | 0 |
| Legacy wallets | 18 |
| Legacy ledger | 0 |
| Positions | 0 |
| Notifications | 0 |
| Deposit / withdrawal / exchange rows | Not read in this focused snapshot; previous baseline only |
| Koin/coin/round/winrate/policy/reservation object-name matches | 0 |

Legacy wallet assets: BTC, ETH, HT, IDR, TEST, USDT; each has three rows and zero `available_units` / `locked_units`. These are legacy wallet rows, not a Koin balance contract. Koin representation, provisioning, reservations and settlement remain **BELUM DIKETAHUI / NOT IMPLEMENTED IN PRODUCTION D1**.

Time Travel bookmark GET: `000002fc-00000000-00005141-6cf2c81831c6a4a97a18019a728163c7`. Bookmark retrieval is not restore verification.

All steps were SELECT-only. D1 metadata: `rows_written=0`; `changed_db=false`. No DDL/DML, migration, seed, account, balance, ledger, round, settlement or user mutation occurred.



---

## Run 169 — direct production catalog and migration refresh (2026-12-14T09:24:17+07:00)

D1: biner-db / 25ca82bc-ff0a-48ef-8a53-71cfa9832485, Worker binding DB.

- Direct SELECT type,name,tbl_name,sql FROM sqlite_master confirms 18 application tables plus d1_migrations.
- Applied migration ledger SELECT: 22 entries, latest 0022_dipay_qris_invoices.sql.
- Count-only SELECT: users 4 (Admin 1, Member 3, Owner 0); owner_guard 0; legacy wallets 18; legacy ledger 0; positions 0; sessions 3; notifications 0.
- No Koin/coin/round/winrate/policy/reservation table names appear in the live catalog.
- Cloudflare D1 database-list metadata reported num_tables=0, which conflicts with direct sqlite_master and migration SELECT results. The metadata field is treated as inconsistent; no inference of an empty database is made.
- The draft PR #58 migration 0023_koin_engine.sql is not applied to production D1. Its branch is unmerged and deployment was skipped.
- All statements were SELECT-only. Query metadata: rows_written=0, changed_db=false. No DDL, DML, migration, provisioning, seed, balance, ledger, round, settlement, or user mutation occurred.

---

## Run 170 follow-up — D1 recovery capability (2026-12-14T10:42+07:00)

- D1 `biner-db` reports `version=production`; Cloudflare Time Travel bookmark GET succeeds for current state and `2026-12-08T16:45:00Z`.
- Cloudflare documentation says Time Travel is always on; retention is 7 days on Workers Free or 30 days on Workers Paid. Account plan is BELUM DIKETAHUI.
- Native restore is a destructive in-place overwrite, cancels in-flight queries/transactions, and returns a previous bookmark for undo. Cloudflare currently does not offer a Time Travel clone/fork path.
- No native restore was executed because only the production D1 exists. The local SQLite restore rehearsal is not a native D1 restore acceptance test.
- No D1 writes/schema changes; `rows_written=0`, `changed_db=false`.


## Run 171 — fresh production schema and aggregate verification (2026-12-14T11:26:15+07:00)

- Cloudflare read-only D1 catalog: 19 application tables plus internal `_cf_KV`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`.
- No table exists for Koin/coin, rounds, Winrate policy, batch quota, or reservation/locks.
- Wallet rows exist for BTC/ETH/HT/IDR/TEST/USDT (three per asset); all aggregate available/locked units are zero. Legacy ledger has zero events; positions has zero rows.
- Accounts aggregate to 1 ACTIVE Admin, 3 ACTIVE Members, 0 Owner; `owner_guard=0`; system pause is off.
- All queries were SELECT-only. Every successful D1 response reported `rows_written=0`; `changed_db=false`. No identifiers or PII were selected.
- The materialized-wallet/legacy schema is not a Koin balance source; Koin balance/reservation semantics remain BELUM DIKETAHUI because no Koin schema or implementation exists.
- Evidence: `evidence/run171-exact-head-review-d1-readonly-20261214-1126wib.md`.

## Run 172 — production D1 read-only refresh

- 2026-12-14T12:32:29+07:00 WIB: 19 application tables, 22 applied migrations (latest `0022_dipay_qris_invoices.sql`); wallets 18 rows with available/locked sums 0; ledger, positions, exchange trades, deposit requests, withdrawal requests, notifications and idempotency requests all 0 rows. Active Owner 0, Admin 1, Members 3; `owner_guard` 0; system pause 0. `SELECT * FROM pragma_foreign_key_check` returned zero rows. `SELECT * FROM pragma_integrity_check` was rejected as `not authorized`; no integrity claim. All successful statements SELECT-only; `rows_written=0`, `changed_db=false`. Current and historical Time Travel bookmarks were retrieved by GET; no restore invoked.

---

## Run 174 — live D1 schema and legacy asset distribution (2026-12-14T14:37:14+07:00)

- Direct SELECT catalog confirms 19 application tables plus internal _cf_KV, and 15 application triggers. Applied migration count remains 22; latest is 0022_dipay_qris_invoices.sql.
- The notification table is named user_notifications; current row count is 0. There is no table named notifications.
- Wallets: 18 rows, three each for BTC, ETH, HT, IDR, TEST and USDT. Available and locked aggregates are zero for every asset. No KOIN wallet exists.
- Active account counts: Owner 0, Admin 1, Member 3; owner_guard rows 0; sessions 3; auth_attempts 0. Ledger rows 0; positions rows 0.
- owner_guard DDL is singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1), owner_user_id TEXT NOT NULL REFERENCES users(id), created_at default timestamp. No row is present.
- The current materialized legacy wallets do not establish a Koin balance source, unit scaling, reservation/debit semantics or Koin ledger behavior. Those remain BELUM DIKETAHUI because no Koin schema/API/engine exists.
- All queries were SELECT-only; successful Cloudflare D1 metadata reports rows_written=0 and changed_db=false. No DDL/DML/migration/provisioning/seed/balance/ledger/round/settlement mutation occurred.

 
## Run 176 — fresh production D1 schema and ownership snapshot (2026-12-14T15:31:33+07:00, Asia/Jakarta)

Cloudflare D1 Studio was run against production database biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 using SELECT-only statements.

- sqlite_master table inventory returned 21 tables: 18 application tables (audit_logs, auth_attempts, auth_identities, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests), d1_migrations, and internal _cf_KV/sqlite_sequence.
- Applied migration ledger returned 22 rows, latest 0022_dipay_qris_invoices.sql. No migration or DDL was executed.
- Role/status aggregate: 1 ACTIVE Admin, 3 ACTIVE Member, 0 Owner. owner_guard count=0.
- Google identity aggregate: all 3 Member accounts have a Google identity; the 1 Admin account has 0 Google-linked identities. No Owner account exists.
- wallets contains 18 rows, 3 each for BTC, ETH, HT, IDR, TEST and USDT; every asset aggregate has available_units=0 and locked_units=0. ledger=0, positions=0, user_notifications=0.
- Search of actual table names for Koin, round, reservation, policy and outcome returned zero rows. There is no production Koin account, Koin ledger, round, reservation, policy, batch or outcome schema.
- D1 metadata reports production database size 319,488 bytes. Time Travel bookmark GET succeeded and returned 0000031e-00000000-00005141-501b7603bec94dfdc7ca96c6fd14ae74. No restore was invoked.

All seven D1 Studio steps reported rowsWritten=0. No production DDL/DML, migration, seed, provisioning, balance, ledger, round, settlement, user or session mutation occurred. changed_db=false.


---

## Run 181 — main-branch migration and schema source catalog (2026-12-14T17:58:23+07:00, Asia/Jakarta)

See `evidence/run181-database-schema-migration-catalog-20261214-175823wib.md` for the exact 22-file SHA catalog and source-derived table/index/trigger inventory.

- Reopened and verified the authoritative ZIP: exact SHA-256 matched; ZIP integrity PASS; MANIFEST 64/64 files passed SHA-256 and byte-size checks.
- Revalidated main SHA `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`, `wrangler.jsonc` blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`, D1 binding `DB`, database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fetched all 22 current-main migration SQL files. Source DDL declares 18 application tables, 23 explicit named indexes, 15 distinct named triggers and 46 ALTER TABLE statements. No Koin-specific table or migration exists.
- Last live D1 snapshot remains Run 176: 22 applied migrations through `0022_dipay_qris_invoices.sql`; 18 application tables; no Koin schema. A fresh D1 query was unavailable in this non-interactive run, so current applied state is BELUM DIKETAHUI and Run 176 is retained only as historical evidence.
- No production D1 query or write was issued; rows_written=0; changed_db=false. No Worker, public/auth source, users, sessions, balances, ledger, rounds, settlements or secrets changed.
- Audit branch before this update: `audit/gate0-v11` at `504a097b1016d37f7a3b7379b07efec4006b5891`; PR #60 Actions #898 / `49269273113`: validation PASS, `npm run check` PASS, `npm test` 300/300 PASS, deploy SKIPPED.


## Run 182 — production D1 live revalidation attempt (2026-12-14T18:28:18+07:00)

- Current-main `wrangler.jsonc` confirms the configured source binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; blob SHA `e413ba3f6f7005e860617ee98336f97a177cdfd5`.
- A fresh Cloudflare read-only query could not be dispatched because the connected control-plane tool returned `User input required` in the non-interactive run. No SQL was executed.
- The latest live applied-migration evidence therefore remains Run 176: 22 applied migrations through `0022_dipay_qris_invoices.sql`, no Koin-specific schema, and 18 legacy asset wallets. That is a historical snapshot, not a fresh Run 182 fact.
- Run 182 D1 operations: 0 statements; rows_written=0; changed_db=false. No DDL/DML/migration/export/restore occurred.
- Current production `d1_migrations`, `sqlite_master`, row aggregates, and schema state are **BELUM DIKETAHUI** until fresh read-only access is available.


## Run 188 — live production D1 read-only schema snapshot (2026-12-15T00:36:46.563+07:00)

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, read from the existing Worker `DB` binding. SQLite catalog contains **19 tables, 23 indexes, 15 triggers**. `d1_migrations` contains **22 applied migrations**, latest `0022_dipay_qris_invoices.sql` (id 22, applied `2026-12-09 03:28:10`).
- Relevant legacy tables and columns were inspected with SELECT-only catalog queries: `users`, `sessions`, `auth_identities`, `owner_guard`, `auth_attempts`, `audit_logs`, `system_control`, `wallets`, `ledger`, `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `idempotency_requests`, and `user_notifications`.
- `wallets` stores integer `available_units` and `locked_units`; `ledger` stores integer `available_delta` and `locked_delta`, plus reference and idempotency fields. No Koin-specific balance, reservation, round, policy, outcome, or settlement table exists in the inspected schema.
- Aggregate-only `wallets` rows by asset: BTC 3, ETH 3, HT 3, IDR 3, TEST 3, USDT 3. No Koin asset. The meaning of the three `TEST` rows is BELUM DIKETAHUI. Aggregate `ledger` query returned zero rows.
- Because `ledger` is empty and only legacy wallet materialization rows exist, authoritative balance source, integer-unit scaling, reservation/debit semantics, atomicity, retry/restart, double settlement protection, and refresh/reconnect recovery remain **BELUM DIKETAHUI**. Do not reuse legacy wallet rows as Koin balances.
- D1 metadata for all inspected SELECTs: `rows_written=0`, `changed_db=false`; database size reported as 319,488 bytes. No DDL, DML, migration, backup export, or restore was run against production.
- Exact queries and metadata are recorded in `docs/gate0/evidence/run188-live-cloudflare-20261215.md`.


## Run 189 v79 recheck — D1 unchanged after UI rollout (2026-12-15T01:16:59.484+07:00)

- After main workflow #1028 deployed Worker v79, production D1 read-only SELECT recheck returned 22 applied migrations, 0 `owner_guard` rows, 0 `ledger` rows, and 0 `positions` rows. A separate SELECT returned 1 ACTIVE Admin and 3 ACTIVE Member; no Owner role exists.
- Query metadata: `rows_written=0`, `changed_db=false`, size_after `319488`. Worker v79 commit changed `src/ui.js` and tests only; no migration or D1 binding change was present.
- This confirms the prior 19-application-table / 23-index / 15-trigger snapshot remains the latest schema evidence. No Koin schema exists. Koin unit scale, reservations, debit/credit, atomic settlement, retry/restart and restore semantics remain BELUM DIKETAHUI.


## Run 190 — fresh production D1 SELECT-only snapshot (2026-12-15T01:28:51+07:00)

- D1 metadata for `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: production, 319,488 bytes, Cloudflare `num_tables=19`. SQLite catalog returned 20 table objects because it also includes internal `_cf_KV`; 19 are user-managed objects (18 application tables plus `d1_migrations`). Catalog also returned 23 indexes and 15 triggers.
- Applied migrations: 22, latest `0022_dipay_qris_invoices.sql`, applied `2026-12-09 03:28:10`.
- Aggregate roles: ACTIVE Admin 1, ACTIVE Member 3; no Owner. `owner_guard` rows 0. `wallets` rows 18, three each for BTC/ETH/HT/IDR/TEST/USDT; each asset's aggregate `available_units` and `locked_units` is zero. `ledger` rows 0, `positions` rows 0, `user_notifications` rows 0, `idempotency_requests` rows 0.
- A table-name scan using SQLite LIKE predicates returned no Koin/coin/round/winrate/policy/reservation/batch table. The existing `wallets`, `ledger`, `positions` and `idempotency_requests` are legacy structures and do not establish Koin unit scaling, reservation semantics, atomic Koin debit/credit, exactly-once settlement or restart recovery.
- All successful statements were SELECT-only and reported `rows_written=0`, `changes=0`, `changed_db=false`, with `size_after=319488`. No DDL, DML, migration, seed, export or restore was run.
- The unsuccessful exploratory `SELECT COUNT(*) FROM notifications` used a nonexistent table name; the live table is `user_notifications`. SQLite `REGEXP` is unsupported; the corrected LIKE scan succeeded. Both failed statements were read-only.


## Run 192 — local D1 export/restore evidence

- Candidate branch `fix/gate0-owner-guard-main-20261214` includes `tests/d1-export-restore-local.integration.test.mjs`. Exact Actions #1062 / `49385684522` reports subtest 60 PASS.
- The test creates two isolated Wrangler local D1 persistence roots, applies all current migrations to the source, inserts one synthetic Member/KOIN wallet/ledger fixture, exports SQL from source local D1, imports it into a separate empty local D1, and compares exact migration/schema signatures, wallet/ledger values, immutable triggers, and foreign-key checks. A post-restore ledger UPDATE is rejected by the restored immutable trigger.
- The test explicitly requires `--local` and rejects `--remote`; temporary source/restore databases and SQL backup are removed in `finally`. This verifies local backup/restore mechanics and schema/data preservation only.
- Current main contains `.github/workflows/biner-gate0-production-restore.yml` (workflow_dispatch only). It exports production D1 to ephemeral runner storage, restores it to isolated local D1, applies candidate migration 0023, and runs acceptance tests. No run evidence was found for this workflow in the available commit-run query. Presence of GitHub secret `CLOUDFLARE_D1_BACKUP_TOKEN` is BELUM DIKETAHUI; secrets metadata endpoint was not accessible.
- Production D1 was not exported or restored during this run. Production restore capability remains PARTIAL / NO-GO until that workflow has a verified successful run and rollback evidence.

## Run 193 — fresh live D1 schema and aggregate confirmation (2026-12-15T03:53:44+07:00)

- Database metadata: production `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 319,488 bytes, Cloudflare metadata table count 19.
- `d1_migrations` contains 22 applied rows, IDs 1–22, latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`.
- SQLite catalog returns 18 legacy application tables plus `d1_migrations` and internal `_cf_KV`; no Koin account/balance, round, reservation, settlement, Winrate policy, policy snapshot, or batch-quota table exists.
- Fresh aggregate counts: users 1 Admin + 3 Member; Owner 0; `owner_guard=0`; `wallets=18`; `ledger=0`; `positions=0`; `deposit_requests=0`; `withdrawal_requests=0`; `exchange_trades=0`; `user_notifications=0`; `idempotency_requests=0`; `audit_logs=10`.
- Legacy `wallets` / `ledger` remain asset-wallet structures; their unit scaling and materialized balance semantics cannot be reused as Koin semantics. Koin source of truth, integer-cent storage, reservation, settlement and restart recovery remain BELUM DIKETAHUI because the Koin schema/API is absent.
- All successful production statements were SELECT-only and returned `rows_written=0`, `changes=0`, `changed_db=false`; database size remained 319,488 bytes.
- Evidence: `docs/gate0/evidence/run193-live-d1-owner-candidate-review-20261215.md`.


## Run 194 — fresh production D1 read-only confirmation (2026-12-15T04:28:22+07:00)

- Cloudflare D1 Studio read the current `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` using SELECT-only statements.
- Catalog: 19 application tables plus internal `_cf_KV`; 22 applied migrations (IDs 1–22).
- Current aggregates: 1 Admin, 3 Member, 0 Owner; `owner_guard=0`; `wallets=18`; `ledger=0`; `user_notifications=0`.
- The actual catalog contains only legacy `wallets`, `ledger`, `positions`, financial request tables, identity/session, notification, and audit/control tables; no Koin balance, Koin reservation, Koin round, outcome, Winrate policy, snapshot, or batch-quota schema exists.
- D1 Studio metadata for all reads reported `rowsWritten=0`; `changed_db=false` by read-only operation. No production schema or data was modified.


## Run 197 — current D1 schema and auth guard read-only verification — 2026-12-15T00:58:31.084Z (Asia/Jakarta 2026-12-15, 07:58:31)

- Current `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 19 application tables, 22 applied migrations; latest ID 22 `0022_dipay_qris_invoices.sql`.
- `sqlite_master` search returned zero objects matching Koin/Coin, round, Winrate, policy, batch or settlement names. No active Koin ledger/reservation/round schema exists.
- `owner_guard` DDL: `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)`, `owner_user_id TEXT NOT NULL REFERENCES users(id)`. `users` has no unique Owner-role index; application-level guard/transaction checks are essential.
- `auth_attempts` DDL supports the candidate atomic limiter: primary-key `key`, integer `attempts`, `window_started_at`, `blocked_until`; current row count 0.
- Read-only counts: Owner 0, owner_guard 0, legacy wallets 18, ledger 0, positions 0, sessions 3. No balance values or user PII were queried.
- D1 Studio metadata: `rowsWritten=0`; all operations were SELECT-only; `changed_db=false`. Evidence: `docs/gate0/evidence/run197-owner-member-auth-rate-limit-review-20261215.md`.


## Run 198 — production D1 confirmation and candidate schema separation (2026-12-15T08:23+07:00)

- Fresh production read-only inventory: 19 user-visible table objects (18 application tables plus `d1_migrations`); 22 applied migrations, latest `0022_dipay_qris_invoices.sql`.
- Aggregate counts: users 4 (Admin 1, Member 3), `owner_guard=0`, `wallets=18`, `ledger=0`, `positions=0`, deposit/withdrawal/exchange rows 0, `user_notifications=0`, `idempotency_requests=0`, `audit_logs=10`, active sessions 2.
- No Koin account/ledger/reservation, round, outcome, Winrate policy, batch or immutable round-snapshot objects exist in the production catalog. Existing wallet/ledger/positions tables remain the legacy asset domain and are not Koin schema.
- A non-production feature branch has migrations `0023_koin_game_engine.sql`, `0024_winrate_round_policy_snapshot.sql`, `0025_winrate_snapshot_consistency.sql`; these files have not been applied to production. The presence of those candidate files does not change the actual production schema.
- All successful production SQL was SELECT-only. D1 metadata: `rows_written=0`; `changed_db=false`. No migration, DDL, DML, export or restore was run.
- Evidence: `docs/gate0/evidence/run198-backend-candidate-conformance-20261215.md`.


## Run 199 — production D1 read-only refresh (2026-12-15T08:31:42+07:00)

Direct Cloudflare D1 SELECT-only snapshot for existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:

| Item | Current result |
|---|---:|
| Applied migrations | 22 (latest `0022_dipay_qris_invoices.sql`) |
| User-visible tables | 19 (18 application + `d1_migrations`) |
| Users | 4 (1 Admin, 3 Member) |
| Owner / owner_guard | 0 / 0 |
| Sessions | 3 |
| auth_attempts / audit_logs | 0 / 10 |
| Legacy wallets / ledger | 18 / 0 |
| Positions / deposits / withdrawals / exchanges | 0 / 0 / 0 / 0 |
| Idempotency requests / notifications | 0 / 0 |

D1 query metadata: `rows_read=39`, `rows_written=0`, `changes=0`, `changed_db=false`. No migration, DDL, DML, provisioning, export, restore, or production write was performed.

The current catalog still has no Koin account/balance, Koin ledger/reservation, round, result/settlement, Winrate policy, batch, or immutable round snapshot tables. Legacy `wallets`/`ledger` are not a substitute for the closed-loop Koin model.

## Run 200 — live production D1 schema supersedes earlier snapshot

Read-only production catalog now contains 24 tables, including koin_accounts, koin_admin_operations, koin_ledger, koin_policy_audit, koin_policy_batches, koin_policy_control, koin_policy_versions and koin_rounds. Applied migration history is 26, latest 0026_koin_round_stake_limits.sql at 2026-12-15 02:24:06 UTC. Migrations 0023, 0024, 0025 and 0026 were applied during the Gate 0 NO-GO window. Migration 0024 removes positions/trade_open_rate_limits; 0025 removes mou_documents; 0026 adds the 100.00–100,000.00 stake trigger.

Production aggregate counts: 4 users, 0 Owner, 0 owner_guard; 18 legacy wallet rows and 0 legacy ledger rows; 0 Koin accounts, 0 Koin admin operations, 0 Koin ledger events, 0 Koin rounds, 0 policy versions, 0 policy audit events, 0 batches; one global control row with paused=0; stake-bound trigger exists. No production Koin balance or settlement data exists.

The active ZIP does not define minimum/maximum stake. The 100–100,000 range is present in main and production D1 but is not supported by the active authority package. The current API config still advertises max 50,000 while engine/trigger enforce 100,000. Migration actor/command is BELUM DIKETAHUI. This run used SELECT only; rows_written=0; changed_db=false. See evidence/run200-live-production-rebaseline-20261215.md.


## Run 201 — production D1 re-check

Read-only catalog reports 25 user tables and 27 applied migrations; latest `0027_koin_payout_factor_range.sql` at `2026-12-15 02:45:12` UTC. Migration 0027 and current engine allow payout 85–95, while the active README requires 89–95. Migration 0026 enforces stake 100.00–100,000.00, not defined by the active package. Aggregate rows: users 4; sessions 3; Owner 0; owner_guard 0; legacy wallets 18; legacy ledger 0; Koin accounts/admin operations/ledger/policy versions/policy audit/batches/rounds 0; notifications 0. Global control row is unpaused, but no active Global policy exists. Current Time Travel bookmark is available; restore drill and plan retention remain BELUM DIKETAHUI. All queries SELECT-only, `rows_written=0`, `changed_db=false`. Migration actor/command for 0023–0027 remains BELUM DIKETAHUI. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — verified production ledger model

The production schema and current source establish a materialized balance plus immutable ledger model: `koin_accounts.available_cents/reserved_cents` is read by `accountSummary()`; `koin_ledger` records append-only PROVISION, ROUND_RESERVED, ROUND_SETTLED_WIN, and ROUND_SETTLED_LOSS events. No separate reservation table exists; RUNNING rounds and `reserved_cents` hold reservations. Triggers atomically apply provisioning, reserve stake on round insert, and on the one allowed RUNNING→SETTLED transition release reserved stake and credit total payout only on MENANG. The settlement trigger also writes the ledger event. Round creation uses a unique per-user idempotency key; the settlement UPDATE checks status and due time. Recovery is called by `GET /api/koin/account` and the Worker one-minute scheduled handler. These are source/schema semantics, not end-to-end production acceptance: production still has 0 Koin accounts, 0 ledger events and 0 rounds. The payout range remains a critical mismatch (engine/production 85–95 vs README 89–95).

## Run 202 delta — production schema after migration 0028

Read-only D1 inspection now shows 28 applied migrations and 24 application-visible tables. Migration `0028_winrate_multiplier_contract.sql` was applied by GitHub Actions #1232 at `2026-12-15T04:30:11Z`; its Worker deploy followed at `04:30:16Z`. The migration adds payout columns and changes validation/settlement triggers. Its historical-round backfill predicate matched zero rows because `koin_rounds` was empty.

Post-migration aggregate counts: users 4; Owner users 0; `owner_guard` rows 0; Koin accounts 0; Koin admin operations 0; Koin ledger rows 0; Koin policy versions 0; Koin policy audit rows 0; Koin batches 0; Koin rounds 0; legacy wallets 18; legacy ledger rows 0. No Koin balance, ledger, round, or settlement rows were created by this audit.

The migration was a production schema mutation during Gate 0 NO-GO, even though no Koin rows were backfilled. The Cloudflare account audit log showed Worker script update/deploy events but no separate D1 migration event; GitHub Actions #1232 logs provide the migration command/result provenance. SELECT audit queries from this run wrote zero rows.


## Run 207 production schema recheck — 2026-12-15T13:30:08+07:00

- Applied production migration rows: 28, through `0028_winrate_multiplier_contract.sql`; main has 0029/0030 unapplied in production.
- Counts: users 4 (admin ACTIVE 1, user ACTIVE 3), Owner 0, owner_guard 0; Koin accounts 0, ledger 0, rounds 0, policy versions 0, policy batches 0, policy audit 0; legacy wallets 18.
- `koin_accounts` stores `available_cents` and `reserved_cents` as INTEGER. `koin_ledger` stores integer-cent deltas and after-balances and has no-update/no-delete triggers. `koin_rounds` stores stake cents, outcome, policy versions, mode, optional batch fields, immutable snapshot JSON and idempotency key.
- Triggers: Admin operation provisions account + ledger; round insertion reserves stake + ledger; settlement releases reserve and credits win payout on RUNNING→SETTLED. Ledger/account delete/update protections are present.
- Critical contract drift: `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA; `0028` and current engine enforce 85–95%, not ZIP 89–95%. Current main also has 100–100,000 Koin stake bounds; authoritative ZIP does not approve that bound.
- All queries were SELECT/PRAGMA/sqlite_master reads; every result `rows_written=0`, `changed_db=false`.


### Run 208 production D1 count recheck — 2026-12-15T14:27:12+07:00

Cloudflare D1 Studio read-only table listing and scalar SELECT confirm 24 application tables and 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`. Row counts: users=4, Owner=0, owner_guard=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0, policy batches=0, policy audit=0, legacy wallets=18. D1 Studio reports `rowsWritten=0`; no production write was issued and `changed_db=false`.

## Run 209 — production D1 schema and Koin ledger snapshot — 2026-12-15T15:25:00+07:00

- Production D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, has 28 applied migrations through `0028_winrate_multiplier_contract.sql`. Main contains 0029 and 0030; neither is applied to production.
- Cloudflare metadata reports 24 tables; sqlite_master SELECT returns 25 names including internal `_cf_KV`. Current production size 438,272 bytes.
- Counts: Owner 0; owner_guard 0; sessions 3; legacy wallets 18; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; admin operations 0.
- Koin accounts store materialized integer-cent `available_cents` and `reserved_cents`; `koin_ledger` is append-only with no-update/no-delete triggers. Round reserve and settlement triggers update account balances and insert ledger events atomically. These semantics are verified from actual production sqlite_master SQL, but no live Koin data exists to reconcile.
- Production triggers conflict with ZIP: `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA; settlement constraints accept 85–95% profit; stake trigger enforces 100.00–100,000.00 Koin despite the ZIP data/API contract leaving stake min/max BELUM DIKETAHUI; production symbol check still contains legacy .vxc symbols only.
- Current D1 bookmark read-only: `00000374-00000000-00005142-5e95ebca74131bc6fa64748e5e8935c4`. All production queries: rows_written=0, changes=0, changed_db=false. No DDL/DML/migration/restore.

## Run 210 — production D1 read-only schema reconciliation — 2026-12-15T16:38:49+07:00

- Production `d1_migrations` has 28 rows, latest 0028; main migrations 0029 and 0030 are unapplied. `koin_policy_control` has its singleton row; Owner guard and all Koin operational tables are empty.
- Counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, policy versions/batches/audit/admin operations all 0. `owner_guard=0`; active users are 1 Admin and 3 Members.
- Legacy `wallets` has 18 rows across six assets, with zero non-zero available/locked rows; legacy `ledger`, `exchange_trades`, deposits and withdrawals each have zero rows.
- Balance design is materialized `koin_accounts.available_cents/reserved_cents` plus immutable `koin_ledger` events. Insert/settlement triggers move reserved/available balances and append ledger entries; round state transition is guarded from RUNNING to SETTLED. No production Koin balance currently exists to reconcile.
- Schema conflicts: BATCH_QUOTA table fields exist but active triggers reject it; canonical symbol migration 0030 is unapplied; payout checks are 85–95; stake trigger is 100.00–100,000.00 despite the ZIP leaving stake bounds BELUM DIKETAHUI.
- Time Travel bookmark read-only: `00000374-00000000-00005142-5e95ebca74131bc6fa64748e5e8935c4`. Every SELECT in this run reports `rows_written=0`, `changes=0`, `changed_db=false`.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.


## Run 211 — production D1 schema, row-count and trigger revalidation — 2026-12-15T16:57:52+07:00

- Production `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; metadata 24 application tables, 438,272 bytes; applied migration ledger has 28 rows through `0028_winrate_multiplier_contract.sql`. 0029/0030 remain unapplied.
- Read-only row counts: users 4 (1 Admin, 3 Member); owner_guard 0; sessions 3; wallets 18; legacy ledger 0; Koin accounts/ledger/rounds/policy versions/batches/policy audit/admin operations all 0. `koin_policy_control.is_paused=0`, but no Global policy version exists.
- `koin_accounts` materializes `available_cents` and `reserved_cents`; `koin_ledger` is protected by no-update/no-delete triggers. Round reserve/settlement triggers move cents and append ledger entries. No live Koin rows exist for reconciliation.
- Fresh sqlite_master inspection: `koin_policy_versions` schema allows the BATCH_QUOTA enum, but `koin_policy_config_only_winrate` rejects it; `koin_rounds` schema also has BATCH_QUOTA fields, but `koin_round_probability_only` rejects non-PROBABILITY and non-null batch assignment. Production remains probability-only.
- Production `koin_rounds` still limits symbols to legacy `.vxc` identifiers; migration 0030 on main adds canonical symbols but preserves the probability-only trigger. Production payout bounds remain 85–95% profit (total 1.85x–1.95x), not the ZIP's 0.89–0.95 profit. Stake trigger is 100.00–100,000.00 Koin; this range is not specified by the ZIP and remains BELUM DIKETAHUI as an approved rule.
- All successful SQL statements were SELECT-only. D1 metadata for each reported `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration/restore was executed.
- Evidence: `docs/gate0/evidence/run211-live-d1-worker-ci-recheck-20261215-1657wib.md`.


## Run 212 production schema and ledger refresh — 2026-12-15T17:36:12+07:00

Production D1 `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`) has 24 application tables plus Cloudflare/system tables; `d1_migrations` count 28, latest `0028_winrate_multiplier_contract.sql`. SELECT-only counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`, `koin_admin_operations=0`, `owner_guard=0`, Owner users 0, legacy wallets 18. `koin_policy_control` has one unpaused singleton row but no policy version. Every SELECT reported `rows_written=0`, `changed_db=false`. Migrations 0029/0030 remain unapplied. Evidence: `docs/gate0/evidence/run212-live-worker-d1-public-dns-20261215-1736wib.md`.


## Run 213 production D1 SELECT snapshot — 2026-12-15T18:34:34.704+07:00

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Owner rows 0; `owner_guard` rows 0; Koin accounts/ledger/rounds/policy versions/policy batches/Admin operations all 0; legacy wallets 18.
- Query metadata: `rowsRead=51`, `rowsWritten=0`; `changed_db=false`. SELECT-only; no production mutation.
- Current main source and migrations remain ahead of production D1; production is not ready for Member Koin activation.


## Run 213 — production trigger verification — 2026-12-15T18:42:57+07:00

Production D1 `sqlite_master` SELECT confirms 13 Koin triggers. `koin_round_reserve_stake` atomically moves available→reserved and writes `ROUND_RESERVED` on round INSERT. `koin_round_apply_settlement` atomically consumes reserved and credits total payout only for MENANG (zero credit for KALAH), writing `ROUND_SETTLED_WIN/LOSS` on RUNNING→SETTLED. `koin_round_validate_settlement` verifies due time, planned outcome, reserved balance and immutable round/policy fields. Ledger update/delete triggers reject mutation. This confirms DB-trigger settlement and ledger atomicity; it is not a missing-ledger blocker. Query was SELECT-only: rowsWritten=0, changed_db=false. Evidence: `docs/gate0/evidence/run213-koin-trigger-outcome-contract-audit-20261215.md`.


## Run 213 — production table-definition proof — 2026-12-15T18:47:54+07:00

- Actual production `koin_accounts` schema uses integer cents with `available_cents` and `reserved_cents`.
- Actual `koin_ledger` event types are PROVISION, ROUND_RESERVED, ROUND_SETTLED_WIN and ROUND_SETTLED_LOSS; unique (user_id,idempotency_key); ledger update/delete triggers enforce immutability.
- Actual `koin_rounds.symbol` CHECK permits only legacy `.vxc` symbols; canonical BTC/USDT, ETH/USDT, XAU/USD and EUR/USD require migration 0030, not applied in production.
- Actual schema declares BATCH_QUOTA fields/enums, but triggers reject BATCH_QUOTA policy/round inserts. `koin_policy_batches` contains quota/remainder/partial fields but has no engine/API implementation.
- Query SELECT-only, rowsRead=129, rowsWritten=0, changed_db=false. Evidence: `docs/gate0/evidence/run213-koin-trigger-outcome-contract-audit-20261215.md`.


## Run 213 — A/B balance and ledger reconciliation test proof — 2026-12-15T18:54:49+07:00

- Isolated local-D1 integration test creates synthetic Member A/B accounts, verifies B receives 404 for A's round ID, checks separate available/reserved balances and ledger aggregates, tests concurrent settlement and immutable ledger, and verifies A Per User override does not change B's Global policy.
- Test lines 189–222 and 224–261; exact PR #102 Actions #1310 passed 360/360.
- Production D1 remains empty for Koin accounts/rounds/ledger. This closes local A/B ownership/reconciliation evidence, not production provisioning.
- Evidence: `docs/gate0/evidence/run213-member-ab-isolation-integration-audit-20261215.md`.


## Run 214 — fresh production schema and trigger verification — 2026-12-15T19:03:54+07:00

- Fresh read-only D1 inventory: 24 application tables plus Cloudflare internal `_cf_KV`; 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Koin accounts, ledger, rounds, policy versions and policy audit rows are all 0; Owner and owner_guard rows are 0. Query metadata reports `rowsWritten=0`.
- Nineteen Koin/Owner-related triggers were inspected. `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. `koin_round_validate_settlement` constrains win profit to 85–95% and total multiplier to 1.85–1.95, contrary to the authoritative ZIP's 89–95% and 1.89–1.95. `koin_round_validate_stake_bounds` enforces 100–100,000 Koin, but the ZIP does not specify stake bounds; mark BELUM DIKETAHUI as product requirement.
- `koin_rounds.symbol` CHECK still permits legacy `.vxc` symbols; canonical symbols are not reflected in production schema.
- No SQL write, migration, DDL, DML, restore or production mutation was executed.
- Evidence: `docs/gate0/evidence/run214-managed-admin-enumeration-and-live-schema-20261215.md`.


## Run 214 — D1 recovery capability and restore-verifier contract

- Cloudflare D1 GET metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, APAC, 24 tables, 438,272 bytes. A current Time Travel bookmark exists; no restore was executed.
- Main includes a manual `workflow_dispatch` snapshot workflow that exports production read-only and restores/migrates only local D1. No manual run exists; CI #1292 tests workflow source only.
- Migration 0029 seeds 50.00% Global, but the authoritative ZIP does not specify an initial Global percentage. Current 100–100,000 Koin stake trigger is likewise not specified by the ZIP.
- Migration 0030 still rejects BATCH_QUOTA and enforces payout 85–95% / 1.85–1.95, not ZIP 89–95% / 1.89–1.95.
- Production D1 was not exported, restored, migrated or written in this run. Evidence: `docs/gate0/evidence/run214-d1-restore-workflow-review-20261215.md`.

## Run 215 — actual production D1 trigger and balance audit (2026-12-15T19:44:28+07:00)

- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; 28 applied migrations through 0028; Time Travel bookmark `00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1`.
- Current counts: Owner/owner_guard 0; Koin accounts, ledger, rounds, policy versions, batches and policy audit all 0; legacy `wallets` 18.
- Balance is materialized in `koin_accounts.available_cents/reserved_cents`; `koin_ledger` is append-only. The reservation trigger checks available balance before inserting a round, then atomically moves available→reserved and writes `ROUND_RESERVED`. The RUNNING→SETTLED trigger atomically updates reserved/available and writes one win/loss ledger event. Immutable ledger triggers reject UPDATE/DELETE. Round idempotency is unique per user; settlement is conditional on RUNNING and due time.
- Critical schema mismatch: production triggers permit only PROBABILITY and reject BATCH_QUOTA; payout profit range is 85–95% and total multiplier 1.85–1.95, while the ZIP requires 89–95% and 1.89–1.95. A 100–100,000 Koin stake bound is enforced but not specified by the active ZIP.
- Production still has legacy `.vxc` round-symbol constraint. Main migration 0030 adds canonical visual-reference symbols but is not applied; migration 0030 still reinstalls probability-only and 1.85–1.95 payout triggers. Migration 0029 seeds 50% Global Winrate, but the active ZIP does not define an initial default; neither 0029 nor 0030 is applied.
- All reads in this run were SELECT-only; `rows_written=0`, `changed_db=false`. Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — production D1 trigger and footprint revalidation (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Production D1 remains at 24 tables and 28 applied migrations through 0028_winrate_multiplier_contract.sql. Time Travel bookmark is available; no restore was run.
- Current row counts: owner_guard 0; active Owner 0; Koin accounts 0; Koin ledger 0; policy versions 0; policy batches 0; rounds 0; policy audit 0; legacy wallets 18. User role aggregate: active Admin 1, active Member 3.
- Materialized Koin balance is koin_accounts.available_cents/reserved_cents; koin_ledger is the append-only event record. Reservation and settlement triggers atomically update balances and insert ledger events, but no production Koin accounts/ledger/rounds exist.
- Actual production triggers reject BATCH_QUOTA and enforce payout 85–95% / total multiplier 1.85–1.95. They also enforce PROBABILITY-only snapshots. This conflicts with the active ZIP's two distribution modes and payout 0.89–0.95 / total 1.89–1.95.
- The production policy-control singleton is unpaused but no Global policy version exists. Migration 0029/0030 are not applied.
- All reads were SELECT/metadata only; rows_written=0 and changed_db=false.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 218 — production Koin schema and row-count recheck (2026-12-15T21:27:39+07:00)

- Production D1 catalog now confirms the Koin tables are **present**, not absent: `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_versions`, `koin_policy_control`, `koin_policy_audit`, `koin_policy_batches`, and `koin_rounds`.
- Applied migration history is 28 entries through `0028_winrate_multiplier_contract.sql`; catalog contains 24 application tables plus `_cf_KV`.
- Current row counts: users 4; legacy wallets 18; Owner users 0; owner_guard 0; Koin accounts 0; Koin admin operations 0; Koin ledger 0; Koin policy versions 0; Koin policy audit 0; Koin policy batches 0; Koin rounds 0; idempotency requests 0. `koin_policy_control` has one row; its field values were not inspected.
- All statements were SELECT-only; metadata consistently reported `rows_written=0`, `changed_db=false`. No migration, DDL or DML was executed.
- Schema trigger conflict: `koin_round_validate_stake_bounds` requires 10,000–10,000,000 cents (100.00–100,000.00 Koin); the active ZIP does not define this stake range. `koin_round_probability_only` rejects batch identifiers and any mode other than PROBABILITY.
- See `docs/gate0/evidence/run218-d1-contract-and-restore-int64-20261215-2127wib.md` for source blob hashes and exact evidence.


### Run 218 follow-up 2 — policy-control pause state and latest workflow CI (2026-12-15T21:36:40+07:00)

- Read-only `koin_policy_control` schema inspection confirms columns `singleton_id`, `is_paused`, `reason`, `updated_by`, `updated_at`. The sole row has `singleton_id=1`, `is_paused=0`, empty reason; `updated_at=2026-12-15T02:12:53.627Z`. The `updated_by` field was not read. Policy versions and rounds remain zero, so this row alone is not evidence of an active winrate policy.
- Actions #1315 / run `49563720105` on PR head `0f433f7afe82caa492ea66adf7fdaa1b13849307` is confirmed SUCCESS: 30 local migrations, `npm run check`, `npm test` 363/363; production deployment SKIPPED.
- PR #102 now has a follow-up workflow safety guard: `confirm_production_export` must be true, preflight fails otherwise, and the confirmed export uses Wrangler `--skip-confirmation`. Commits: `90d7f0976e5760847898e1fe12ae3d56ba40e755`, `897782de192faac3877f8615cf80b8e9602e7b3c`.
- Current exact head `897782de192faac3877f8615cf80b8e9602e7b3c`; Actions #1316 / run `49564903747` was still IN_PROGRESS at capture, with source pack/install/local migrations complete and validation tests running. No pass claimed for this latest head yet.
- PR #102 still has 0 review submissions and 0 inline review threads; independent human review remains open. No export/restore/rollback was run.
- D1 reads remained SELECT/metadata only: `rows_written=0`, `changed_db=false`.


## Run 219 — direct production catalog and aggregate reconciliation (2026-12-15T21:55:31+07:00)

- Direct SELECT from `sqlite_master`: 25 table objects (24 application tables + internal `_cf_KV`), 31 indexes, 34 triggers. Cloudflare D1 list metadata reported `num_tables=0`; catalog query is treated as the actual schema source.
- `d1_migrations`: 28 rows; latest `0028_winrate_multiplier_contract.sql` at `2026-12-15 04:30:11`. Migrations 0029 and 0030 are absent from production.
- Aggregate counts: users 4; sessions 3; Owner 0; `owner_guard` 0; wallets 18; legacy ledger 0; Koin accounts 0; Koin ledger 0; Koin admin operations 0; policy versions 0; policy control 1; policy audit 0; policy batches 0; rounds 0; notifications 0; auth attempts 0.
- The singleton policy-control row is unpaused (`is_paused=0`) with empty reason; no policy versions or rounds exist. This row does not establish an active policy.
- Every query was SELECT-only; metadata `rows_written=0`, `changed_db=false`.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.

## Run 220 — production D1 catalog and row-count recheck (2026-12-15T22:28:56+07:00)

- Production D1 remains at 28 applied migrations through `0028_winrate_multiplier_contract.sql`; 0029/0030 are not applied.
- 24 application tables plus internal `_cf_KV` and `sqlite_sequence` are present.
- Aggregate rows: users 4; Owner 0; owner_guard 0; legacy wallets 18; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy control 1; policy audit 0; policy batches 0; rounds 0.
- Policy control is unpaused, but no policy version exists. Empty Koin tables mean production transaction/ledger reconciliation remains unproven.
- Trigger inspection: reservation, settlement and immutable-ledger guards exist. The active policy/round triggers reject `BATCH_QUOTA`; table CHECK constraints still retain legacy batch branches. This is recorded as a contract/compatibility mismatch.
- SELECT-only; `rows_written=0`; `changed_db=false`.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 221 - production D1 schema/count recheck (2026-12-15T23:31:45+07:00)

- Fresh SELECT-only D1 Studio inventory: 24 application tables; applied migration head 28 / `0028_winrate_multiplier_contract.sql`.
- Aggregate rows: users 4; Owner users 0; owner_guard 0; sessions 3; legacy wallets 18; Koin accounts 0; Koin ledger 0; policy versions/audit/batches/rounds all 0.
- Actual table definitions: Koin policy schema accepts BATCH_QUOTA, while round symbol CHECK remains the legacy `.vxc` set. Payout checks remain 85..95 and total multiplier 18500..19500.
- Every query was SELECT-only; tool metadata rowsWritten=0; changed_db=false. No personal rows were read.
- Evidence: `docs/gate0/evidence/run221-readonly-source-schema-review-20261215-2331wib.md`.


## Run 222 — fresh production D1 row and trigger recheck (2026-12-16T00:34:32.110+07:00)

- Applied Koin migrations: 0026, 0027 and 0028 only; 0029 and 0030 are not recorded as applied.
- Koin accounts/ledger/policy versions/audit/batches/rounds: all 0. Owner guard 0; active Owner 0; legacy wallets 18; deposits/withdrawals/exchange trades 0.
- `koin_policy_control` singleton exists and is unpaused; no policy-version rows exist.
- Active triggers enforce Global PROBABILITY only, reject BATCH_QUOTA, enforce 85–95% profit / 1.85x–1.95x total, and enforce stake 100.00–100,000.00 Koin.
- The active ZIP requires BATCH_QUOTA and 0.89–0.95 winning profit; it does not specify the stake range. Migration 0029's 50% seed is not applied and is not specified by the active ZIP.
- D1 was SELECT-only; `rows_written=0`; `changed_db=false`.
- Evidence: `docs/gate0/evidence/run222-public-baseline-and-contract-reconciliation-20261216-0034wib.md`.


## Run 223 — current production D1 and source/schema reconciliation (2026-12-16T01:31:53+07:00)

- Production database `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`. Main CI applies through migration 0030 locally; production remains at 0028.
- Direct `sqlite_master` SELECT shows 25 table objects. Koin tables are present, correcting any older statement that the Koin schema is absent.
- Koin data rows: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `koin_rounds=0`. Legacy `wallets=18`; `owner_guard=0`. User role counts: admin=1, user=3.
- `koin_policy_control` exists and is unpaused; no policy version exists, so no effective Global policy can be resolved. No Koin account is provisioned.
- Trigger source confirms BATCH_QUOTA is rejected at both policy insert and round insert; payout trigger enforces 85–95% profit; stake trigger enforces 100.00–100,000.00 Koin (not specified by active ZIP).
- Time Travel bookmark is available but no restore was performed. All queries were SELECT-only; rows_written=0; changed_db=false.
- Evidence: `docs/gate0/evidence/run223-authority-source-d1-ci-reconciliation-20261216-0131wib.md`.


## Run 224 — fresh production D1 snapshot and trigger proof (2026-12-16T02:24:53.222+07:00)

- Database metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version production, 24 tables, 438272-byte file, APAC.
- Applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`; 0029/0030 remain unapplied in production.
- Current row counts: Koin accounts 0; Admin Koin operations 0; Koin ledger 0; policy versions 0; policy audit 0; policy batches 0; rounds 0; Owner guard 0; legacy wallets 18. `koin_policy_control` has one unpaused singleton row with empty reason and null updater; without any policy-version row it is not an effective Global policy.
- Direct sqlite_master inspection confirms active triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA; payout trigger enforces 85–95% profit / 1.85x–1.95x total; stake trigger enforces 100.00–100,000.00 Koin.
- D1 Studio SELECT metadata for every read reports rowsWritten=0; no DDL/DML, export, migration or restore; changed_db=false.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


## Run 226 — direct production schema/count revalidation

- D1 Studio queried `sqlite_master`, migration history and counts using SELECT only. Applied migrations remain 28, latest `0028_winrate_multiplier_contract.sql`; tables remain 24.
- Counts: Owner users 0, owner_guard 0, Koin accounts/ledger/policy versions/policy batches/rounds 0, legacy wallets 18.
- Active triggers directly prove Global/Per User policy insert rejects BATCH_QUOTA; round insert requires PROBABILITY and no batch ID; settlement requires 85–95% win profit / 1.85x–1.95x total; stake range is 100–100,000 Koin. Active ZIP requires 89–95% profit and does not specify the enforced min/max.
- No migration, DDL or DML executed. Query metadata rowsWritten=0; changed_db=false.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 authority correction

- Active ZIP requires both `PROBABILITY` and `BATCH_QUOTA` (README line 172; Master decision lines 67–69; Admin Winrate spec lines 46–48). Production trigger `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA, so production schema is incompatible with the active contract.
- Active ZIP payout factor is 0.89–0.95 (total 1.89x–1.95x); production trigger still enforces 0.85–0.95 (total 1.85x–1.95x).
- The 100–100,000 Koin DB stake bounds are not specified as hard bounds in the active ZIP; only 250/500/1000/2500 presets are documented. Treat those DB bounds as unapproved pending the Gate 0 decision matrix.


### Run 227 — fresh production D1 schema/count/trigger snapshot

- D1 Studio SELECT confirms 24 tables, 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Current counts: `owner_guard=0`, Owner users=0, Admin users=1, Member users=3, Koin accounts=0, Koin ledger=0, policy versions=0, policy batches=0, rounds=0, legacy wallets=18.
- Trigger definitions re-read directly from `sqlite_master`: Global policy insert rejects non-PROBABILITY mode/batch size; round insert rejects BATCH_QUOTA and batch IDs; settlement enforces 85–95% win-profit / 1.85x–1.95x total; stake trigger enforces 100–100,000 Koin.
- Active ZIP requires BATCH_QUOTA and payout factor 0.89–0.95 (total 1.89x–1.95x); active ZIP does not establish the database's hard 100–100,000 Koin bounds. Schema remains incompatible.
- Current Time Travel bookmark: `0000037a-00000000-00005142-7dfac9e1208e58b9178167f6ed4e1552`. Bookmark movement alone is not a data-write indicator; Cloudflare documents that internal maintenance can advance bookmarks without application SQL writes.
- Every SQL query returned `rowsWritten=0`; `changed_db=false`. No migration, DDL, DML, export, restore or production write.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md); [Cloudflare Time Travel documentation, updated 8 Dec 2026](https://developers.cloudflare.com/d1/reference/time-travel/).

## Run 228 — fresh production schema and trigger contract recheck

- Cloudflare D1 Studio SELECT inspected `sqlite_master`, migration ledger, role aggregates and critical Koin row counts. 24 application tables plus internal `_cf_KV`; 56 table/index objects. Applied migrations=28, latest `0028_winrate_multiplier_contract.sql`.
- Counts: Owner guard 0; Owner users 0; ACTIVE Admin 1; ACTIVE Members 3; Koin accounts 0; Koin ledger 0; policy versions 0; policy batches 0; policy audit 0; rounds 0; legacy wallets 18.
- The current table definitions contain BATCH_QUOTA enum/check fields in `koin_policy_versions` and `koin_rounds`; `koin_policy_batches` contains per-scope quota, allocated count, remainder and rounding fields. This is schema presence only.
- Fresh trigger inspection confirms `koin_policy_config_only_winrate` rejects Global modes other than PROBABILITY; `koin_round_probability_only` rejects non-PROBABILITY or non-null batch fields. Therefore BATCH_QUOTA cannot be accepted by the active production write contract despite the table columns.
- `koin_round_validate_settlement` enforces `win_profit_percent BETWEEN 85 AND 95`, total multiplier 1.85x–1.95x and the corresponding rounded integer-cent formula. `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin. Active ZIP requires 0.89–0.95 profit (1.89x–1.95x total) and does not establish those hard stake bounds.
- Reservation trigger transfers stake from available to reserved and records an immutable `ROUND_RESERVED` ledger event. Settlement trigger consumes reserved stake, credits total payout only for MENANG, and writes one immutable settlement event. The conditional RUNNING→SETTLED guard and uniqueness keys are present; production contains no Koin accounts/rounds to prove a live end-to-end lifecycle.
- All SQL was SELECT-only; `rowsWritten=0`; `changed_db=false`. No DDL/DML, migration, export or restore.
- Evidence: Run 228 report and D1 Studio trigger result, `docs/gate0/evidence/run228-public-v89-d1-refresh-20261216-0527wib.md`.

 
## Run 231 — fresh production D1 schema, trigger and balance-source recheck (2026-12-16T06:27:18+07:00)

- Production D1 `biner-db`: 24 tables, storage version production; applied migration head 28 / `0028_winrate_multiplier_contract.sql`. Migrations 0029 and 0030 exist on main but are not applied.
- Counts: Owner 0, Admin 1, Member 3, sessions 3, owner_guard 0, legacy wallets 18, legacy ledger 0. Koin accounts/admin operations/ledger/policy versions/policy audit/policy batches/rounds are all 0. Policy-control singleton exists with `is_paused=0`; no effective Global policy exists.
- `accountSummary` reads materialized `koin_accounts.available_cents` and `reserved_cents`; it does not aggregate ledger rows. Reserve and settlement triggers update those columns and insert immutable ledger entries. With zero Koin rows, no production reconciliation acceptance is possible.
- Table CHECKs allow BATCH_QUOTA columns, but `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject it. Settlement trigger still enforces 85–95% win profit / 1.85x–1.95x total; active ZIP requires 0.89–0.95 / 1.89x–1.95x.
- Production `koin_rounds.symbol` CHECK permits only legacy `.vxc` symbols; current API accepts the four canonical symbols. Migration 0030, which expands symbols, is not applied.
- Migration 0029 seeds a 50% Global policy, but the active 11 December ZIP does not define the initial percentage; migration 0029 is unapplied and its 50% seed is not an approved active-package fact.
- Hard stake bounds 100–100,000 Koin exist in source and triggers but are not defined as hard bounds in the active ZIP.
- D1 bookmark read: `0000037a-00000000-00005142-7dfac9e1208e58b9178167f6ed4e1552`; no export/restore. SELECT-only, rows_written=0, changed_db=false.
- Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).


## Run 232 — fresh production SELECT snapshot (2026-12-16T07:33:24+07:00)

- Applied migrations: 0001–0028 only. D1 has 24 application tables.
- Counts: users 4 (1 admin, 3 user, 0 owner); owner_guard 0; koin_accounts 0; koin_ledger 0; koin_admin_operations 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0; koin_rounds 0; koin_policy_control 1 with is_paused=0; legacy wallets 18; deposit/withdrawal requests 0.
- Active triggers enforce PROBABILITY-only distribution, disallow batch IDs/positions, require 18,500–19,500 bp total multiplier, and accept 85–95% win-profit. These constraints conflict with the active package's BATCH_QUOTA option and 89–95% profit / 18,900–19,500 bp total multiplier.
- All SQL was SELECT-only: every query reports rows_written=0 and changed_db=false. No PII was queried; no schema/data was changed.


## Run 232 — pause enforcement is not atomic in current source (2026-12-16T07:38:42+07:00)

Current `src/koin-engine.js` line 230 resolves GLOBAL pause before the round insert at line 262. The active production `koin_round_validate_reservation` trigger validates initial state and available balance, but does not inspect `koin_policy_control`; no trigger closes the race. Draft PR #103 adds a same-statement conditional insert requiring the singleton control row to exist and be unpaused. Production D1 remains unchanged; no DDL/DML was run.


### Run 232 CI closeout (2026-12-16T07:39:59+07:00)

The non-production PR #103 candidate's conditional round INSERT passed 348/348 tests. This does not alter production triggers or schema; production remains at migrations 0001–0028 with no DDL/DML in this run. The deployed trigger contract still lacks atomic GLOBAL pause enforcement and still conflicts with active ZIP distribution/payout rules.


## Run 232 — pending migration 0029/0030 review (2026-12-16T07:41:41+07:00)

- Production D1 remains at 0028. Migration 0029 (`824f4ec61874d6f3b60dfa7abe1f58f91b84098d`) seeds a GLOBAL 50.00% policy and cites a 15 Dec decision; the active 11 Dec ZIP does not specify that initial default, so the default is BELUM DIKETAHUI and 0029 is not approved for application.
- Migration 0030 (`51fbf26192e2f14c321256c55307ba8fad6dff40`) rebuilds `koin_rounds` to add canonical symbols, but its `koin_round_probability_only` trigger still rejects BATCH_QUOTA; it also keeps 85–95% / 1.85x–1.95x payout bounds. It is not sufficient for the active package.
- Main source accepts canonical symbols while production D1 at 0028 still has the legacy .vxc-only round-symbol constraint. No migration was run; rows_written=0; changed_db=false.


## Run 232 — live sqlite_master confirmation (2026-12-16T07:41:41+07:00)

A fresh SELECT from production `sqlite_master` confirms `koin_rounds.symbol` is still restricted to legacy .vxc symbols; the table CHECK allows BATCH_QUOTA fields but live trigger `koin_round_probability_only` rejects all BATCH_QUOTA/batch rows. The same trigger and settlement trigger enforce 18,500–19,500 bp and 85–95% win-profit. Applied ledger is 28 migrations through 0028. Query metadata: rows_written=0; changed_db=false.


## Run 233 — live trigger and contract revalidation (2026-12-16T08:28:58+07:00)

- Re-read live D1 trigger definitions: `koin_round_validate_reservation` checks available balance; `koin_round_reserve_stake` transfers available → reserved and writes `ROUND_RESERVED`; `koin_round_validate_settlement` enforces RUNNING → SETTLED, planned-outcome equality and immutable policy snapshot; `koin_round_apply_settlement` consumes reserved balance and writes one win/loss ledger event. `koin_admin_operation_apply` creates/provisions the account and writes PROVISION ledger event. Ledger and policy audit/version immutability triggers are present.
- These database-trigger semantics are structurally mapped, but production has 0 Koin accounts, 0 Koin ledger rows, 0 admin operations and 0 rounds; end-to-end production reconciliation remains unproven.
- Current applied schema is still 0001–0028. The live symbol CHECK is legacy `.vxc` only; current main API accepts canonical symbols. Migration 0030 is pending and still leaves BATCH_QUOTA/payout triggers incompatible. Migration 0029's 50% seed remains unapproved by the active ZIP.
- Live triggers still reject BATCH_QUOTA, enforce 85–95% win profit / 1.85x–1.95x total and hard stake bounds 100–100,000 Koin. The active contract requires 89–95% / 1.89x–1.95x and leaves stake min/max BELUM DIKETAHUI.
- D1 SELECT-only evidence: rows_written=0; changed_db=false. No migration or DDL/DML.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).


## Run 234 — fresh production D1 snapshot (2026-12-16T09:28:09+07:00)

- Read-only Cloudflare D1 API confirms database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`; applied migration ledger remains 0001-0028, latest `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: users 4 (1 ACTIVE admin, 3 ACTIVE user); Owner 0; `owner_guard=0`; `koin_accounts=0`; `koin_ledger=0`; `koin_admin_operations=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; `koin_rounds=0`; `koin_policy_control=1` with `is_paused=0`; legacy wallets 18; legacy ledger/deposit/withdrawal/exchange rows 0.
- Live `sqlite_master` still shows reservation/settlement/provisioning triggers and immutable ledger/policy/audit guards. Zero Koin accounts and rounds means production end-to-end reconciliation remains unproven.
- Live triggers still reject BATCH_QUOTA and enforce 85-95% win profit / 1.85x-1.95x total multiplier. Live symbol CHECK remains legacy .vxc-only. Pending 0030 does not fix the mode/payout mismatch; pending 0029 seeds 50% Global without an active-package default.
- All SQL statements were SELECT-only. Every query reported `rows_written=0`; `changed_db=false`. No DDL/DML, migration, export, restore, provisioning or production write occurred.
- Evidence: [Run 234](evidence/run234-live-worker-d1-contract-ci-20261216-0928wib.md).


## Run 235 — live production D1 and pause-control recheck (2026-12-16T10:28:00+07:00)

- Cloudflare D1 read-only schema query returned 24 application tables and active trigger definitions. Applied migration ledger remains 0001–0028, latest `0028_winrate_multiplier_contract.sql`.
- Counts: 1 ACTIVE admin, 3 ACTIVE users, 0 Owner, `owner_guard=0`; `koin_accounts=0`; `koin_ledger=0`; `koin_admin_operations=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; `koin_rounds=0`; `koin_policy_control=1` with `is_paused=0`; `wallets=18`.
- Live `koin_round_probability_only` trigger rejects BATCH_QUOTA and checks the current payout snapshot at 1.85x–1.95x. Settlement trigger retains 85–95% profit bounds. The active ZIP requires BATCH_QUOTA and 0.89–0.95 profit (1.89x–1.95x total return).
- Main `src/koin-engine.js` still has a pause check separated from the round INSERT. Candidate PR #103 changes the insert to conditional `INSERT ... SELECT`; new SQLite D1 integration regression verifies a pause injected at that exact boundary blocks a Member with PER_USER override without changing account or ledger rows.
- Production SQL was SELECT-only. All query metadata: rows_written=0; changed_db=false. No migration, DDL/DML, provisioning, export, restore or production write.
- Evidence: [Run 235](evidence/run235-global-pause-d1-race-20261216-1028wib.md).

## Run 237 — production D1 schema/count recheck

- Cloudflare D1 Studio read-only inventory returns 24 application tables, including all eight Koin tables. Applied migration count is 28; latest is 0028_winrate_multiplier_contract.sql.
- Aggregate SELECT: Owner 0; owner_guard 0; koin_accounts 0; koin_ledger 0; koin_policy_versions 0; koin_policy_batches 0; koin_rounds 0; legacy wallets 18; koin_policy_control singleton 1, is_paused=0. No PII values were selected.
- sqlite_master SELECT confirms the current policy and round triggers still reject BATCH_QUOTA and enforce the 85–95% payout range / 1.85x–1.95x total multiplier. The live stake trigger retains 100–100,000 Koin bounds, which the active contract does not establish as hard limits.
- Koin balance source remains materialized koin_accounts.available_cents/reserved_cents; ledger triggers mirror reserve, settlement and provisioning events. With zero Koin accounts/ledger/rounds, no production reconciliation or recovery behavior has been exercised.
- Query metadata: rowsWritten=0; run changed_db=false. No DDL/DML, migration, export, restore, provisioning or production write. Evidence: [Run 237](evidence/run237-production-koin-trigger-owner-ci-20261216-1223wib.md).


## Run 238 — fresh production D1 inventory and trigger contract (2026-12-16T13:41:12+07:00)

- Cloudflare D1 Studio was used for SELECT-only inventory, migration lookup, per-table counts and trigger definitions. Returned 24 application tables plus SQLite internal `sqlite_sequence`; applied migration count remains 28, latest `0028_winrate_multiplier_contract.sql`.
- Operational counts: `koin_accounts=0`, `koin_ledger=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_rounds=0`.
- Live `koin_policy_config_only_winrate` accepts only `PROBABILITY`; batch configuration is rejected. Live `koin_round_probability_only` rejects non-PROBABILITY rounds/batch fields and requires the current payout snapshot range 18,500–19,500 bp. Live `koin_round_validate_settlement` enforces 85–95% profit and 18,500–19,500 bp total multiplier.
- Live `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 internal cents. Main source `src/koin-engine.js:197-198` expresses the same 100–100,000 Koin bounds; `migrations/0026_koin_round_stake_limits.sql:7` creates the trigger.
- The active package does not establish a hard minimum/maximum stake. The 100–100,000 bounds are implementation facts, not an approved product limit; minimum/maximum remain **BELUM DIKETAHUI**.
- The active package requires BATCH_QUOTA and payout factor 0.89–0.95 (1.89x–1.95x total return). Current source `src/koin-engine.js:137,187-188` and applied migration `0028_winrate_multiplier_contract.sql:6,10,24-29,40-44,58-60,102-105` still hardcode PROBABILITY and 85–95% / 1.85x–1.95x.
- No migration, DDL/DML, provisioning, export, restore or production write occurred. Query metadata: `rows_written=0`; `changed_db=false`.
- Evidence: [Run 238 public pixel diff and Koin trigger report](evidence/run238-public-pixel-diff-production-koin-trigger-20261216-1341wib.md).



## Run 239 — production Koin schema and migration reconciliation — 2026-12-16T14:25:01+07:00

- Production `biner-db` is at 28 applied migrations through `0028_winrate_multiplier_contract.sql`; 0029 and 0030 are present in main but unapplied.
- The GLOBAL pause-control singleton exists and is unpaused. GLOBAL policy versions, PER_USER policy versions, Koin accounts, ledger, policy audit, policy batches, rounds and Admin operations all have zero rows. Active Owner and `owner_guard` also have zero rows.
- Production `koin_rounds` still has the historical `.vxc` symbol CHECK. Main source accepts only the four canonical symbols; migration 0030 is needed for schema compatibility but is not applied. The active Worker v89 source commit is not exposed in version metadata, so live request behavior is not inferred from main source.
- Production triggers enforce PROBABILITY-only and payout 85–95% / total 1.85x–1.95x. Stake trigger is 100.00–100,000.00 Koin. The active ZIP requires BATCH_QUOTA and 0.89–0.95 profit; it does not define stake bounds or a 50% initial GLOBAL default.
- Migration 0029 would seed 50.00% GLOBAL based on a 15 December rationale not contained in the active ZIP. Migration 0030 changes symbols but retains PROBABILITY-only and 85–95% payout triggers.
- All statements were SELECT-only; `rowsWritten=0`; `changed_db=false`. See [Run 239 evidence](evidence/run239-outcome-contract-reconciliation-20261216-1425wib.md).

## Run 240 — fresh production D1 schema and count verification — 2026-12-16T15:29:40+07:00

- Latest d1_migrations row is 0028_winrate_multiplier_contract.sql (ID 28). SELECT for 0029_seed_global_winrate_50.sql and 0030_koin_canonical_market_reference_symbols.sql returns no rows.
- koin_rounds table still has the old .vxc symbol CHECK. Its table CHECK admits PROBABILITY/BATCH_QUOTA structurally, but active trigger koin_round_probability_only rejects BATCH_QUOTA and non-null batch_id/batch_position.
- koin_policy_config_only_winrate rejects GLOBAL policies other than PROBABILITY and rejects PER_USER distribution/batch fields.
- koin_round_validate_settlement enforces profit 85–95% and total multiplier 18,500–19,500 bp. koin_round_validate_stake_bounds enforces 100.00–100,000.00 Koin.
- Current counts: active Owner 0; owner_guard 0; koin_accounts 0; koin_ledger 0; koin_policy_versions 0; koin_policy_batches 0; koin_rounds 0; koin_admin_operations 0; legacy wallets 18. Global pause singleton exists and is_paused=0.
- Each successful D1 request was a single SELECT; rows_written=0, changes=0, changed_db=false. No schema/data write, migration, export or restore.
- Active-ZIP acceptance matrix: [ACCEPTANCE_MATRIX_ACTIVE_ZIP.md](ACCEPTANCE_MATRIX_ACTIVE_ZIP.md). Evidence: [Run 240](evidence/run240-spec-drift-trace-20261216-1529wib.md).

## Run 245 — fresh production D1 read-only snapshot (2026-12-16T20:43:06+07:00)

- Latest applied migration remains ID 28, `0028_winrate_multiplier_contract.sql`; 28 migrations total.
- Role counts: Owner 0, Admin 1, Member 3. `owner_guard` rows 0; active Owner sessions 0.
- Koin counts: accounts 0; ledger 0; policy versions 0; policy batches 0; policy audit 0; rounds 0; Admin operations 0.
- The read was one SELECT using the existing D1 API. Metadata: `rows_written=0`, `changes=0`, `changed_db=false`. No migration, DDL, DML, provisioning, export, or restore was run.
- The 0029/0030 migrations remain unapplied in production. Existing 0028 constraints remain incompatible with the active ZIP's BATCH_QUOTA and 0.89–0.95 profit contract; see Run 241 for the source/trigger trace.
- Evidence: [Run 245](evidence/run245-owner-session-revocation-qa-20261216-2043wib.md).

## Run 248 — live production D1 schema and row-count refresh (2026-12-16T22:36:10+07:00)

- Production DB biner-db / UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 has 28 applied migrations through 0028_winrate_multiplier_contract.sql and 26 tables.
- Read-only counts: users 4 (1 active Admin, 3 active Members), Owner 0, owner_guard 0; Koin accounts 0, Koin ledger 0, Koin rounds 0, policy versions 0, policy audit 0, policy batches 0.
- Legacy tables remain present: wallets 18 rows; legacy ledger, deposit_requests, exchange_trades, withdrawal_requests each 0 rows.
- Trigger inspection: koin_round_probability_only rejects BATCH_QUOTA and any batch ID/position. koin_round_validate_stake_bounds enforces 100.00–100,000.00 Koin. The active ZIP specifies 250/500/1,000/2,500 presets but no explicit minimum/maximum, so product limits remain BELUM DIKETAHUI.
- Settlement trigger currently accepts win_profit_percent 85–95 and total_multiplier_bp 18500–19500, not the active ZIP's 89–95% and 1.89x–1.95x.
- All D1 queries were SELECT-only: rows_written=0, changed_db=false. No schema/data changes.

## Run 248 addendum — unapplied migration authority review (2026-12-16T22:39:33+07:00)

- Current main contains migration files 0029 and 0030; production remains applied through 0028.
- 0029_seed_global_winrate_50.sql seeds a Global target of 50.00%. The active ZIP does not specify an initial Global percentage; it specifies only the 0–100% range and Global default scope. Initial value remains BELUM DIKETAHUI. Do not apply 0029 as a production seed without an active-package decision.
- 0030_koin_canonical_market_reference_symbols.sql adds the four canonical visual-reference symbols, but keeps historical .vxc values and does not fix the BATCH_QUOTA trigger or payout range. Production has not applied it.
- No DDL/DML or migration was executed in this audit.

## Run 249 — active production D1 constraints and counts (2026-12-16T23:25:40+07:00)

- Production D1 remains at 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`.
- Fresh SELECT counts: owner_guard 0; Owner users 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; Global/Per User policies 0; policy batches 0; legacy wallets 18; legacy ledger 0; notifications 0.
- Active trigger `koin_policy_config_only_winrate` rejects `BATCH_QUOTA`: GLOBAL requires PROBABILITY and null batch_size; PER_USER requires null distribution mode and null batch_size.
- Active trigger `koin_round_probability_only` requires PROBABILITY and null batch_id/batch_position.
- Active settlement trigger permits win_profit_percent 85–95 and total multiplier 18,500–19,500 bp. Active ZIP requires 89–95 and 18,900–19,500 bp.
- Active stake trigger enforces 100–100,000 Koin. The active ZIP does not define explicit round min/max; approval is BELUM DIKETAHUI.
- D1 query metadata: first SELECT rows_read=51, rows_written=0, changes=0, changed_db=false; trigger SELECT rows_read=128, rows_written=0, changes=0, changed_db=false.
- No DDL/DML, migration, seed, provisioning, restore or production data mutation.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).



## Run 250 — current production schema and trigger semantics (2026-12-17T00:36:29+07:00)

- Fresh D1 inventory: 24 tables. Applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`; 0029/0030 not applied.
- Counts: Owner guard 0; roles 1 Admin / 3 Member / 0 Owner; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; Admin operations 0; policy-control singleton 1; legacy wallets 18.
- Koin schema semantics are now source-verifiable: materialized account cents; immutable unique-key ledger; INSERT reservation trigger; RUNNING-to-SETTLED validation and settlement trigger; outcome restricted to MENANG/KALAH. However, all operational Koin tables are empty, so live reconciliation and recovery remain unproven.
- Important active-trigger conflict: `koin_policy_config_only_winrate` rejects GLOBAL BATCH_QUOTA; `koin_round_probability_only` rejects non-PROBABILITY rounds. The schema columns alone do not make batch mode executable.
- Current D1 symbol CHECK allows only legacy .vxc values. Payout CHECK/settlement trigger allow 85–95%, conflicting with the ZIP's 89–95%.
- In-memory SQLite replay of the exact production trigger/constraint logic reproduced BATCH_QUOTA rejection, 85/88 payout acceptance, and canonical-symbol rejection. See [Run 250 evidence](evidence/run250-production-worker-schema-and-outcome-repro-20261217-0036wib.md).
- Production D1 reads only: `rows_written=0`; `changed_db=false`.


## Run 256 — Production policy control and trigger comparison (2026-12-17T04:39:25+07:00)

- Read-only production control query: `koin_policy_control` singleton row exists with `is_paused=0`, empty reason and no updater. There are no active policy-version or policy-audit rows; Koin accounts, ledger and rounds remain empty.
- Production trigger `koin_policy_config_only_winrate` rejects Global BATCH_QUOTA; `koin_round_probability_only` rejects non-PROBABILITY rounds and batch identifiers. The table/schema fields for batches exist but active trigger/API behavior prevents use.
- Production settlement trigger and source enforce 85–95% win-profit and 1.85x–1.95x total, conflicting with active ZIP's 89–95% / 1.89x–1.95x. Source/trigger stake bounds are 100–100,000 Koin; active package does not define these limits.
- All reads SELECT-only; rows_written=0; changed_db=false. Evidence: [Run 256](evidence/run256-admin-winrate-scope-pause-snapshot-audit-20261217-0439wib.md).


## Run 257 — Atomic reservation/settlement and schema drift (2026-12-17T04:42:04+07:00)

- Production balance source is materialized `koin_accounts.available_cents/reserved_cents`; ledger rows store immutable deltas and resulting balances. Reservation trigger moves available→reserved and writes `ROUND_RESERVED`; settlement trigger releases reserved, credits only MENANG, and writes one settlement event. Both triggers execute as part of the parent D1 statement. Ledger UPDATE/DELETE triggers reject mutation.
- Unique constraints observed in production table DDL: per-user round idempotency, per-user ledger idempotency, and per-actor Admin operation idempotency. Concurrent settlement and failed-update retry are covered by existing synthetic tests.
- Recovery: one-minute cron plus authenticated account/round/ledger GETs call `settleDueRounds`; failed updates leave RUNNING for retry. No automatic refund on technical failure.
- Production has 28 applied migrations through 0028, while current main contains 0029 and 0030. Production `koin_rounds.symbol` CHECK allows only legacy .vxc values; current API accepts BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Exact CHECK reproduced locally: all four API symbols rejected. Migration 0030 is unapplied.
- Migration 0029 seeds Global 50%, but active ZIP does not define the initial percentage; mark BELUM DIKETAHUI and do not apply.
- Evidence: [Run 257](evidence/run257-round-lifecycle-recovery-and-production-schema-drift-20261217-044204wib.md).


## Run 262 — fresh production D1 schema and account-state verification (2026-12-17T05:28:23+07:00 (Asia/Jakarta))

- Read-only sqlite_master query returned 25 tables total: 23 application tables, d1_migrations and internal _cf_KV. The Koin tables are present; older statements that no Koin tables existed are historical snapshots and are superseded by this current inventory.
- d1_migrations contains 28 applied rows; latest is 0028_winrate_multiplier_contract.sql. Migrations 0029 and 0030 remain unapplied in production.
- Current aggregate counts: owner_guard 0; active Owner 0; active Admin 1; active Member 3; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; policy batches 0; Admin operations 0; policy-control singleton 1.
- All three D1 Studio steps were SELECT-only. Each returned rows_written=0; changed_db=false. No user identifiers or personal records were selected.
- Koin tables therefore exist but contain no operational account, balance, ledger, policy, batch or round data. Live reconciliation/recovery remains unproven.
- Production source/schema incompatibilities remain: 0029/0030 not applied; canonical API symbols fail the production .vxc-only CHECK; BATCH_QUOTA is rejected by triggers; payout remains 85–95% / 1.85x–1.95x rather than the active ZIP's 89–95% / 1.89x–1.95x.
- Evidence: [Run 262 API/D1 evidence](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md). Production schema and data were not changed.


## Run 263 — production/main migration drift (2026-12-17T06:38:31+07:00)

- Current main has 30 migrations; production D1 has 28 applied through 0028. Missing: `0029_seed_global_winrate_50.sql` and `0030_koin_canonical_market_reference_symbols.sql`.
- 0029 seeds one default GLOBAL 50.00% PROBABILITY policy and its immutable audit event only if none exists. Production has zero `koin_policy_versions` and zero `koin_policy_audit` rows.
- 0030 expands the `koin_rounds.symbol` CHECK to canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` while retaining historical .vxc values. Production migration 0028 still has only six .vxc values; current main handler returns canonical symbols unchanged and binds them to INSERT. Deployed Worker v89 source mapping remains BELUM DIKETAHUI.
- Production migration 0028 triggers block BATCH_QUOTA even though the table/columns permit it: GLOBAL policy trigger requires PROBABILITY/no batch_size; round trigger requires PROBABILITY/no batch_id/no batch_position. Production batch rows: 0.
- Production settlement trigger allows `win_profit_percent` 85–95 and total multiplier 18,500–19,500 bp; active contract requires 89–95% and 18,900–19,500 bp. No corrective migration exists on current main (latest is 0030).
- Production counts: Owner/guard 0/0; Admin 1; Members 3; legacy wallets 18; Koin accounts/ledger/rounds/policies/batches/audit all 0. D1 SELECT metadata rows_written=0, changed_db=false.
- Local synthetic SQLite reproduction confirmed canonical symbol rejection on the production 0028 CHECK, GLOBAL/round BATCH_QUOTA rejection by production trigger predicates, and acceptance of payout values 85/88 by the current lower bound. No production DDL/DML/migration executed.


## Run 264 — production D1 schema/count revalidation (2026-12-17T07:27:03+07:00)

- Cloudflare metadata confirms `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production version, 438,272 bytes, metadata `num_tables=24`; SQLite catalog counts 25 non-`sqlite_%` tables including internal `_cf_KV`.
- Applied migration head remains `0028_winrate_multiplier_contract.sql`; 0029 and 0030 are unapplied. Latest timestamp: `2026-12-15 04:30:11`.
- Aggregate counts: active Owner 0, owner_guard 0, legacy wallets 18, Koin accounts/ledger/rounds 0, policy versions/batches/audit 0; global control singleton `is_paused=0`.
- Live `users` schema uses `status='ACTIVE'`, not `is_active`; corrected Owner aggregate query returned 0. No PII selected.
- Every production query was SELECT-only; `rows_written=0`; `changed_db=false`. No schema/data mutation occurred. Evidence: [Run 264](evidence/run264-pr102-ci-and-d1-contract-recheck-20261217-0727wib.md).

## Run 266 — production schema, triggers and data counts (2026-12-17T09:27:59+07:00)

Production D1 identity: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Read-only schema inspection shows 24 application tables plus Cloudflare's internal table, 34 triggers total, and 28 applied migrations. Latest applied migration remains 0028; migrations 0029 and 0030 are present on main but are not applied to production.

Relevant Koin trigger inventory (16 Koin-related triggers):
- koin_admin_operation_apply and koin_admin_operation_validate_user: provisioning operation validation/application.
- koin_round_reserve_stake and koin_round_validate_reservation: reserve stake on accepted round insert and validate available balance.
- koin_round_apply_settlement and koin_round_validate_settlement: consume reserved stake and apply terminal result/payout on the conditional settlement transition.
- koin_round_probability_only and koin_policy_config_only_winrate: reject non-PROBABILITY distribution mode.
- Policy, ledger, admin-operation, and batch immutability triggers prevent updates/deletes to protected records.
- koin_round_validate_stake_bounds enforces 100.00–100,000.00 Koin in the current schema. These limits are not specified in the active ZIP and remain **BELUM DIKETAHUI** as product requirements.

Production read-only counts:
- d1_migrations: 28.
- users with role owner: 0; owner_guard: 0.
- koin_accounts: 0; koin_ledger: 0; koin_rounds: 0.
- koin_policy_versions: 0; koin_policy_audit: 0; koin_policy_batches: 0; koin_admin_operations: 0.
- koin_policy_control: one singleton row, is_paused=0.
- Legacy wallets: 18 rows; legacy ledger: 0 rows.

Balance semantics proven by source + triggers:
- koin_accounts.available_cents/reserved_cents is the materialized account balance in integer hundredths. koin_ledger is append-only and stores delta and after-balance snapshots.
- Accepted round INSERT triggers reserve the stake and append the ledger event atomically with the round row. RUNNING→SETTLED update triggers release reserved stake and apply the win/loss ledger event exactly once.
- koin_admin_operations triggers apply provisioning to the account and ledger. Policy version + audit inserts and global pause + audit updates use D1 batch calls.
- parseKoinCents uses BigInt and rounds any non-zero digits beyond two decimal places upward to the next cent; debit/credit triggers use integer cents.
- There are no Koin records in production, so ledger/account reconciliation, A/B ownership, duplicate settlement, and restart recovery cannot be empirically verified against real Member rows yet.

Schema compatibility:
- Production koin_rounds.symbol CHECK still contains legacy broker symbols ending in .vxc. Current main validateRoundInput accepts BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; main migration 0030 changes the symbol constraint but is not applied. Deploying current main without the matching migration would make canonical-symbol round inserts fail.
- Main migration 0029 seeds a 50% Global policy. The active ZIP does not specify an initial Global value; do not treat this seed as approved.
- Every D1 query in Run 266 was SELECT-only; rows_written=0, changed_db=false.



## Run 267 — production D1 schema and ledger refresh (2026-12-17T10:31:26+07:00)

Read-only production database: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB. sqlite_master lists 24 application tables plus Cloudflare _cf_KV and sqlite_sequence. Applied migrations: 28, latest 0028. Main migrations 0029 and 0030 are not applied.

Aggregate counts: legacy wallets 18; legacy ledger 0; deposits 0; withdrawals 0; exchange trades 0; idempotency requests 0; notifications 0. Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy batches 0; policy audit 0; rounds 0. Owner 0, Admin 1, Member 3, owner_guard 0, sessions 3. koin_policy_control has one row with is_paused=0. No Global policy or Member Koin accounts exist.

Actual schema:
- koin_accounts stores materialized available_cents and reserved_cents; accountSummary() reads these fields.
- koin_ledger stores integer-cent deltas and after-balances; update/delete protections make it append-only.
- koin_admin_operations supports PROVISION with actor, role, target, reason and idempotency key.
- koin_policy_versions stores scope, target, version, winrate, mode/batch fields, enabled status, effective/expiry time, reason and actor; policy versions are immutable.
- koin_policy_batches stores scope_key, GLOBAL/PER_USER scope, target, policy versions, quota wins, remainder numerator, rounding adjustment, allocation counters and status; it is empty.
- koin_policy_audit stores event, actor, scope, target, before/after JSON, reason, effective time and request id; it is empty.
- koin_policy_control stores the global pause flag; currently not paused.
- Production koin_rounds CHECK accepts only legacy symbols XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc. Status is RUNNING/SETTLED; outcomes are MENANG/KALAH. Payout constraints are 85–95 profit percent / 18,500–19,500 total multiplier basis points.
- Production triggers include reservation, settlement validation/application, immutable ledger/policy protections, koin_policy_config_only_winrate and koin_round_probability_only. The latter rejects BATCH_QUOTA despite batch columns/tables.
- Main migration 0030 adds canonical symbols but is not applied. No production migration occurred.

Balance is materialized in koin_accounts; koin_ledger is the immutable audit trail. Reservation/settlement are trigger-backed on the same D1 statement; idempotency is unique per user. All SQL was SELECT-only; rows_written=0; changed_db=false. Current Time Travel bookmark is 00000381-00000000-00005144-d7b3f2b58ae70384fd276d079c10a7b4; no restore was run.


## Run 268 — production Koin/Owner aggregate snapshot (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

SELECT-only D1 aggregate against `biner-db`:
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- `owner_guard` rows: 0; Owner-role users: 0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_batches`, and `koin_policy_audit`: all 0 rows.
- The empty Koin operational tables mean production balance/ledger/round reconciliation and production A/B resource tests cannot be empirically completed yet. Existing synthetic local-D1 tests are not production evidence.
- Metadata: `rows_written=0`; `changed_db=false`. No migration, DDL, DML, provisioning or restore was run.
- Exact-head PR #102 local CI applied the full repository migration history to isolated local D1 successfully; this does not prove production snapshot restore or upgrade compatibility.
- Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 269 production D1 and migration 0028→0030 evidence — 2026-12-17T12:27:01+07:00 (Asia/Jakarta)

- D1 binding DB -> biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Production migration ledger count 28; latest 0028_winrate_multiplier_contract.sql. 0029 and 0030 are not recorded as applied.
- Read-only aggregate snapshot: owner_guard 0; ACTIVE Admin 1; ACTIVE users 3; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0. Every D1 Studio query reports rowsWritten=0. Run metadata rows_written=0; changed_db=false.
- Targeted sqlite_master reads show koin_rounds with the legacy .vxc symbol allowlist and 0028 fields/triggers. One earlier broad sqlite_master scan returned a conflicting canonical-symbol DDL; two targeted rechecks returned legacy-only. Exact production schema provenance is BELUM DIKETAHUI until a production snapshot is restored to isolated local D1.
- Trigger/constraint findings: koin_policy_config_only_winrate blocks BATCH_QUOTA policy; koin_round_probability_only blocks BATCH_QUOTA rounds; win_profit_percent accepts 85–95; stake-bound trigger enforces 10,000–10,000,000 cents. Active ZIP requires BATCH_QUOTA, 89–95 payout factor, and leaves exact nominal stake bounds BELUM DIKETAHUI.
- Migration 0029 seeds Global 50% only if no Global policy exists and an active Admin/Owner actor is available. Production has one ACTIVE Admin but no Global policy; migration 0029 remains unapplied. No seed was run.
- Local QA: new test branch replays schema through 0028 with synthetic Admin/Member/legacy round, then applies 0029/0030 in isolated in-memory SQLite; legacy .vxc round and reservation/ledger are preserved. GitHub Actions #1510 also applied all 30 migrations to fresh isolated Wrangler local D1. No production export/restore was run.
- No DDL/DML/migration/restore or production data mutation. Production Koin rows remain zero. Full details: evidence/run269-local-migration-0028-to-0030-compatibility-20261217-1227wib.md.


## Run 270 — fresh production D1 schema and row snapshot (2026-12-17T13:26:50+07:00)

- D1 catalog lists 24 tables, including `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_audit`, `koin_policy_batches`, `koin_policy_control`, `koin_policy_versions`, `koin_rounds`, and `owner_guard`. The Koin tables exist; they are not populated.
- `d1_migrations` count = 28; latest is `0028_winrate_multiplier_contract.sql`. 0029/0030 are not applied.
- SELECT-only counts: Koin accounts 0; ledger 0; rounds 0; policy versions 0; policy batches 0; admin operations 0; policy audit 0; owner_guard 0; Owner users 0; ACTIVE Admin users 1; legacy wallets 18. `koin_policy_control` singleton exists and `is_paused=0`.
- Current `koin_rounds.symbol` CHECK remains legacy `.vxc` only. The active triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. Settlement checks permit profit factor 85–95, while the active ZIP requires 89–95.
- All queries were SELECT-only; each reported `rowsWritten=0`. No DDL/DML/migration was issued. Full schema evidence and the production snapshot export/restore blocker are in Run 270 evidence.


## Run 271 — direct production D1 catalog recheck (2026-12-17T14:31:36+07:00)

- SELECT-only catalog returned 26 table objects: 24 application tables plus `_cf_KV` and `sqlite_sequence`; `d1_migrations` latest row is id 28, `0028_winrate_multiplier_contract.sql`.
- Counts: active Owner 0; owner_guard 0; Koin accounts/ledger/rounds/policy versions/batches/admin operations/policy audit all 0; legacy wallets 18.
- Cloudflare D1 metadata listing reported `num_tables=0`, inconsistent with `sqlite_master` showing 26 objects. Record as API metadata discrepancy, not as an empty database.
- All queries SELECT-only; rows_written=0; changed_db=false. No migration or DML.


## Run 272 — fresh production D1 and isolated snapshot restore

- Current D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend version `production`; SQL catalog returns 24 application tables. D1 list metadata still reports `num_tables=0`, which conflicts with the direct catalog and remains a metadata discrepancy.
- Production migration ledger remains at 28, latest `0028_winrate_multiplier_contract.sql`. Owner users 0; `owner_guard` 0; active Admin 1; active Members 3; sessions 3. Koin accounts, ledger, rounds, policy versions, batches, policy audit and Admin operations all 0. Legacy wallets 18; global pause 0.
- Read-only schema confirms `koin_rounds` has legacy `.vxc` symbol checks; `payout_factor_bp` allows 85–95 and `win_profit_percent` allows 85–95. These conflict with the active ZIP's 0.89–0.95 win-profit factor. Production triggers still reject `BATCH_QUOTA`. Exact nominal stake bounds remain BELUM DIKETAHUI against the active contract.
- Read-only production snapshot export: 51,078 bytes; SHA-256 `02e712a45f1fd1e5ea69cc2c94d97ebffe3f42b92309612c6870d90b7bcad710`; bookmark `00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381`.
- Restored into isolated local D1; local migrations 0029 and 0030 applied; migration history, SQLite integrity and foreign-key checks PASS; Global policy seeded at 50.00%. This proves the export can be restored and migrated locally; it does not mean production was migrated.
- Every production SQL inspection remained SELECT-only with `rowsWritten=0`; `changed_db=false`. Full evidence: [Run 272](`evidence/run272-owner-and-production-snapshot-restore-acceptance-20261217-1536wib.md`).


## Run 274 — fresh D1 metadata, schema and operational counts (2026-12-17T17:31:21+07:00)

- Cloudflare D1 database detail now reports `num_tables=24`, matching the direct `sqlite_master` catalog's 24 application tables; the earlier metadata `num_tables=0` discrepancy was not reproduced in this fresh lookup.
- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration id 28, `0028_winrate_multiplier_contract.sql`.
- SELECT-only counts: active Owner 0; owner_guard 0; active Admin 1; active Member 3; sessions 3; notifications 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; legacy wallets 18.
- Direct schema confirms cents-based Koin account/ledger fields, idempotency uniqueness, legacy `.vxc` round symbol constraint, payout factor 85–95 and win-profit 85–95. Applied migration 0028 triggers reject BATCH_QUOTA. Current main accepts canonical market symbols, but production schema remains at 0028; migration 0030 is not applied.
- All production SQL was SELECT-only; rows_written=0; changed_db=false. No DDL/DML/migration, provisioning, balance/ledger/round/settlement mutation occurred.
- Evidence: [Run 274](evidence/run274-owner-bootstrap-pr102-deployment-binding-recheck-20261217-1730wib.md).


## Run 275 — fresh D1 catalog and operational row snapshot (2026-12-17T18:31:23+07:00)

- D1 metadata `num_tables=24`; SQL catalog has 25 entries including internal `_cf_KV`, therefore 24 application tables. Applied migrations 28; latest ID 28, `0028_winrate_multiplier_contract.sql`.
- Fresh SELECT-only counts: active Owner 0; `owner_guard` 0; Admin 1; Member 3; sessions 3; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy batches 0; policy audit 0; rounds 0.
- Query metadata: `changed_db=false`, `rows_written=0`, `changes=0`. No DDL/DML/migration, provisioning, balance, ledger, round or settlement write occurred.
- Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — production D1 read-only snapshot

D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. Read-only query verified 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`. The production schema contains 24 application tables plus Cloudflare/SQLite internal tables. Koin tables exist but are empty: `koin_accounts=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_ledger=0`. `owner_guard=0`; active Owner count=0. No user records were selected.

`migrations/0030_koin_canonical_market_reference_symbols.sql` exists on main but is not applied to production D1. Production `koin_rounds` still uses the pre-0030 symbol contract. Production SELECT metadata: `rows_written=0`, `changed_db=false`. No DDL/DML/migration executed against production.

## Run 278 — production D1 and trigger revalidation

- D1 application catalog: 24 tables; applied migrations=28; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate SELECT counts: `owner_guard` 0, active Owner 0, Koin accounts 0, Koin ledger 0, Koin rounds 0, policy versions 0, policy batches 0, policy audit 0, Admin operations 0; legacy wallets 18.
- Fresh `sqlite_master` query returned 19 Koin triggers. `koin_policy_config_only_winrate` and `koin_round_probability_only` enforce PROBABILITY-only behavior; `koin_round_validate_settlement` enforces 85–95% profit and 1.85x–1.95x total multiplier.
- Reservation and settlement triggers exist, but empty Koin operational tables mean production atomicity/recovery/idempotency have not been exercised against real Koin records.
- Both D1 queries were SELECT-only; `rows_written=0`. No schema/data change or migration. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 — production D1 schema/count refresh (2026-12-17T22:25:51+07:00)

- D1 application table inventory: 24 tables; 19 Koin triggers.
- Applied migration ledger ends at `0028_winrate_multiplier_contract.sql` (28 migrations). Migration 0030 remains unapplied.
- SELECT-only aggregates: owner_guard=0; active Owner=0; active Admin=1; active Member=3; sessions=3; Koin accounts=0; Admin operations=0; Koin ledger=0; rounds=0; policy versions=0; batches=0; policy audit=0; policy control=1; legacy wallets=18.
- Trigger definitions in production still enforce PROBABILITY-only and 85–95% profit. All D1 Studio reads report rowsWritten=0.
- No DDL/DML/migration/restore was run.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).


## Run 280 — production D1 recheck

Read-only D1 inventory confirms 26 visible tables including owner_guard and all Koin account/ledger/round/policy tables. Applied migration count is 28, latest ID 28. Counts: owner_guard 0; koin_accounts 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_batches 0; koin_policy_audit 0; wallets 18; users by role: admin 1, user 3, owner 0. D1 query metadata reports rows_written=0 and changed_db=false.

Main contains migrations 0029 and 0030, neither applied in production. Migration 0029 inserts a 50.00% Global policy, although the active ZIP specifies Global as the default scope but does not specify an initial target percentage. Migration 0030 changes canonical symbol constraints but re-adds the probability-only round trigger. No production schema/data change was made.

Evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280E — A/B account, round and ledger read tests

The QA-only PR #107 extends the in-memory SQLite D1 integration suite to read Member A/B account balances, aggregate round statistics, round lists and ledger entries while attempting to supply the other Member's user_id in query parameters. The assertions passed in CI #1583 (364/364). This verifies service-level ownership filters and ledger/round visibility in an isolated SQLite clone; production D1 was not used. Full Worker HTTP/session integration remains open.


## Run 280F — actual production Koin trigger/schema constraints

Production sqlite_master confirms the applied migration-28 schema. koin_policy_versions structurally lists BATCH_QUOTA in its CHECK, but trigger koin_policy_config_only_winrate rejects any Global mode other than PROBABILITY. koin_rounds also structurally lists BATCH_QUOTA, but trigger koin_round_probability_only rejects non-PROBABILITY, batch_id and batch_position, and validates payout snapshot multiplier bounds 18500–19500. The production koin_rounds symbol CHECK still contains only legacy .vxc symbols; payout bounds are 85–95. Migration 0030 is not applied. These are actual production D1 trigger/table definitions, read-only; rows_written=0.

## Run 281 — production D1 revalidation (2026-12-18T00:34:15+07:00)

Production D1 remains at migration 0028. Read-only counts: users 4 (Owner 0, Admin 1, active Members 3), owner_guard 0, legacy wallets 18, Koin accounts 0, active Global policy 0, policy control unpaused. `koin_rounds` retains legacy .vxc symbols and 85–95% payout constraints. `koin_round_probability_only` rejects BATCH_QUOTA and requires 18500–19500 payout snapshot. `rows_written=0`, `changed_db=false`. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 282 — production D1 snapshot (2026-12-18T02:05+07:00)

D1 Studio SELECT-only evidence for `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 28 applied migrations through `0028_winrate_multiplier_contract.sql`; 18 legacy wallets; 0 Owner users; 0 owner_guard rows; 0 Koin accounts, ledger, policy versions, policy batches and rounds. Live `koin_policy_config_only_winrate` trigger rejects BATCH_QUOTA even though the policy table CHECK mentions it. Live `koin_round_probability_only` trigger rejects BATCH_QUOTA and non-NULL batch IDs/positions. Symbol CHECK accepts only legacy `.vxc` symbols. Payout constraints remain 85–95 and total multiplier 18500–19500; settlement trigger enforces these old bounds. Stake trigger is 10000–10000000 cents; the active package does not specify nominal min/max, so those bounds remain **BELUM DIKETAHUI** as product requirements. Reservation/settlement trigger code is present but no production Koin rows exist to validate runtime ledger reconciliation. Metadata: `rows_written=0`, `changed_db=false`. Evidence: [Run 282 live D1/Worker](evidence/run282-live-d1-pr108-pr109-restore-verifier-20261218-0151wib.md).


## Run 283 — production D1 read-only schema/row refresh (2026-12-18)
- D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables plus internal `_cf_KV`; latest applied migration 0028.
- Counts: legacy wallets 18; Owner users 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Global policy versions 0; policy batches 0; rounds 0; policy-control row 1.
- `koin_rounds` still checks legacy `.vxc` symbols and payout 85–95%; live triggers reject BATCH_QUOTA. No Koin rows exist to prove runtime reservation/settlement reconciliation.
- All SQL was SELECT-only; `rows_written=0`, `changed_db=false`.
- Evidence: [Run 283](evidence/run283-live-d1-owner-bindings-triggers-restore-verifier-20261218-0220wib.md).


## Run 284 production D1 snapshot — 2026-12-18 03:33 WIB
- SELECT-only inspection: 28 applied migrations (latest 0028); 24 application tables in `sqlite_master` plus internal `_cf_KV` (25 total non-sqlite tables); Cloudflare list metadata reports `num_tables=0`, inconsistent with the catalog.
- Rows: 0 Koin accounts, 0 Koin ledger, 0 Koin rounds, 0 policy versions/audit/batches/admin operations; one unpaused policy-control singleton; 18 legacy wallets and 0 legacy ledger rows. User roles: 1 admin, 3 user, 0 owner; owner_guard 0.
- Account summary is materialized in `koin_accounts.available_cents/reserved_cents`; ledger rows are immutable events/snapshots. No production account exists to exercise settlement.
- `rows_written=0`; `changed_db=false`. Full evidence: [Run 284](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 284 metadata endpoint reconciliation — 2026-12-18 03:41 WIB
- Cloudflare D1 list endpoint returned `num_tables=0`; the direct database-detail endpoint returned `num_tables=24`, matching the 24 application tables from the D1 Studio inventory. SQLite catalog includes the internal `_cf_KV` table as a 25th non-`sqlite_%` table. Treat the direct detail endpoint plus SELECT catalog as authoritative; the list counter is inconsistent.
- No writes: `rows_written=0`; `changed_db=false`.


## Run 285 — live D1 schema and row-count refresh (2026-12-18T04:23:47+07:00)

Production D1 was inspected with SELECT-only statements against `sqlite_master`, `d1_migrations`, and count aggregates.

| Object | Current count/state |
|---|---:|
| Application tables | 24 |
| Applied migrations | 28 |
| Latest applied migration | `0028_winrate_multiplier_contract.sql` |
| users | 4 |
| owner_guard | 0 rows |
| sessions | 3 |
| koin_accounts | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_batches | 0 |
| koin_policy_audit | 0 |
| koin_admin_operations | 0 |
| legacy wallets | 18 |
| legacy ledger | 0 |

- Koin tables and triggers exist in the production schema, but all queried Koin operational/policy tables are empty. This is not evidence of a provisioned Koin balance or usable Member ledger.
- Live trigger definitions still enforce Global `PROBABILITY` only, reject any round distribution mode other than `PROBABILITY`, and validate winning profit at 85–95% / total multiplier 1.85x–1.95x. This differs from the active ZIP's BATCH_QUOTA and 0.89–0.95 payout-factor contract.
- Four production D1 SELECT calls returned `rows_written=0`, `changes=0`, `changed_db=false`; the migration/table inventory reads also returned `rows_written=0`, `changed_db=false`.


## Run 286 production D1 snapshot — 2026-12-18T05:29:04.429+07:00
- Read-only query confirms 28 applied migrations through `0028_winrate_multiplier_contract.sql`; migration 0029 remains unapplied.
- Legacy `wallets` rows: 18. Koin accounts, Koin ledger, Koin rounds, Global policy rows and the 0029 seed row: 0.
- Active Admin: 1; active Owner: 0; `owner_guard`: 0; policy control singleton: 1; enabled Global policy: 0.
- Actual `koin_rounds` table CHECK still includes legacy `.vxc` symbols. Live triggers reject non-PROBABILITY policies/rounds and enforce 85–95% win-profit / 1.85x–1.95x total payout.
- SQL was SELECT-only: `rows_written=0`; `changed_db=false`.


## Run 287 production D1 read-only snapshot — 2026-12-18T06:31:48+07:00

- D1 storage version is `production`; current Time Travel bookmark retrieval succeeded read-only. No restore/export was run.
- Applied migrations remain 28 through `0028`; migrations 0029 and 0030 are unapplied in production.
- Counts: active Owner users 0; active Admin users 1; `owner_guard` 0; legacy `wallets` 18; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_batches` 0. `koin_policy_control.is_paused=0`.
- Live `sqlite_master` definitions confirm policy/round triggers reject BATCH_QUOTA and enforce 85–95% win-profit / 1.85x–1.95x total payout. Live round symbol CHECK remains legacy `.vxc` symbols.
- Main migration 0030 expands the symbol CHECK but reinstalls the same PROBABILITY-only and 85–95% triggers; it is not applied to production.
- The current Time Travel bookmark exists, but plan-specific retention is BELUM DIKETAHUI. Restore is an in-place overwrite and was not rehearsed against production.
- All D1 reads were SELECT-only: `rows_written=0`; `changed_db=false`.
- Detailed evidence: [Run 287](evidence/run287-live-d1-worker-rollback-pr113-slider-public-recheck-20261218-0631wib.md).


## Run 287 rollback compatibility test

A local in-memory SQLite fixture using the migration 0028 settlement trigger rejected the pre-v89 `payout_factor_bp` update with `KOIN_ROUND_SNAPSHOT_IMMUTABLE`; the v89-style `win_profit_percent` / `total_multiplier_bp` update passed. This confirms the schema trigger is incompatible with the older settlement update shape. The exact source commit deployed as Worker v88 remains BELUM DIKETAHUI, so rollback to v88 is not certified. No production data or schema was changed. See [reproduction evidence](evidence/run287-worker-v88-rollback-compatibility-repro-20261218-0636wib.md).



## Run 288 live D1 refresh — 2026-12-18T07:28:24+07:00
- D1 `biner-db` metadata: production storage version, 24 tables, file size 438272 bytes; latest applied migration id 28 `0028_winrate_multiplier_contract.sql` at `2026-12-15 04:30:11`.
- Read-only counts: active Owner 0; active Admin 1; `owner_guard` 0; legacy `wallets` 18; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0.
- Live trigger SQL confirms `koin_policy_config_only_winrate` is PROBABILITY-only, `koin_round_probability_only` rejects BATCH_QUOTA, and settlement enforces 85–95% win-profit / 1.85x–1.95x total payout. Active ZIP requires BATCH_QUOTA support and 89–95% win-profit.
- All SQL was SELECT-only; metadata `rows_written=0`, `changed_db=false`. No migration, DDL or DML was executed.
- See [Run 288 evidence](evidence/run288-pr113-ci-v88-deployment-live-d1-20261218-0728wib.md).


## Run 289 — production schema and ledger revalidation — 2026-12-18T08:34:14+07:00
- Live `biner-db`: 24 tables, 438272 bytes, migration 0028 latest. Legacy `wallets` rows: 18. `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, `koin_admin_operations`: all 0 rows.
- `koin_rounds` table DDL allows only legacy `.vxc` market symbols. Its distribution CHECK lists BATCH_QUOTA, but `koin_round_probability_only` rejects non-PROBABILITY and any batch ID/position. `koin_policy_config_only_winrate` rejects Global BATCH_QUOTA policy.
- Settlement triggers require `win_profit_percent` 85–95 and total multiplier 18500–19500 (1.85x–1.95x), inconsistent with the active ZIP's 89–95% profit factor. Current main `src/koin-engine.js` has canonical symbol strings but no BATCH_QUOTA and no 89–95% bound.
- Policy control singleton reads `is_paused=0`; no effective policy rows exist. Production schema/data were not changed.
- SQL was SELECT-only; `rows_written=0`; `changed_db=false`. Detailed DDL/trigger evidence: [Run 289](evidence/run289-live-worker-v89-source-owner-secrets-d1-timetravel-20261218-0834wib.md).


## Run 289 — reservation, settlement and idempotency trigger proof — 2026-12-18
- Balance source is materialized `koin_accounts.available_cents` and `reserved_cents`; `accountSummary()` reads these fields. `koin_ledger` is an immutable event/audit trail, not the balance aggregate source.
- `koin_round_reserve_stake` AFTER INSERT atomically moves stake from available to reserved and inserts one `ROUND_RESERVED` ledger event. `koin_round_validate_reservation` verifies initial RUNNING state and sufficient available balance. These triggers execute as part of the same D1 INSERT statement.
- `koin_round_apply_settlement` AFTER UPDATE from RUNNING to SETTLED releases reserved stake and credits `total_payout_cents` only for MENANG; it writes one `ROUND_SETTLED_WIN/LOSS` ledger event. `koin_round_validate_settlement` enforces due time, planned outcome equality, immutable round/policy snapshot and reserved balance.
- Ledger and round tables both enforce `UNIQUE(user_id,idempotency_key)`; ledger has no-update/no-delete triggers. Settlement code uses conditional `WHERE status='RUNNING' AND ends_at<=?`, so concurrent/retried settlement cannot apply twice. GET account/round/log endpoints call `settleDueRounds` and then read the persisted server record; a retry after restart sees SETTLED or leaves an undued RUNNING round intact.
- This confirms atomic reserve/settlement and dedup for the current PROBABILITY path. Remaining incompatibilities: BATCH_QUOTA is rejected by triggers, symbols are legacy `.vxc`, payout remains 85–95% / 1.85x–1.95x. Production counts remain zero Koin accounts/ledger/rounds and 18 legacy wallet rows. SELECT-only; `rows_written=0`; `changed_db=false`.

## Run 292 — production D1 and migration contract refresh — 2026-12-18T11:31+07:00

- Production `biner-db`: storage version `production`, 24 tables, 438272 bytes, latest applied migration id 28 (`0028_winrate_multiplier_contract.sql`). Migrations 0029 and 0030 remain unapplied.
- Fresh read-only counts: legacy `wallets` 18 (3 each BTC, ETH, HT, IDR, TEST, USDT); KOIN wallet 0; legacy `ledger` 0; Koin accounts/ledger/rounds/policy versions/batches/policy audit/Admin operations all 0; Owner users 0; `owner_guard` 0.
- Live trigger SQL confirms Global BATCH_QUOTA policy and BATCH_QUOTA round creation are rejected. Settlement still enforces 85–95% profit. This is incompatible with the active 11-Dec ZIP's BATCH_QUOTA support and 89–95% payout.
- `migrations/0026_koin_round_stake_limits.sql` enforces 100.00–100,000.00 Koin; the active ZIP does not specify those bounds, so the product limit remains BELUM DIKETAHUI.
- All production SQL was SELECT-only; metadata `rows_written=0`, `changed_db=false`. No production DDL/DML or migration ran.
- Full evidence and local regression details: [Run 292](evidence/run292-local-d1-contract-and-v88-restore-refresh-20261218-1131wib.md).


## Run 294 — live D1 schema, trigger and rollback refresh — 2026-12-18T13:37:46+07:00

- Production `biner-db`: 24 tables, 438272 bytes, 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`. Database creation time `2026-12-08T16:39:40Z`.
- Aggregate rows: active Admin 1; Owner 0; `owner_guard` 0; legacy `wallets` 18; Koin accounts/ledger/rounds/policy versions/policy batches/policy audit/Admin operations all 0.
- Live triggers reject Global BATCH_QUOTA and any round BATCH_QUOTA. Current main `src/koin-engine.js` also rejects `distributionMode`, `mode`, and `batchSize`, then hard-codes Global PROBABILITY.
- Migration 0028 and live triggers enforce win profit 85–95% and total multiplier 1.85x–1.95x. Active ZIP requires payout factor 89–95% in 0.01 steps. Current main source also enforces 100–100,000 Koin stake bounds, while active ZIP's data contract leaves nominal minimum/maximum BELUM DIKETAHUI.
- v88 settlement shape updates `payout_factor_bp` only and is rejected after migration 0028 with `KOIN_ROUND_SNAPSHOT_IMMUTABLE`; v89 shape writes `win_profit_percent` and `total_multiplier_bp`. This was reproduced only in an in-memory SQLite migration test in PR #115. No Worker rollback was attempted.
- SQL remained SELECT-only; `rows_written=0`; `changed_db=false`. No production DDL/DML/migration. See [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 294 follow-up — Global seed correction merged (2026-12-18T13:41:21+07:00)

- PR #113 was marked ready and squash-merged to main as `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0`.
- The merge removes the unspecified `global-winrate-default-50-20261215` seed, preserves migration slot 0029 as `SELECT 1`, and changes Admin Winrate UI to show `Belum dikonfigurasi` until an authorized Admin explicitly creates Global policy. It also adds local D1 regression coverage with an active synthetic Admin.
- The PR diff touched only the Admin Winrate section of shared `src/ui.js`, migration 0029 and related tests; no public/auth route or component was changed. PR exact-head Actions #1694 passed 377/377 (0 failed/skipped); production deploy was SKIPPED.
- Main push Actions #1744 (`50241883548`) was queued/in progress at this capture. The deploy workflow only runs production deployment on explicit `workflow_dispatch` with Gate 0 GO, backup/restore evidence and rollback acceptance; this merge did not deploy.
- Production D1 remains at migration 0028; migration 0029 was not applied. No production Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- PR #115 rollback regression was updated to use the new no-op migration filename at head `40e8ff1e195132a7317078e3e6db3060bd495fe7`; exact-head Actions #1745 was in progress at capture.
- The 50% seed mismatch is closed in main source, but restore rehearsal remains unverified because the GitHub Actions Cloudflare token secret availability is BELUM DIKETAHUI and the current restore workflow has not been dispatched. BATCH_QUOTA/payout, Owner custody, v88 rollback, market/public/Member acceptance remain critical blockers.


## Run 294 final follow-up — rollback regression merged and main CI PASS (2026-12-18T13:47:50+07:00)

- PR #115 was squash-merged as main commit `f340abe74cdae8fe4284860327f52dbe3d03f382` at `2026-12-18T06:44:39Z`. The in-memory v88/post-0028 rollback compatibility regression is now permanently in `tests/gate0-worker-v88-rollback-compat.test.mjs`.
- Main Actions #1751 / run `50242431769`: SUCCESS, 382/382 tests, 0 failed, 0 skipped. Source pack and `npm run check && npm test` passed. `Deploy existing BINER Worker` was SKIPPED.
- Current main contains both Gate 0 fixes: PR #113 no-seed Global policy migration/Admin UI correction (`cb9bb6a...`) and PR #115 rollback regression (`f340abe...`). No public/auth source was changed by either PR; PR #113 touched only Admin Winrate UI, migration 0029 and tests; PR #115 added a test file.
- Post-merge production recheck: Worker v89 remains 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 remains at 28 migrations through `0028_winrate_multiplier_contract.sql`, active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0. D1 SELECT metadata: `rows_written=0`, `changed_db=false`.
- The no-seed correction is source-merged but migration 0029 is not applied to production. The restore workflow is still not executed: GitHub Actions token availability is BELUM DIKETAHUI and the connected GitHub tools expose no workflow-dispatch action. No production export/restore/rollback occurred.
- Gate 0 remains NO-GO due Owner custody/configuration, BATCH_QUOTA and payout 85–95 vs 89–95 mismatch, unsupported stake bounds, market symbol/timeframe mismatch and missing source timestamps, restore rehearsal, remaining profile/external-consumer/public/Member acceptance.


## Run 295 — live production schema recheck (2026-12-18T14:27:08+07:00)

- Cloudflare D1 metadata confirms `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 tables. Applied history remains 28 migrations through `0028_winrate_multiplier_contract.sql`.
- Live schema and trigger definitions were queried read-only. `koin_accounts`, `koin_ledger`, `koin_rounds`, policy versions/batches/audit and Admin operation tables exist; the live round symbol CHECK still contains only legacy `.vxc` symbols. Global and round triggers force PROBABILITY-only; payout trigger enforces 85–95% profit / 1.85x–1.95x total.
- Aggregate records: Koin accounts 0, ledger events 0, rounds 0, policy versions 0, batches 0, policy audit events 0; active Owner 0; owner_guard 0; active Admin 1; active Members 3; legacy wallets 18.
- D1 bookmark endpoint returned a current Time Travel bookmark. No restore or write was performed. All SQL was SELECT-only; `rows_written=0`, `changed_db=false`.
- Evidence: [Run 295](evidence/run295-profile-ab-d1-worker-live-20261218-1427wib.md).


## Run 297 — production D1 read-only confirmation (2026-12-18T15:42+07:00)

- Database: existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; current application schema contains 24 tables and 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate SELECT reconfirmed: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`, `owner_count=0`, `owner_guard_count=0`.
- D1 query metadata explicitly returned `changed_db=false`, `rows_written=0`, `rows_read=33`; no DDL/DML or migration was issued.
- Schema source `migrations/0023_koin_engine.sql` blob `8ace4e53db8fc6f2f80215a4523d75e0e5935fe6` defines materialized `koin_accounts.available_cents/reserved_cents` and append-only `koin_ledger` balances/deltas in integer hundredths. Provision, round reservation and settlement triggers update the account snapshot and append ledger events in the same D1 statement/trigger transaction. Ledger and policy/audit immutability triggers are defined in the same migration.
- Operational reconciliation remains unproven because all Koin rows are zero; there is no production QA account or Koin round to exercise refresh/reconnect and settlement recovery.




## Run 298 — production D1 SELECT refresh (2026-12-18T16:31:30+07:00)

- D1 API metadata: existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 application tables, 438,272 bytes. `sqlite_master` returns the 24 application tables plus internal `_cf_KV` and `sqlite_sequence` entries.
- Applied history: 28 rows, latest `0028_winrate_multiplier_contract.sql`. Current main contains `0029_global_winrate_requires_explicit_admin_configuration.sql` (blob `0e2e27e6b2286e9a8144681a4f19d60351d77468`); it is not applied to production.
- Read-only aggregate counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`, `koin_admin_operations=0`; `wallets=18`; `owner_guard=0`; `users` grouping is `admin/ACTIVE=1`, `user/ACTIVE=3`, Owner rows 0. Role value is `user`, not `member`; no PII was selected.
- Query metadata: all SELECT requests reported `rows_written=0`, `changed_db=false`; no DDL, DML, migration or provisioning was run.
- Operational reconciliation/refresh recovery remains unexercised because production Koin account, ledger, round and policy tables are empty.


## Run 298 correction — full current-main migration inventory

- Current main contains two migrations newer than production: `0029_global_winrate_requires_explicit_admin_configuration.sql` and `0030_koin_canonical_market_reference_symbols.sql`. Production `d1_migrations` remains at 28 rows through `0028_winrate_multiplier_contract.sql`.
- PR #116 exact-head CI run `50267728964` successfully applied the complete current-main migration chain through 0030 using `npm run db:local` against an isolated local D1. This is local QA evidence only; no remote migration was issued.
- Main now includes the Owner preflight release guard in commit `8fe10af01a2cf474e9282e6656b91998ffee7e64`; it does not modify the deployed Worker or production database.



## Run 298 post-merge D1 confirmation (2026-12-18T16:41:05+07:00)

- Final read-only SELECT after main merge reconfirmed `applied_migrations=28`, latest `0028_winrate_multiplier_contract.sql`, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `owners=0`, `owner_guard_rows=0`.
- D1 metadata: `rows_written=0`, `changed_db=false`, `size_after=438272`. No schema/data change occurred after PR #116 merge.


## Run 299 — fresh production D1 inventory (2026-12-18T17:30:25+07:00)

- Cloudflare API confirms `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 application tables.
- Applied migrations remain 28 through `0028_winrate_multiplier_contract.sql`; migrations 0029 and 0030 are present on main and passed only on isolated local D1 in CI.
- Read-only counts: Owner=0, owner_guard=0, active Admin=1, active user-role Members=3, legacy wallets=18, Koin accounts/ledger/rounds/policy versions/policy batches/Admin operations=0.
- Direct D1 SELECT metadata: `changed_db=false`, `rows_written=0`; D1 Studio read-only inventory/count queries report `rowsWritten=0`. No DDL/DML/migration/provisioning was executed.
- Operational Koin reconciliation remains untested because production Koin tables have no operational rows.
- Evidence: `evidence/run299-live-owner-d1-main-ci-and-preflight-regression-20261218-1730wib.md`.


## Run 299 follow-up — deployed Koin trigger definitions (2026-12-18T17:30:25+07:00)

- Production `sqlite_master` SELECT returned active triggers `koin_policy_config_only_winrate` and `koin_round_probability_only`.
- The deployed policy trigger enforces Global PROBABILITY; the round trigger rejects non-PROBABILITY mode and any batch_id/batch_position, and requires payout snapshot total multiplier 18500–19500.
- Query metadata: `rowsWritten=0`; no schema/data changes. This matches the 28-migration production state through 0028.
- Evidence: `evidence/run299-outcome-policy-contract-drift-20261218.md`.


## Run 299 follow-up — D1 recovery metadata (2026-12-18T17:30:25+07:00)

- Read-only Time Travel bookmark retrieved for production biner-db: `0000038b-00000000-00005145-68fcff3610a365dba7d85306005f6125`.
- Cloudflare API supports export/import and Time Travel restore by bookmark/timestamp. Operations were not invoked; restore verification remains BELUM DIKETAHUI.
- Existing BINER staging D1s `biner-gate0-final-staging-20261215` and `biner-gate0-staging-20261215` are empty and unbound; not used. No production or staging writes occurred.


## Run 300 — production D1 read-only revalidation (2026-12-18T17:58:31+07:00)

- D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Applied migration count remains 28; latest is 0028_winrate_multiplier_contract.sql. Main 0029/0030 are not applied to production.
- sqlite_master SELECT lists 25 non-system tables including _cf_KV (24 application tables). Cloudflare GET metadata returned num_tables=0; that metadata field is inconsistent with the SQL inventory and is not used as the schema count.
- Aggregate counts: koin_accounts=0, koin_ledger=0, koin_rounds=0, koin_policy_versions=0, koin_policy_audit=0, koin_policy_batches=0, owner_guard=0, legacy wallets=18. User role counts only: admin=1, user=3. No PII selected.
- Production triggers koin_policy_config_only_winrate and koin_round_probability_only are present. The latter rejects BATCH_QUOTA/batch IDs and enforces total multiplier snapshot 18500–19500. Settlement trigger enforces 85–95% win profit. Koin operational reconciliation remains unexercised because all Koin rows are zero.
- All statements were SELECT-only; rows_written=0 and changed_db=false for each query. No migration, DDL, DML, provisioning or restore ran. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 — round lifecycle, reservation and settlement triggers (2026-12-18T17:58:31+07:00)

- Production koin_rounds status CHECK permits only RUNNING and SETTLED; planned_outcome/outcome permit MENANG/KALAH only. No PENDING/PROCESSING/ERROR/TIMEOUT/RECONCILIATION columns/status values exist.
- koin_round_validate_reservation validates RUNNING/outcome-null/settled_at-null and available balance. koin_round_reserve_stake atomically moves available to reserved and writes one ROUND_RESERVED event.
- koin_round_validate_settlement enforces RUNNING→SETTLED, immutable policy snapshot, outcome=planned_outcome, settled_at>=ends_at and sufficient reserved balance. koin_round_apply_settlement updates the account and writes one settlement ledger event; KALAH consumes reserved stake, MENANG credits total payout once. Ledger update/delete triggers enforce immutability.
- Engine settleDueRounds is called by the minute cron and by Member account/round/detail/ledger GET endpoints. The transition is guarded by status='RUNNING' and ends_at<=now. Production operational Koin rows remain zero, so these are schema/source/test findings, not live transaction observations.
- Technical-state recovery remains BELUM TERBUKTI because no separate technical status is modeled and due RUNNING rounds settle automatically from planned_outcome. Evidence: evidence/run300-round-recovery-settlement-audit-20261218.md.


## Run 302 — production D1 schema/route compatibility recheck (2026-12-18T19:25:30+07:00)

- Fresh read-only D1 binding check: Worker `DB` → `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 migrations applied (max ID 28).
- Operational row counts: Owner 0, owner_guard 0, koin_accounts 0, koin_rounds 0, koin_ledger 0, koin_policy_versions 0, koin_policy_batches 0. This is not proof of QA A/B coverage; no Koin accounts exist in production.
- Actual production `koin_rounds.symbol` CHECK still allows only legacy `.vxc` symbols. Main migration 0030 is not applied in production. Main source accepts the canonical four ZIP symbols, so API create-round and current production schema are incompatible until the approved migration/release sequence is passed.
- Actual production trigger `koin_policy_config_only_winrate` rejects any Global distribution mode except PROBABILITY. `koin_round_probability_only` rejects BATCH_QUOTA and validates the old 18500–19500 total multiplier snapshot. Settlement trigger validates 85–95 profit percent, not the active ZIP's 89–95. The table CHECK permitting BATCH_QUOTA does not override these triggers.
- D1 Studio query metadata: rows_written=0; changed_db=false. No migration, DDL or DML executed.
- Evidence: `evidence/run302-api-route-compatibility-20261218.md`.

## Run 303 — production D1 schema and legacy row-count refresh (2026-12-18T20:31:39+07:00)

- sqlite_master read-only query returned 26 tables including Cloudflare internal _cf_KV. Applied migrations: 28, latest 0028_winrate_multiplier_contract.sql.
- Actual koin_rounds DDL still restricts symbol to legacy XAUUSD.vxc/BTCUSD.vxc/CADJPY.vxc/EURUSD.vxc/EURCAD.vxc/XAGUSD.vxc; payout_factor_bp is 85–95 and total_multiplier_bp is 18500–19500. This does not match the active ZIP's canonical symbols and 89–95% win-profit factor.
- koin_policy_versions table CHECK allows PROBABILITY/BATCH_QUOTA, but the current main insertPolicy source rejects distributionMode/mode/batchSize and production trigger constraints remain Probability/old-multiplier only. Table capability is not runtime acceptance.
- Read-only row counts: users 5; legacy wallets 18; legacy ledger 0; deposit_requests 0; withdrawal_requests 0; exchange_trades 0; sessions 4; auth_identities 4. No personal records were selected or emitted.
- Owner users 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0.
- Both SELECT-only D1 Studio calls report rowsWritten=0. No DDL/DML, migration, provisioning, restore, or account mutation occurred.
- Evidence: evidence/run303-api-transport-regression-20261218.md.

## Run 303 — live Koin trigger contract recheck

- Read-only sqlite_master query returned 13 Koin triggers. koin_round_probability_only rejects BATCH_QUOTA and requires policy_snapshot payout rule RANDOM_PER_WIN with total multiplier 18500–19500.
- koin_policy_config_only_winrate rejects Global distribution_mode other than PROBABILITY and any batch_size; Per User distribution fields must be NULL.
- koin_round_validate_settlement accepts only RUNNING→SETTLED with outcome equal to immutable planned_outcome and settled_at >= ends_at. MENANG payout is constrained to win_profit_percent 85–95 and total multiplier 18500–19500; KALAH has zero payout.
- koin_round_validate_stake_bounds enforces 100.00–100,000.00 Koin, while the active ZIP's final cap is 50,000.00. Production DDL/trigger contract is therefore incompatible with the active package.
- Reservation and settlement triggers update materialized koin_accounts and append immutable koin_ledger events. These are schema facts only; production operational Koin row counts are zero.
- Query metadata rowsWritten=0. Evidence: evidence/run303-api-transport-regression-20261218.md.

## Run 303 authority correction — stake maximum

- Re-reading and searching every non-archive active ZIP document confirms no 50,000 or 100,000 Koin maximum per round is specified. README's 125,000.00 Koin is explicitly a UI/fixture example, not production provisioning.
- Therefore the earlier Run 303 statement that the active ZIP cap is 50,000 is superseded. Active ZIP maximum stake = BELUM DIKETAHUI. Production trigger's 100,000 cap and main migration 0032's 50,000 cap are both unverified against the active ZIP.
- Current main 7b77dfbf adds migration 0032 (50,000 cap); production remains at 0028 and has not applied it.
- Evidence: evidence/run303-active-zip-contract-reconciliation-20261218.md.


## Run 308 — live production D1 SELECT-only schema snapshot (2026-12-18T22:24:00+07:00)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; applied migration count 28, latest `0028_winrate_multiplier_contract.sql`.
- Actual `sqlite_master` returned 26 tables. Cloudflare D1 list metadata reported `num_tables=0`; this metadata discrepancy is recorded, and the actual SQL catalog is used as schema evidence.
- Aggregate counts: users=5 (admin=1, user=4, owner=0); owner_guard=0; wallets=18; legacy ledger=0; auth_identities=4; audit_logs=12; deposit/withdrawal/exchange=0; notifications=0; koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_batches=0.
- `koin_accounts` stores materialized `available_cents` / `reserved_cents`. `koin_ledger` stores immutable deltas and after-balances with per-user unique idempotency key. Reserve/settlement triggers update accounts and ledger atomically within the D1 statement transaction semantics; no operational Koin rows exist to reconcile.
- Production trigger `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA. `koin_round_validate_settlement` enforces 85–95% profit and 1.85x–1.95x total. `koin_round_validate_stake_bounds` enforces 100–100,000 Koin, which is not specified by the active ZIP.
- All SQL was SELECT-only; every query returned `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration executed.


## Run 310 — live production D1 schema and trigger recheck (2026-12-19T00:23:00+07:00)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 25 non-system tables (24 application tables plus `_cf_KV`); 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Aggregate rows: users 5; Owner 0; owner_guard 0; legacy wallets 18; legacy ledger 0; deposit/withdrawal/exchange 0; sessions 4; Koin accounts/ledger/rounds/policy versions/policy batches all 0.
- Actual `koin_rounds` DDL still checks legacy `.vxc` symbols. Its table enum permits PROBABILITY and BATCH_QUOTA, but live triggers reject BATCH_QUOTA and enforce PROBABILITY-only policy/round insertion.
- Live settlement trigger enforces win-profit 85–95% and total multiplier 18,500–19,500 bp. Stake trigger enforces 100–100,000 Koin; active ZIP does not set an approved stake minimum/maximum, so both remain BELUM DIKETAHUI.
- Materialized `koin_accounts` and immutable `koin_ledger` are updated by reservation/settlement triggers; there are no operational Koin rows to reconcile.
- All D1 SQL was SELECT-only. Each query reported `rows_written=0` and `changed_db=false`; no DDL/DML/migration/restore was executed.
- Evidence: `evidence/run310-live-d1-public-provider-branch-recheck-20261219-0023wib.md`.



## Run 311 follow-up — production Winrate/payout column separation and trigger constraints (2026-12-19)

Read-only `sqlite_master` inspection of production D1 confirms:

- `koin_policy_versions.target_winrate_bp` is the policy target (0–10000 basis points).
- `koin_rounds.effective_winrate_bp` is the immutable effective Winrate snapshot (0–10000).
- Separate payout fields are `win_profit_percent` (85–95), `total_multiplier_bp` (18500–19500), `win_amount_cents`, and `total_payout_cents`. These 85–95 values are payout profit percentages, not Winrate.
- `koin_policy_batches` exists with Global/Per User scope and batch-size/quota columns. `koin_rounds` table CHECK also recognizes BATCH_QUOTA. However, trigger `koin_policy_config_only_winrate` rejects batch mode on policy insert and trigger `koin_round_probability_only` rejects non-PROBABILITY round inserts and batch IDs/positions. This is a trigger-level blocker despite the schema tables/CHECK allowing the mode.
- `koin_round_probability_only` also pins the payout snapshot to total multiplier 18500–19500. The active ZIP requires profit factor 0.89–0.95, total prize 1.89x–1.95x. Production lower bound 0.85/1.85x is a mismatch.
- Production counts remain policy batches 0, Koin accounts/ledger/rounds/policy versions 0. All inspection was SELECT-only; rows_written=0, changed_db=false.

Source cross-check: `src/koin-engine.js` main lines 83, 94–95, 173–190, and 244–264 keep `effective_winrate_bp` separate from `win_profit_percent`. Evidence: `evidence/run311-owner-zip-authority-20261219.md`.


## Run 312 — production D1 live row-count refresh

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: users 5 (Admin 1, Member 4), Owner 0, `owner_guard` 0, sessions 4, legacy wallets 18, legacy ledger 0.
- Koin counts: accounts 0, ledger 0, rounds 0, policy versions 0, policy audit 0, batches 0, Admin operations 0; policy-control singleton 1 with `is_paused=0`.
- Idempotency rows 0. All queries were SELECT-only; rows_written=0; changed_db=false.
- Current main has 0029 and 0030 pending on production D1. 0030 adds canonical market symbols, but production D1 remains at 0028 and still has the legacy `.vxc` symbol CHECK.
- Full query results and source evidence: `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`.



## Run 314 — production D1 row-count and Owner guard refresh

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables plus internal `_cf_KV`; 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Read-only counts: users 5; `owner_guard` 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; Admin provisioning operations 0.
- `koin_policy_control` singleton exists and `is_paused=0`. No Global policy row exists.
- Production triggers enforce probability-only policy/round inserts and payout fields 85–95 / total multiplier 1.85x–1.95x; these conflict with active ZIP's BATCH_QUOTA requirement and payout factor 0.89–0.95 / total 1.89x–1.95x.
- No database trigger references `owner_guard`; Owner guard enforcement currently depends on Worker source. Deployed v89 does not enforce it in `currentUser`.
- Every production SQL call was SELECT-only; D1 metadata `rows_written=0`; `changed_db=false`.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.


## Run 314 D1 enforcement follow-up

- Read-only inspection of `sqlite_master` confirms `owner_guard` has `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)` and `owner_user_id TEXT NOT NULL REFERENCES users(id)`.
- No D1 trigger SQL references `owner_guard`; current DB enforcement of the Owner/session relationship therefore depends on Worker code, not a database trigger. Owner rows and guard rows remain 0/0. Query metadata reports `rowsWritten=0`.

## Run 315 — live D1 ownership and trigger snapshot (2026-12-19T04:30:54+07:00)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend `production`; 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- D1 Studio lists 24 application tables. The D1 database-list metadata separately reports `num_tables=0`; cause of this metadata discrepancy is BELUM DIKETAHUI.
- Read-only counts: users 5 (1 Admin, 4 Member), Owner 0, `owner_guard` 0, sessions 4, Koin accounts 0, Koin ledger 0, Koin rounds 0, policy versions 0, batches 0, Admin operations 0, policy audit 0, legacy wallets 18, legacy ledger 0. `koin_policy_control.is_paused=0`.
- `owner_guard` has a singleton primary key and Owner foreign key but no trigger references it. Current enforcement therefore depends on Worker session resolution.
- Live triggers retain PROBABILITY-only policy/round restrictions, 85–95 payout-profit validation, 1.85x–1.95x total multiplier, and 100–100,000 Koin stake bounds. Current main uses 100–50,000 Koin. The active ZIP requires BATCH_QUOTA as well as PROBABILITY and payout factor 0.89–0.95; numeric stake bounds remain BELUM DIKETAHUI in the ZIP.
- All queries were SELECT-only; every query reports `rowsWritten=0`; `changed_db=false`. No migration, DDL or DML was executed.



## Authority correction — batch/payout schema acceptance (2026-12-19T08:49:22+07:00)

The active user instruction reaffirms the ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` as the only active contract. Repository-side 15 Dec amendment notes are not used where they conflict. Current migration 0033 batch retirement and any 85–95 payout assumption are therefore schema/engine mismatches against the active ZIP. BATCH_QUOTA must remain representable with isolated GLOBAL/PER_USER pools; payout profit factor is 0.89–0.95. Initial numeric Global value and stake bounds remain BELUM DIKETAHUI.



## Run 323 — fresh production schema and isolated A/B reproduction (2026-12-19T08:58:26+07:00)

- Fresh read-only D1 count query: users 5; sessions 4; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_batches` 0; `koin_policy_audit` 0; latest applied migration `0028_winrate_multiplier_contract.sql` (ID 28). Query metadata `rowsRead=11`, `rowsWritten=0`.
- `koin_accounts` stores materialized `available_cents` and `reserved_cents`; `koin_ledger` records immutable reservation/settlement events with unique `(user_id,idempotency_key)`. Round insert trigger moves available to reserved and inserts `ROUND_RESERVED`; RUNNING→SETTLED trigger releases reserved and credits total payout only for MENANG, once.
- `koin_rounds.status` CHECK allows only `RUNNING` and `SETTLED`. There is no persisted technical state for pending, processing, timeout, disconnect, error or reconciliation. Recovery acceptance remains open.
- Live `koin_policy_config_only_winrate` blocks Global BATCH_QUOTA policy insertion. Live `koin_round_probability_only` rejects BATCH_QUOTA rounds. Migration-0028 table constraints permit a Per User target-only policy row and separate Per User batch row; the trigger still blocks a batch round.
- Live payout constraints permit 85–95 profit percent / 18500–19500 total multiplier basis points. A local synthetic test proved 88% is accepted by that legacy rule, although the active ZIP minimum is 89%.
- The live symbol CHECK accepts legacy `.vxc` identifiers; synthetic insertion of canonical `BTC/USDT` is rejected. The active ZIP's four Market Reference symbols are not represented by the live round CHECK.
- Synthetic SQLite harness: 14/14 assertions PASS. This is a temporary subset copied from inspected D1 table/trigger definitions, not a Wrangler D1 migration test. Production `rowsWritten=0`; `changed_db=false`.

---

## Run 331 — live D1 SELECT-only snapshot — 2026-12-19T12:39:52+07:00

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 25 application tables; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Aggregate role counts: 1 active Admin, 4 active Members, 0 Owner. `owner_guard=0`; `koin_accounts=0`; `koin_admin_operations=0`; `koin_ledger=0`; `koin_rounds=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`.
- System and Koin pause controls are both unpaused. Production payout trigger accepts profit component 85–95 and total return 1.85x–1.95x. Production stake trigger remains 100–100,000 Koin, not the approved 100–50,000. Policy/round triggers reject BATCH_QUOTA, but the batch table still lacks migration 0033 INSERT/UPDATE retirement guards; the no-delete guard remains.
- Migrations 0031 Global 50% seed, 0032 50,000 stake cap and 0033 batch-table write retirement exist in main but are not applied. Migration 0034 market cache is candidate-only under PR #124.
- A read-only D1 export completed at bookmark `0000038f-00000000-00005145-311ce6929fa5e4b64bd0628fe2c6523d`. The SQL file was not retrieved in this runtime, so no restore/integrity claim is made.
- All live SQL operations in this run were SELECT-only: `rows_written=0`; `changed_db=false`. No DDL/DML/migration/restore was sent to production.


## Run 332 live D1 trigger and row-count refresh (2026-12-19T13:37:59+07:00)

Read-only D1 Studio evidence; SQL used SELECT/PRAGMA only.

- Production D1 UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.
- Rows: users 5 (1 active Admin, 4 active Member, 0 active Owner); owner_guard 0; sessions 4; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0; paused controls 0.
- Production stake trigger still permits 100.00–100,000.00 Koin (10,000–10,000,000 cents); approved maximum 50,000.00 is not live.
- Current policy triggers enforce PROBABILITY-only and no batch outcome; round trigger requires payout_factor_bp NULL and profit 85–95 / total multiplier 1.85x–1.95x. The batch table has a no-delete trigger only; migration 0033 insert/update retirement guards are not live.
- Migration 0031 Global 50% seed and 0032 cap are not live in production. Both plus 0033 applied successfully only to the isolated restored local D1 in workflow 50454521301.
- rows_written=0; changed_db=false.


## Run 333 production D1 schema and row-count refresh — 2026-12-19T14:31:57+07:00

All Cloudflare D1 calls were SELECT-only. Every query reported `rows_written=0` and `changed_db=false`.

- Latest applied migration remains 0028. Tables: 24.
- Role counts: 1 ACTIVE Admin, 4 ACTIVE Member, 0 Owner; `owner_guard=0`.
- Koin counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`; legacy `wallets=18`; deposit and withdrawal request tables each 0.
- Policy insert trigger enforces PROBABILITY-only; round insert trigger rejects BATCH_QUOTA and batch identifiers. The legacy batch table has only a no-delete trigger, with no INSERT/UPDATE retirement guards. Migration 0033 is not live.
- Stake trigger still accepts 100.00–100,000.00 Koin; approved maximum 50,000.00 is not live. Migration 0032 is not live.
- Payout trigger accepts profit component 85–95 and total multiplier 1.85x–1.95x, matching BOS's 19 December correction.
- Global 50.00% seed is absent; migration 0031 is not live.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Run 334 — production D1 trigger and ledger recheck — 2026-12-19T15:34:00+07:00

Production D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` was queried read-only. The applied migration table confirms id 28 / `0028_winrate_multiplier_contract.sql` as the current head. The application catalog contains 24 tables. Koin accounts, ledger, rounds, policy versions, policy batches and policy audit rows are all zero.

Observed live trigger constraints:
- `koin_round_validate_stake_bounds`: `stake_cents < 10000 OR stake_cents > 10000000`; current production allows 100.00–100,000.00 Koin. This does not yet match the approved 100.00–50,000.00 cap.
- `koin_round_validate_settlement`: MENANG requires `win_profit_percent BETWEEN 85 AND 95`, total multiplier 18500–19500 bp, `win_amount_cents = ceil(stake_cents × win_profit_percent / 100)`, and total payout = stake + profit. KALAH requires zero profit/payout. This live payout range matches BOS's 19 December 0.85–0.95 correction.
- `koin_round_probability_only`: rejects non-PROBABILITY rounds and non-null batch identifiers/positions; snapshot requires payout rule `RANDOM_PER_WIN` and 18500–19500 bp total bounds.
- `koin_policy_config_only_winrate`: GLOBAL rows require PROBABILITY and null batch size; PER_USER rows require null distribution mode and batch size.
- `koin_round_reserve_stake` and `koin_round_apply_settlement` atomically move stake between available/reserved balances and append corresponding ledger events. No live Koin data exists to verify account reconciliation or recovery against real rows.

The production Koin tables and triggers are present, but migrations 0031/0032/0033 are not applied. SQL was SELECT-only; `rows_written=0`; `changed_db=false`. Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).


## Run 335 — production schema/trigger revalidation — 2026-12-19T15:54:47+07:00

- Reconfirmed 24 production tables and migration head 0028. The users and sessions table definitions do not contain auth_epoch; PR #133 migration 0034 is candidate-only.
- Aggregate rows: 1 active Admin, 4 active Members, 0 Owner; owner_guard=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0; policy batches=0; Admin operations=0; koin_policy_control=1 with is_paused=0; legacy wallets=18.
- koin_round_validate_stake_bounds still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Approved 50,000.00 cap migration 0032 is not applied.
- koin_policy_versions and koin_rounds table CHECK constraints still include BATCH_QUOTA. Existing triggers reject non-PROBABILITY Global policy inserts and non-PROBABILITY/batch round inserts. koin_policy_batches has only a no-delete trigger; 0033 INSERT/UPDATE retirement guards are absent.
- Settlement trigger continues to enforce profit component 85–95 and total multiplier 18,500–19,500 bp.
- All reads returned rows_written=0 and changed_db=false; no production mutation.


## Run 336 — production D1 policy/round constraints and retirement guards — 2026-12-19T16:24:29+07:00

Live production D1 sqlite_master was queried read-only for the Koin policy/round tables and triggers.

- Applied migration history ends at 0028_winrate_multiplier_contract.sql (28 migrations).
- koin_policy_versions table CHECK still permits GLOBAL distribution_mode PROBABILITY or BATCH_QUOTA. Its active BEFORE INSERT trigger koin_policy_config_only_winrate rejects non-PROBABILITY and non-null batch_size for GLOBAL, and rejects distribution_mode/batch_size for PER_USER.
- koin_rounds table CHECK still permits PROBABILITY or BATCH_QUOTA plus batch_id/batch_position fields. Its active BEFORE INSERT trigger koin_round_probability_only rejects non-PROBABILITY and any batch references for new rounds. The settlement trigger also enforces the 85–95 profit component and 18,500–19,500 bp total multiplier.
- koin_policy_batches retains batch_size/quota counters. Production has only koin_policy_batches_no_delete; there is no observed INSERT or UPDATE retirement trigger. Migration 0033_retire_batch_policy_writes.sql is not applied. Batch table direct writes are therefore not proven blocked by the live schema, even though policy/round insert triggers reject BATCH_QUOTA for new policy/round records.
- koin_round_validate_stake_bounds currently enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Approved maximum is 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- The settlement trigger's profit component check is 85–95 and total multiplier is 18,500–19,500 bp, consistent with BOS's 19 December correction. Integer SQL arithmetic uses ceiling-to-cent calculations.
- Live Koin accounts, ledger, rounds and policy versions remain 0 rows. users/sessions still lack auth_epoch.
- Query metadata: rows_read=137; rows_written=0; changed_db=false. No DDL/DML/migration was run.


## Run 337 — current production D1 read-only revalidation — 2026-12-19T17:30:26+07:00

- Cloudflare API confirms D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, version production, 24 tables, 438,272 bytes. Applied migration history still ends at 0028_winrate_multiplier_contract.sql (migration ID 28; applied 2026-12-15 04:30:11).
- PR #133 migration 0034_auth_session_generation.sql is not applied. PR candidate adds users.auth_epoch and sessions.auth_epoch; production PRAGMA table_info confirms neither column exists.
- Aggregate counts: 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner, owner_guard=0; Koin accounts=0, ledger=0, rounds=0, policy_versions=0, policy_audit=0, policy_batches=0.
- koin_round_validate_stake_bounds remains 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved 50,000.00 maximum is not live.
- koin_policy_config_only_winrate and koin_round_probability_only reject BATCH_QUOTA policy/round inserts. koin_policy_batches has only its no-delete trigger; INSERT/UPDATE retirement guards are absent because migration 0033 is not live.
- Settlement trigger remains aligned with BOS 19 December profit range 85–95 and total multiplier 18,500–19,500 bp.
- All SQL was SELECT/PRAGMA only. Each query reports rows_written=0 and changed_db=false. No DDL/DML/migration or production mutation.



## Run 338 — current production D1 read-only parity — 2026-12-19T18:27:04+07:00

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; latest applied migration is 0028 `0028_winrate_multiplier_contract.sql`.
- Production `users` and `sessions` table definitions do not contain `auth_epoch`; migration 0034 remains PR-only.
- Owner guard rows=0; active Owner rows=0.
- Koin accounts=0; Koin ledger=0; rounds=0; policy versions=0; policy audit=0; policy batches=0.
- Live stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), so the approved 50,000.00 maximum is not live.
- Live `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- Live round INSERT trigger requires PROBABILITY and rejects batch references. Settlement trigger enforces `win_profit_percent` 85–95 and total multiplier 18,500–19,500 bp.
- All checks were SELECT-only; rows_written=0; changed_db=false. No production migration or mutation occurred.

## Run 342 — production D1 schema and ledger recheck

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Production counts: 5 users (1 Admin, 4 Members), Owner=0, `owner_guard`=0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/batch rows all 0.
- `users` and `sessions` have no `auth_epoch` columns. Migration 0034 exists only on PR #133 candidate.
- `koin_accounts` stores integer cents in available/reserved columns. `koin_ledger` stores immutable deltas and after-balances, unique per user/idempotency key. Reserve and settlement triggers update the materialized account and append ledger events; settlement is constrained to RUNNING→SETTLED and validates snapshot/payout fields.
- Live stake trigger permits 100.00–100,000.00 Koin; approved max 50,000.00 requires migration 0032, not applied.
- Migration 0031 Global 50.00% seed is not applied; no Global policy row exists. Migration 0030 canonical symbols is not applied; production round symbols remain legacy `.vxc` values.
- `koin_policy_versions` and `koin_rounds` still retain BATCH_QUOTA-compatible schema checks; active policy/round triggers reject BATCH_QUOTA. `koin_policy_batches` has only a no-delete trigger, so migration 0033's INSERT/UPDATE retirement guards are absent.
- All statements were SELECT/catalog-only; `rows_written=0`; `changed_db=false`.

## Run 342 supplemental — isolated restore verification

- Actions run `50500269060` exported the live production D1 snapshot read-only, restored it into isolated local D1, applied current-main migrations 0029–0033 locally, and passed the restored-clone integrity, foreign-key, canonical-symbol, 50,000 stake-cap, BATCH_QUOTA retirement and Global-policy verifier.
- This verifies the production snapshot can be restored into a local clone and the current-main migration chain can be applied there. It does not change production D1 and does not prove Cloudflare point-in-time restore or Worker rollback.
- Production `rows_written=0`; `changed_db=false`.

## Run 342 final — restored clone migration acceptance

- The isolated clone of the production snapshot accepted current-main migrations 0029–0033 and passed `integrity_check`, `foreign_key_check`, canonical-symbol schema, 50,000.00 Koin cap, BATCH_QUOTA write-retirement and Global 50.00% seed checks.
- The restored clone has one active Global policy row, while Koin accounts/ledger/rounds remain 0. These changes exist only in the local clone; production remains at 0028 with no policy/account/ledger/round rows.



## Run 343 — live production D1 refresh (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Read-only migration ledger: 28 applied; latest `0028_winrate_multiplier_contract.sql`. Migrations 0031 Global seed, 0032 50,000 cap, 0033 batch-write retirement and candidate 0034 auth epoch are not applied.
- Aggregate rows: 1 active Admin, 4 active Members, 0 Owner; `owner_guard` 0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/batches all 0; `koin_policy_control` one row with `is_paused=0`. Neither users nor sessions has `auth_epoch`.
- Live stake trigger permits 100.00–100,000.00 Koin, not the approved 50,000.00 cap. Settlement trigger enforces profit component 85–95, total return 18,500–19,500 bp and ceiling arithmetic. Probability-only round and Winrate-only policy triggers are present.
- Legacy batch table has only a no-delete trigger; insert/update retirement guards from migration 0033 are absent. No Koin rows exist to establish production ledger balance/reservation behavior from live examples.
- All reads were SELECT/catalog queries; `rows_written=0`, `changed_db=false`. Evidence: Run 343 evidence file.


## Run 344 supplemental — actual production Owner/Koin schema

Read-only `PRAGMA table_info(users)` and `PRAGMA table_info(sessions)` show no `auth_epoch` column in either table. Aggregate SELECT counts show Owner=0, `owner_guard`=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, and policy versions=0. Applied migration head remains 0028. Query metadata: rows_written=0; changed_db=false. Full evidence: `evidence/run344-owner-koin-production-schema-readonly.md`.


## Run 345 — production D1 live schema refresh (2026-12-19T23:54:19+07:00; Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; applied migration head 0028 `0028_winrate_multiplier_contract.sql`.
- Counts: 5 users (1 active Admin, 4 active Members, 0 active Owner); owner_guard=0; Koin accounts/Admin operations/ledger/rounds/policy versions/policy audit/batches=0; legacy wallets=18.
- `users` and `sessions` lack `auth_epoch`. PR #133 migration 0034 remains unmerged/unapplied.
- Integer-cent account columns and immutable/idempotent ledger constraints are present. Reservation and settlement triggers update materialized balances and append ledger entries, but production Koin row counts are zero; real-account reconciliation and recovery remain unverified.
- Settlement trigger enforces profit 85–95 and total multiplier 18,500–19,500 bp. Stake trigger still permits 100,000 Koin; approved 50,000 cap migration 0032 is not live. BATCH_QUOTA policy/round insert triggers reject active use, while batch-table INSERT/UPDATE retirement guards from migration 0033 are absent.
- Read-only SQL only; `rows_written=0`; `changed_db=false`. Evidence: `evidence/run345-live-authority-worker-d1-20261219-2354wib.md`.

## Run 346 — production schema/ledger refresh (2026-12-20T00:26:38+07:00)

- D1 inventory: 24 tables; migration head 0028. Counts: users 5; Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0.
- Live `koin_rounds` CHECK permits only legacy `.vxc` symbols. `distribution_mode` still permits `PROBABILITY` and `BATCH_QUOTA`; batch_id and batch_position remain.
- `koin_round_probability_only` rejects non-PROBABILITY rounds and populated batch fields. The only trigger found on `koin_policy_batches` is `koin_policy_batches_no_delete`; no insert/update retirement guard was found.
- `koin_round_validate_stake_bounds`: 10,000–10,000,000 cents (100–100,000 Koin). Approved maximum 50,000 Koin is not live.
- Settlement trigger validates profit 85–95 and total multiplier 18,500–19,500 bp; payout contract is aligned, stake-cap/schema parity is not.
- `system_control.is_paused=0`. All queries were SELECT/catalog-only; rows_written=0; changed_db=false.
