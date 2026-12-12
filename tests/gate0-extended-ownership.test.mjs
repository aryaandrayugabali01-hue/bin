import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const tokens = {
  a: 'gate0-transaction-user-a',
  b: 'gate0-transaction-user-b',
  admin: 'gate0-role-admin',
  owner: 'gate0-role-owner'
};
const tokenHash = token => createHash('sha256').update(token).digest('base64');

const users = {
  a: { id:'gate0-user-a', email:'a@gate0.test', display_name:'Gate0 User A', role:'user', status:'ACTIVE' },
  b: { id:'gate0-user-b', email:'b@gate0.test', display_name:'Gate0 User B', role:'user', status:'ACTIVE' },
  admin: { id:'gate0-admin', email:'admin@gate0.test', display_name:'Gate0 Admin', role:'admin', status:'ACTIVE' },
  owner: { id:'gate0-owner', email:'owner@gate0.test', display_name:'Gate0 Owner', role:'owner', status:'ACTIVE' }
};

const stamp = '2026-12-11T00:00:00.000Z';

class Gate0OwnershipD1 {
  constructor() {
    this.sessions = new Map(Object.entries(tokens).map(([key, token]) => [tokenHash(token), users[key]]));
    this.ledger = [
      { id:'ledger-a', user_id:users.a.id, asset:'IDR', event_type:'QA_ADJUSTMENT', available_delta:1000000, locked_delta:0, reference_type:'QA', reference_id:null, note:'A only', created_at:stamp },
      { id:'ledger-b', user_id:users.b.id, asset:'USDT', event_type:'QA_ADJUSTMENT', available_delta:2000000, locked_delta:0, reference_type:'QA', reference_id:null, note:'B only', created_at:stamp }
    ];
    this.deposits = [
      { id:'deposit-a', user_id:users.a.id, asset:'IDR', amount_units:3000000, status:'PENDING', reference_note:'A deposit', method:'BANK_TRANSFER', review_note:null, created_at:stamp, reviewed_at:null, provider_status:'none', provider_sandbox:0 },
      { id:'deposit-b', user_id:users.b.id, asset:'IDR', amount_units:4000000, status:'PENDING', reference_note:'B deposit', method:'BANK_TRANSFER', review_note:null, created_at:stamp, reviewed_at:null, provider_status:'none', provider_sandbox:0 }
    ];
    this.withdrawals = [
      { id:'withdrawal-a', user_id:users.a.id, asset:'IDR', amount_units:500000, status:'PENDING', destination:'A destination', review_note:null, created_at:stamp, reviewed_at:null },
      { id:'withdrawal-b', user_id:users.b.id, asset:'IDR', amount_units:600000, status:'PENDING', destination:'B destination', review_note:null, created_at:stamp, reviewed_at:null }
    ];
    this.exchanges = [
      { id:'exchange-a', user_id:users.a.id, from_asset:'IDR', to_asset:'USDT', from_units:700000, to_units:350, from_price_usdt:1, to_price_usdt:2000, fee_units:0, created_at:stamp },
      { id:'exchange-b', user_id:users.b.id, from_asset:'USDT', to_asset:'IDR', from_units:800, to_units:1600000, from_price_usdt:1, to_price_usdt:0.0005, fee_units:0, created_at:stamp }
    ];
    this.positions = [
      { id:'position-a', user_id:users.a.id, symbol:'BTCUSDT', side:'LONG', margin_units:1000000, quantity_units:1000, multiplier_x:1, leverage:1, entry_price:90000, exit_price:91000, pnl_units:100000, status:'CLOSED', opened_at:stamp, closed_at:stamp, settlement_note:'A only' },
      { id:'position-b', user_id:users.b.id, symbol:'ETHUSDT', side:'SHORT', margin_units:2000000, quantity_units:2000, multiplier_x:1, leverage:1, entry_price:3000, exit_price:2900, pnl_units:200000, status:'CLOSED', opened_at:stamp, closed_at:stamp, settlement_note:'B only' }
    ];
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused:0 };
    if (sql.includes('FROM sessions s JOIN users u')) return this.sessions.get(args[0]) || null;
    throw new Error('Unexpected first query: ' + sql);
  }

  async all(sql, args) {
    const userId = args[0];
    if (sql.includes('FROM ledger WHERE user_id=?')) return { results:this.ledger.filter(row => row.user_id === userId) };
    if (sql.includes('FROM deposit_requests WHERE user_id=?')) return { results:this.deposits.filter(row => row.user_id === userId) };
    if (sql.includes('FROM withdrawal_requests WHERE user_id=?')) return { results:this.withdrawals.filter(row => row.user_id === userId) };
    if (sql.includes('FROM exchange_trades WHERE user_id=?')) return { results:this.exchanges.filter(row => row.user_id === userId) };
    if (sql.includes('FROM positions WHERE user_id=?')) return { results:this.positions.filter(row => row.user_id === userId) };
    throw new Error('Unexpected all query: ' + sql);
  }
}

