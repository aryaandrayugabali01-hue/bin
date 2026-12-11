import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'biner-retired-member-money-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const user = {
  id: 'retired-member-1', email: 'retired@biner.test', phone: '081234567890',
  display_name: 'Retired Member', role: 'user', status: 'ACTIVE',
  created_at: '2026-11-17T00:00:00.000Z', bank: null, account_number: null,
  account_name: null, is_verified: 0
};

class RetiredD1 {
  constructor() { this.queries = []; }
  prepare(sql) {
    const db = this;
    return {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }
  async first(sql, args) {
    this.queries.push(sql);
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], tokenHash);
      return user;
    }
    throw new Error('Unexpected legacy money query: ' + sql);
  }
  async all(sql) { this.queries.push(sql); throw new Error('Legacy money read must be retired: ' + sql); }
  async run(sql) { this.queries.push(sql); throw new Error('Legacy money write must be retired: ' + sql); }
  async batch() { throw new Error('Legacy money batch must be retired'); }
}

function memberRequest(path, method='GET') {
  return new Request('https://biner.my.id' + path, {
    method,
    headers: {
      Cookie: 'biner_session=' + token,
      'Content-Type': 'application/json'
    },
    body: method==='GET' ? undefined : JSON.stringify({asset:'IDR',amount:'2000000'})
  });
}

test('legacy Member wallet, transaction, deposit, withdrawal, exchange and trading APIs fail closed', async () => {
  const routes = [
    ['/api/wallet','GET'],
    ['/api/transactions','GET'],
    ['/api/deposits','POST'],
    ['/api/withdrawals','POST'],
    ['/api/exchange','POST'],
    ['/api/trading/positions','GET'],
    ['/api/trading/open','POST'],
    ['/api/trade/open','POST'],
    ['/api/dipay/invoices','GET'],
    ['/api/dipay/invoices','POST']
  ];
  for (const [path,method] of routes) {
    const db = new RetiredD1();
    const response = await app.fetch(memberRequest(path,method), { DB: db }, {});
    assert.equal(response.status,410,path+' '+method+' must be retired');
    const body = await response.json();
    assert.equal(body.ok,false);
    assert.ok(['LEGACY_MEMBER_API_RETIRED','LEGACY_PAYMENT_API_RETIRED'].includes(body.error.code),body.error.code);
    assert.equal(db.queries.some(sql=>/deposit_requests|withdrawal_requests|exchange_trades|positions|FROM wallets|INTO ledger/i.test(sql)),false);
  }
});

test('Member money retirement happens after session authentication and does not leak without a session', async () => {
  const db = new RetiredD1();
  const response = await app.fetch(new Request('https://biner.my.id/api/wallet'), { DB: db }, {});
  assert.equal(response.status,401);
  const body=await response.json();
  assert.equal(body.ok,false);
  assert.equal(body.error.code,'UNAUTHENTICATED');
  assert.equal(db.queries.some(sql=>/FROM wallets|FROM ledger/i.test(sql)),false);
});
