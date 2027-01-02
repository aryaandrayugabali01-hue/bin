import assert from 'node:assert/strict';
import test from 'node:test';
import { handleKoinRequest } from '../src/koin-engine.js';

const STAMP = '2026-12-17T00:00:00.000Z';

function accountFor(userId) {
  const available = userId === 'member-A' ? 11111 : 22222;
  const reserved = userId === 'member-A' ? 1000 : 2000;
  return { available_cents: available, reserved_cents: reserved, created_at: STAMP, updated_at: STAMP };
}

function statsFor(userId) {
  return userId === 'member-A'
    ? { total: 3, active: 1, finished: 2, wins: 1, losses: 1, opened_today: 1, settled_today: 1, wins_today: 1, losses_today: 0 }
    : { total: 7, active: 2, finished: 5, wins: 4, losses: 1, opened_today: 2, settled_today: 2, wins_today: 1, losses_today: 1 };
}

function roundFor(userId) {
  return {
    id: 'round-' + userId,
    symbol: 'XAU/USD',
    direction: 'NAIK',
    stake_cents: 10000,
    duration_seconds: 15,
    status: 'SETTLED',
    outcome: 'MENANG',
    policy_scope: 'GLOBAL',
    effective_winrate_bp: 5000,
    policy_version: 1,
    global_policy_version: 1,
    user_policy_version: null,
    distribution_mode: 'PROBABILITY',
    batch_id: null,
    batch_position: null,
    policy_effective_at: STAMP,
    policy_resolved_at: STAMP,
    policy_snapshot_json: '{}',
    win_profit_percent: 89,
    total_multiplier_bp: 18900,
    win_amount_cents: 8900,
    total_payout_cents: 18900,
    starts_at: STAMP,
    ends_at: STAMP,
    settled_at: STAMP,
    created_at: STAMP
  };
}

function ledgerFor(userId) {
  return {
    id: 'ledger-' + userId,
    event_type: 'ROUND_RESERVED',
    delta_available_cents: -10000,
    delta_reserved_cents: 10000,
    balance_available_after_cents: userId === 'member-A' ? 11111 : 22222,
    balance_reserved_after_cents: userId === 'member-A' ? 1000 : 2000,
    reference_type: 'ROUND',
    reference_id: 'round-' + userId,
    note: 'Synthetic QA event',
    created_at: STAMP
  };
}

function makeD1() {
  const calls = [];
  const DB = {
    calls,
    prepare(sql) {
      const statement = {
        sql,
        params: [],
        bind(...params) {
          this.params = params;
          calls.push({ sql, params });
          return this;
        },
        async all() {
          if (sql.startsWith('SELECT id,user_id,stake_cents,planned_outcome')) {
            return { results: [] };
          }
          if (sql.includes('FROM koin_rounds WHERE user_id=?') && sql.includes('ORDER BY created_at DESC')) {
            return { results: [roundFor(this.params[0])] };
          }
          if (sql.includes('FROM koin_ledger WHERE user_id=?')) {
            return { results: [ledgerFor(this.params[0])] };
          }
          throw new Error('Unexpected Koin isolation SQL (all): ' + sql);
        },
        async first() {
          if (sql.includes('FROM koin_accounts WHERE user_id=?')) return accountFor(this.params[0]);
          if (sql.includes('FROM koin_rounds WHERE user_id=?')) return statsFor(this.params[this.params.length - 1]);
          throw new Error('Unexpected Koin isolation SQL (first): ' + sql);
        }
      };
      return statement;
    }
  };
  return DB;
}

async function callAs(userId, path) {
  const DB = makeD1();
  const response = await handleKoinRequest(
    new Request('https://example.test' + path),
    { DB },
    { id: userId, role: 'user' }
  );
  return { response, DB };
}

for (const [userId, foreignId] of [['member-A', 'member-B'], ['member-B', 'member-A']]) {
  test(`Koin account and statistics are session-owned for ${userId}`, async () => {
    const { response, DB } = await callAs(userId, '/api/koin/account?user_id=' + foreignId);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.account.available, userId === 'member-A' ? '111.11' : '222.22');
    assert.equal(body.account.inUse, userId === 'member-A' ? '10.00' : '20.00');
    assert.equal(body.rounds.total, userId === 'member-A' ? 3 : 7);
    assert.ok(DB.calls.some(call => call.sql.includes('FROM koin_accounts WHERE user_id=?') && call.params[0] === userId));
    assert.ok(DB.calls.some(call => call.sql.includes('FROM koin_rounds WHERE user_id=?') && call.params.includes(userId)));
    assert.ok(!DB.calls.some(call => call.params.includes(foreignId)));
  });

  test(`Koin round list ignores a foreign user_id query for ${userId}`, async () => {
    const { response, DB } = await callAs(userId, '/api/koin/rounds?user_id=' + foreignId);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.deepEqual(body.rounds.map(round => round.id), ['round-' + userId]);
    assert.ok(DB.calls.some(call => call.sql.includes('FROM koin_rounds WHERE user_id=?') && call.params.includes(userId)));
    assert.ok(!DB.calls.some(call => call.params.includes(foreignId)));
  });

  test(`Koin ledger ignores a foreign user_id query for ${userId}`, async () => {
    const { response, DB } = await callAs(userId, '/api/koin/ledger?user_id=' + foreignId);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.deepEqual(body.ledger.map(event => event.id), ['ledger-' + userId]);
    assert.ok(DB.calls.some(call => call.sql.includes('FROM koin_ledger WHERE user_id=?') && call.params[0] === userId));
    assert.ok(!DB.calls.some(call => call.params.includes(foreignId)));
  });
}