function request(path, cookieName, token, method = 'GET', body) {
  return new Request('https://biner.my.id' + path, {
    method,
    headers: {
      Cookie: cookieName + '=' + token,
      ...(body === undefined ? {} : { 'Content-Type':'application/json' })
    },
    ...(body === undefined ? {} : { body:JSON.stringify(body) })
  });
}

test('A/B sessions receive only their own deposit, withdrawal, exchange, ledger, and position history', async () => {
  const DB = new Gate0OwnershipD1();
  const a = await app.fetch(request('/api/transactions', 'biner_session', tokens.a), { DB }, {});
  const b = await app.fetch(request('/api/transactions', 'biner_session', tokens.b), { DB }, {});
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  const aIds = (await a.json()).transactions.map(row => row.id).sort();
  const bIds = (await b.json()).transactions.map(row => row.id).sort();
  assert.deepEqual(aIds, ['deposit-a', 'exchange-a', 'ledger-a', 'position-a', 'withdrawal-a']);
  assert.deepEqual(bIds, ['deposit-b', 'exchange-b', 'ledger-b', 'position-b', 'withdrawal-b']);
});

test('valid sessions from the wrong role cannot enter Admin or Owner route namespaces', async () => {
  const cases = [
    { path:'/api/admin/overview', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/admin/trades', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/wallet/adjust', cookie:'biner_admin_session', token:tokens.a, method:'POST', body:{ userId:users.b.id, asset:'USDT', amount:1, direction:'ADD', note:'Gate0 QA only' } },
    { path:'/api/admin/users', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/mous', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/owner/wallets', cookie:'biner_owner_session', token:tokens.admin },
    { path:'/api/owner/activity', cookie:'biner_owner_session', token:tokens.a },
    { path:'/api/owner/admins', cookie:'biner_owner_session', token:tokens.admin },
    { path:'/api/owner/system', cookie:'biner_owner_session', token:tokens.admin, method:'POST', body:{ paused:true, reason:'Gate0 QA only' } },
    { path:'/api/owner/audit', cookie:'biner_owner_session', token:tokens.a },
    { path:'/api/owner/deposits/11111111-1111-4111-8111-111111111111/proof', cookie:'biner_owner_session', token:tokens.admin },
    { path:'/api/owner/withdrawals/11111111-1111-4111-8111-111111111111/proof', cookie:'biner_owner_session', token:tokens.a },
    { path:'/api/admin/accounts', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/admin/users/11111111-1111-4111-8111-111111111111/status', cookie:'biner_admin_session', token:tokens.owner, method:'POST', body:{status:'FROZEN'} },
    { path:'/api/admin/deposits', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/admin/deposits/11111111-1111-4111-8111-111111111111/proof', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/deposits/11111111-1111-4111-8111-111111111111/approve', cookie:'biner_admin_session', token:tokens.a, method:'POST', body:{} },
    { path:'/api/admin/withdrawals', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/withdrawals/11111111-1111-4111-8111-111111111111/proof', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/admin/withdrawals/11111111-1111-4111-8111-111111111111/proof', cookie:'biner_admin_session', token:tokens.owner, method:'POST', body:{} },
    { path:'/api/admin/withdrawals/11111111-1111-4111-8111-111111111111/approve', cookie:'biner_admin_session', token:tokens.a, method:'POST', body:{} },
    { path:'/api/admin/positions', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/trades/11111111-1111-4111-8111-111111111111/settle', cookie:'biner_admin_session', token:tokens.a, method:'POST', body:{} },
    { path:'/api/admin/mous/11111111-1111-4111-8111-111111111111', cookie:'biner_admin_session', token:tokens.owner },
    { path:'/api/admin/mous/11111111-1111-4111-8111-111111111111/acknowledge', cookie:'biner_admin_session', token:tokens.a, method:'POST', body:{} },
    { path:'/api/admin/invites', cookie:'biner_admin_session', token:tokens.owner, method:'POST', body:{} },
    { path:'/api/admin/audit', cookie:'biner_admin_session', token:tokens.a },
    { path:'/api/owner/admins', cookie:'biner_owner_session', token:tokens.admin, method:'POST', body:{} },
    { path:'/api/owner/admins/11111111-1111-4111-8111-111111111111', cookie:'biner_owner_session', token:tokens.a, method:'DELETE' }
  ];
  for (const item of cases) {
    const response = await app.fetch(
      request(item.path, item.cookie, item.token, item.method || 'GET', item.body),
      { DB:new Gate0OwnershipD1() },
      {}
    );
    assert.equal(response.status, 403, item.cookie + ' must reject ' + item.path);
    assert.equal((await response.json()).ok, false);
  }
});
