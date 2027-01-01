import assert from 'node:assert/strict';
import test from 'node:test';
import { readdir, readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import { createHmac, randomUUID, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

class SqliteD1Statement {
  constructor(adapter, sql, values = []) {
    this.adapter = adapter;
    this.sql = sql;
    this.values = values;
  }
  bind(...values) {
    return new SqliteD1Statement(this.adapter, this.sql, values);
  }
  async first() {
    return this.adapter.database.prepare(this.sql).get(...this.values) || null;
  }
  async all() {
    return { results: this.adapter.database.prepare(this.sql).all(...this.values) };
  }
  async run() {
    const result = this.adapter.database.prepare(this.sql).run(...this.values);
    return { success: true, meta: { changes: Number(result.changes) } };
  }
}

class SqliteD1 {
  constructor(database) {
    this.database = database;
    this.batchQueue = Promise.resolve();
  }
  prepare(sql) {
    return new SqliteD1Statement(this, sql);
  }
  async batch(statements) {
    const previous = this.batchQueue;
    let release;
    this.batchQueue = new Promise(resolve => { release = resolve; });
    await previous;
    try {
      this.database.exec('BEGIN IMMEDIATE');
      try {
        const results = [];
        for (const statement of statements) results.push(await statement.run());
        this.database.exec('COMMIT');
        return results;
      } catch (error) {
        this.database.exec('ROLLBACK');
        throw error;
      }
    } finally {
      release();
    }
  }
}

async function makeDatabase() {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys=ON');
  const migrationDirectory = new URL('../migrations/', import.meta.url);
  const migrations = (await readdir(migrationDirectory))
    .filter(name => /^\d{4}_.+\.sql$/.test(name))
    .sort();

  for (const name of migrations) {
    // Insert an active Admin before the approved Global Winrate seed migration.
    if (name === '0031_seed_global_winrate_50.sql') {
      const insertUser = database.prepare(
        'INSERT INTO users(id,email,display_name,password_hash,role,status,is_verified) VALUES(?,?,?,?,?,?,?)'
      );
      insertUser.run(randomUUID(), 'topup-admin@biner.test', 'QA Admin', 'fixture', 'admin', 'ACTIVE', 1);
      insertUser.run('member-topup-d1-0001', 'topup-member@biner.test', 'QA Member', 'fixture', 'user', 'ACTIVE', 1);
    }
    database.exec(await readFile(new URL('../migrations/' + name, import.meta.url), 'utf8'));
  }
  return database;
}

function makeSignedCallback() {
  const payment = {
    event: 'invoice.paid',
    id: 'INV-D1-QA-20261224-001',
    ref: 'BNR-D1-QA-20261224-001',
    amount: 10000,
    total: 10250,
    sandbox: false,
    status: 'paid'
  };
  const raw = JSON.stringify(payment);
  const signature = createHmac('sha256', 'qa-live-dipay-secret').update(raw).digest('hex');
  const request = () => new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Dipay-Signature': signature
    },
    body: raw
  });
  return { payment, request };
}

test('Dipay live callback credits one real SQLite D1 account and ledger row; duplicate callback cannot credit twice', async t => {
  const database = await makeDatabase();
  t.after(() => database.close());
  const db = new SqliteD1(database);
  const env = { DB: db, DIPAY_API_KEY: 'qa-live-dipay-secret' };
  const now = '2026-12-24T04:00:00.000Z';
  const topupId = randomUUID();
  const memberId = 'member-topup-d1-0001';

  database.prepare(
    'INSERT INTO koin_accounts(user_id,available_cents,reserved_cents,created_at,updated_at) VALUES(?,?,0,?,?)'
  ).run(memberId, 25000, now, now);

  database.prepare(
    'INSERT INTO koin_topup_orders(id,user_id,koin_amount_cents,amount_idr_units,provider_name,provider_invoice_id,provider_ref,provider_status,provider_total_units,provider_sandbox,idempotency_key) VALUES(?,?,?,?,' + "'DIPAY'" + ',?,?,' + "'pending'" + ',?,0,?)'
  ).run(
    topupId,
    memberId,
    10000,
    10000,
    'INV-D1-QA-20261224-001',
    'BNR-D1-QA-20261224-001',
    10250,
    'qa-topup-idempotency-20261224-0001'
  );

  const signed = makeSignedCallback();
  const first = await app.fetch(signed.request(), env, {});
  const firstBody = await first.json();
  assert.equal(first.status, 200, JSON.stringify(firstBody));
  assert.equal(firstBody.status, 'paid');
  assert.equal(firstBody.sandbox, false);
  assert.equal(firstBody.koinCredited, true);
  assert.equal(firstBody.duplicate, false);

  const accountAfterFirst = database.prepare(
    'SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?'
  ).get(memberId);
  assert.equal(Number(accountAfterFirst.available_cents), 35000);
  assert.equal(Number(accountAfterFirst.reserved_cents), 0);

  const ledgerAfterFirst = database.prepare(
    "SELECT event_type,delta_available_cents,reference_type,reference_id,idempotency_key FROM koin_ledger WHERE user_id=? AND event_type='TOPUP_CREDIT'"
  ).all(memberId);
  assert.equal(ledgerAfterFirst.length, 1);
  assert.equal(Number(ledgerAfterFirst[0].delta_available_cents), 10000);
  assert.equal(ledgerAfterFirst[0].reference_type, 'TOPUP');
  assert.equal(ledgerAfterFirst[0].reference_id, topupId);
  assert.equal(ledgerAfterFirst[0].idempotency_key, 'topup:INV-D1-QA-20261224-001');

  const second = await app.fetch(signed.request(), env, {});
  const secondBody = await second.json();
  assert.equal(second.status, 200, JSON.stringify(secondBody));
  assert.equal(secondBody.status, 'paid');
  assert.equal(secondBody.koinCredited, true);
  assert.equal(secondBody.duplicate, true);

  const accountAfterDuplicate = database.prepare(
    'SELECT available_cents,reserved_cents FROM koin_accounts WHERE user_id=?'
  ).get(memberId);
  assert.equal(Number(accountAfterDuplicate.available_cents), 35000);
  assert.equal(Number(accountAfterDuplicate.reserved_cents), 0);
  assert.equal(Number(database.prepare(
    "SELECT COUNT(*) AS n FROM koin_ledger WHERE user_id=? AND event_type='TOPUP_CREDIT'"
  ).get(memberId).n), 1);

  const order = database.prepare(
    'SELECT provider_status,provider_credited_at,provider_credit_token FROM koin_topup_orders WHERE id=?'
  ).get(topupId);
  assert.equal(order.provider_status, 'paid');
  assert.ok(order.provider_credited_at);
  assert.ok(order.provider_credit_token);
});
