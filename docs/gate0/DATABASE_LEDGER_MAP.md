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
