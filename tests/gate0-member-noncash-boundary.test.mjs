import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const token = 'koin-noncash-boundary-member-session';
const tokenHash = createHash('sha256').update(token).digest('base64');
const member = {
  id: 'synthetic-koin-member',
  email: 'synthetic@example.invalid',
  phone: '080000000000',
  display_name: 'Synthetic Koin Member',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-12-12T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 0
};

class BoundaryD1 {
  constructor() { this.writes = 0; }
  prepare(sql) {
    const db = this;
    return {
      sql, args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { throw new Error('Blocked route must not query rows: ' + sql); },
      run() { db.writes++; throw new Error('Blocked route attempted a write: ' + sql); }
    };
  }
  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], tokenHash);
      return member;
    }
    throw new Error('Unexpected read before non-cash guard: ' + sql);
  }
  async batch() { this.writes++; throw new Error('Blocked route attempted a batch write'); }
}

function memberRequest(path, method = 'GET') {
  return new Request('https://biner.my.id' + path, {
    method,
    headers: {
      Cookie: 'biner_session=' + token,
      'Content-Type': 'application/json'
    },
    ...(method === 'GET' ? {} : { body: '{}' })
  });
}

const blockedRoutes = [
  ['GET', '/api/wallet'],
  ['GET', '/api/transactions'],
  ['GET', '/api/trading/positions'],
  ['GET', '/api/dipay/invoices/00000000-0000-4000-8000-000000000001/status'],
  ['POST', '/api/dipay/callback'],
  ['POST', '/api/dipay/invoices'],
  ['POST', '/api/deposits'],
  ['POST', '/api/withdrawals'],
  ['POST', '/api/exchange'],
  ['POST', '/api/trading/open'],
  ['POST', '/api/trade/open'],
  ['POST', '/api/trading/positions/00000000-0000-4000-8000-000000000002/close']
];

test('Member sessions cannot read legacy wallet, transaction, position or QRIS invoice data', async () => {
  for (const [method, path] of blockedRoutes.filter(([method]) => method === 'GET')) {
    const DB = new BoundaryD1();
    const response = await app.fetch(memberRequest(path, method), { DB }, {});
    const payload = await response.json();
    assert.equal(response.status, 410, method + ' ' + path);
    assert.equal(payload.error.code, 'LEGACY_FEATURE_DISABLED');
    assert.equal(DB.writes, 0);
  }
});

test('Member sessions cannot create deposits, withdrawals, QRIS invoices, exchanges or asset trades', async () => {
  for (const [method, path] of blockedRoutes.filter(([method]) => method === 'POST')) {
    const DB = new BoundaryD1();
    const response = await app.fetch(memberRequest(path, method), { DB }, {});
    const payload = await response.json();
    assert.equal(response.status, 410, method + ' ' + path);
    assert.equal(payload.error.code, 'LEGACY_FEATURE_DISABLED');
    assert.equal(DB.writes, 0);
  }
});

test('Koin Member route navigation has an explicit allowlist and cannot restore legacy money pages', async () => {
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /KOIN_MEMBER_ALLOWED_ROUTES = Object\.freeze\(\[/);
  const navigate = ui.slice(ui.indexOf('function memberNavigate('), ui.indexOf('function memberBack('));
  assert.match(navigate, /KOIN_MEMBER_ALLOWED_ROUTES\.includes\(route\)/);\n  assert.match(navigate, /const route=isKoinMember&&requested==='trade'\?'arena':requested/);\n  assert.match(ui, /'account-settings'/);
  const back = ui.slice(ui.indexOf('function memberBack('), ui.indexOf('function memberNavTarget('));
  assert.match(back, /safeTarget=isKoinMember\?\(KOIN_MEMBER_ALLOWED_ROUTES\.includes\(target\)\?target:'profile'\):target/);\n  assert.doesNotMatch(back, /target==='account-settings'\?'profile'/);
  assert.doesNotMatch(back, /transactions:'profile',deposit:'profile',withdraw:'profile',exchange:'profile'/);
  assert.match(ui, /if\(userArea&&!KOIN_MEMBER_ALLOWED_ROUTES\.includes\(state\.page\)\)state\.page='profile'/);
});

test('Koin Member refresh loads identity and notifications only, not legacy financial feeds', async () => {
  const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
  const refresh = ui.slice(ui.indexOf('async function refresh(options={}){'), ui.indexOf('\nfunction nav(){'));
  assert.match(refresh, /api\('\/api\/notifications'\)/);
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  assert.match(refresh, /const marketTask=state\.user\?Promise\.resolve\(\):api\('\/api\/market'\)/);
  for (const legacy of ['/api/wallet', '/api/transactions', '/api/trading/positions']) {
    assert.ok(!refresh.includes("api('" + legacy + "')"), legacy + ' must not be loaded by Member refresh');
  }
});
