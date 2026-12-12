import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { KoinRoundAlarm } from '../src/koin-round-alarm.js';

function makeStorage() {
  const values = new Map();
  let alarmAt = null;
  return {
    values,
    async get(key) { return values.get(key); },
    async put(key, value) { values.set(key, value); },
    async delete(key) { return values.delete(key); },
    async getAlarm() { return alarmAt; },
    async setAlarm(timestamp) { alarmAt = timestamp; },
    async deleteAlarm() { alarmAt = null; },
    get alarmAt() { return alarmAt; }
  };
}

function makeObject({ row = null } = {}) {
  const storage = makeStorage();
  const state = { storage };
  const env = {
    DB: {
      prepare(sql) {
        return {
          sql,
          bind(...values) { this.values = values; return this; },
          async first() {
            assert.match(this.sql, /SELECT technical_status,settle_at FROM coin_rounds/);
            assert.equal(this.values[0], 'round-test-0001');
            return row;
          }
        };
      }
    }
  };
  return { object: new KoinRoundAlarm(state, env), storage };
}

test('Durable per-round scheduler persists one alarm for the requested settlement time', async () => {
  const { object, storage } = makeObject();
  const settleAt = new Date(Date.now() + 15000).toISOString();
  const response = await object.fetch(new Request('https://alarm.test/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roundId: 'round-test-0001', settleAt })
  }));
  assert.equal(response.status, 202);
  assert.equal((await response.json()).scheduled, true);
  const task = await storage.get('task');
  assert.equal(task.roundId, 'round-test-0001');
  assert.equal(task.settleAtMs, Date.parse(settleAt));
  assert.equal(storage.alarmAt, Date.parse(settleAt));
});

test('Durable per-round scheduler rejects malformed requests and conflicting schedules', async () => {
  const { object, storage } = makeObject();
  const malformed = await object.fetch(new Request('https://alarm.test/schedule', {
    method: 'POST',
    body: '{'
  }));
  assert.equal(malformed.status, 400);

  const settleAt = new Date(Date.now() + 15000).toISOString();
  const first = await object.fetch(new Request('https://alarm.test/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roundId: 'round-test-0001', settleAt })
  }));
  assert.equal(first.status, 202);

  const conflict = await object.fetch(new Request('https://alarm.test/schedule', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      roundId: 'round-test-0001',
      settleAt: new Date(Date.parse(settleAt) + 1000).toISOString()
    })
  }));
  assert.equal(conflict.status, 409);
  assert.equal((await storage.get('task')).settleAtMs, Date.parse(settleAt));
});

test('Alarm removes its durable task after D1 already records a terminal result', async () => {
  const { object, storage } = makeObject({
    row: { technical_status: 'SETTLED', settle_at: new Date(Date.now() - 1000).toISOString() }
  });
  await storage.put('task', {
    roundId: 'round-test-0001',
    settleAtMs: Date.now() - 1000,
    attempts: 0,
    missingChecks: 0
  });
  await storage.setAlarm(Date.now() - 1000);
  await object.alarm();
  assert.equal(await storage.get('task'), undefined);
  assert.equal(storage.alarmAt, null);
});

test('Scheduler records reconciliation after retry exhaustion and never refunds automatically', async () => {
  const storage = makeStorage();
  let status = 'ACTIVE';
  const batchSql = [];
  const DB = {
    prepare(sql) {
      return {
        sql,
        values: [],
        bind(...values) { this.values = values; return this; },
        async first() {
          if (this.sql.startsWith('SELECT * FROM coin_rounds')) {
            return { id: 'round-test-0001', user_id: 'member-qa', technical_status: status };
          }
          if (this.sql.startsWith('SELECT technical_status FROM coin_rounds')) return { technical_status: status };
          throw new Error('Unexpected SELECT in reconciliation test: ' + this.sql);
        }
      };
    },
    async batch(items) {
      batchSql.push(...items.map(item => item.sql));
      status = 'RECONCILIATION_REQUIRED';
      return items.map(() => ({ meta: { changes: 1 } }));
    }
  };
  const object = new KoinRoundAlarm({ storage }, { DB });
  const task = { roundId: 'round-test-0001', settleAtMs: Date.now() - 1000, attempts: 4, missingChecks: 0 };
  await storage.put('task', task);
  await storage.setAlarm(Date.now() - 1000);
  await object.retryOrReconcile(task, 'SETTLEMENT_EXCEPTION');
  assert.equal(status, 'RECONCILIATION_REQUIRED');
  assert.equal(await storage.get('task'), undefined);
  assert.equal(storage.alarmAt, null);
  assert.ok(batchSql.some(sql => sql.includes("UPDATE coin_rounds SET technical_status='RECONCILIATION_REQUIRED'")));
  assert.equal(batchSql.some(sql => /ROUND_TECHNICAL_REFUND|UPDATE coin_accounts/.test(sql)), false);
  const source = readFileSync(new URL('../src/koin-round-alarm.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /refundKoinRound/);
});
