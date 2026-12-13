import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
const sql = readFileSync(new URL('../migrations/0023_coin_ledger_foundation.sql', import.meta.url), 'utf8');
test('Koin accounting is isolated from retained legacy wallet and ledger tables', () => {
  assert.match(sql, /CREATE TABLE IF NOT EXISTS coin_accounts/);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS coin_ledger/);
  assert.doesNotMatch(sql, /ALTER TABLE (wallets|ledger)/i);
  assert.doesNotMatch(sql, /UPDATE (wallets|ledger)/i);
  assert.doesNotMatch(sql, /DELETE FROM (wallets|ledger)/i);
});
test('one stored subunit represents 0.01 Koin and balances cannot be negative', () => {
  assert.match(sql, /One subunit is exactly 0\.01 Koin/);
  assert.match(sql, /available_subunits INTEGER NOT NULL DEFAULT 0 CHECK \(available_subunits >= 0\)/);
  assert.match(sql, /reserved_subunits INTEGER NOT NULL DEFAULT 0 CHECK \(reserved_subunits >= 0\)/);
});
test('existing and future Member accounts are provisioned with zero only', () => {
  assert.match(sql, /SELECT id, 0, 0 FROM users WHERE role='user'/);
  assert.match(sql, /AFTER INSERT ON users\s+WHEN NEW\.role='user'/);
  assert.match(sql, /VALUES\(NEW\.id, 0, 0\)/);
  assert.doesNotMatch(sql, /125000|12500000|DEMO_CREDIT/i);
});
test('ledger is append-only and idempotent per Member', () => {
  assert.match(sql, /UNIQUE\(user_id, idempotency_key\)/);
  assert.match(sql, /CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update/);
  assert.match(sql, /CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete/);
  assert.match(sql, /ON DELETE RESTRICT/);
});
test('credit and round event types remain explicit', () => {
  for (const type of ['ADMIN_CREDIT','ROUND_RESERVE','ROUND_RELEASE','ROUND_LOSS','ROUND_WIN_PRINCIPAL','ROUND_WIN_PROFIT','CORRECTION']) assert.ok(sql.includes("'" + type + "'"));
});
