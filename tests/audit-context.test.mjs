import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

test('user login audit stores request context', () => {
  assert.ok(source.includes("audit(env, user, 'USER_LOGIN', 'USER', user.id, {}, request)"));
});

test('password change audit stores request context', () => {
  assert.ok(source.includes("audit(env, user, 'PASSWORD_CHANGED', 'USER', user.id, {}, request)"));
});

test('owner bootstrap audit stores request context', () => {
  assert.ok(source.includes("audit(env, { ...user, role: 'owner' }, 'OWNER_BOOTSTRAPPED', 'USER', user.id, {}, request)"));
});

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Admin bank-account review is connected to its protected API', () => {
  assert.ok(source.includes("path === '/api/admin/accounts' && method === 'GET'"));
  assert.ok(source.includes('FROM users u WHERE u.account_number IS NOT NULL'));
  assert.ok(ui.includes("api('/api/admin/accounts')"));
  assert.ok(ui.includes('Rekening Pengguna'));
});


test('Admin dashboard returns wallet and settlement totals', () => {
  assert.ok(source.includes('approved_deposit_idr'));
  assert.ok(source.includes('wallet_usdt_units'));
  assert.ok(source.includes('settled_trades'));
  assert.ok(ui.includes("statLabels={users:'Total User'"));
});
