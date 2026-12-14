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

test('one stored subunit represents 0.01 Koin and balances stay in safe integer range', () => {
  assert.match(sql, /One stored subunit is exactly 0\.01 Koin/);
  assert.match(sql, /available_subunits INTEGER NOT NULL DEFAULT 0 CHECK \(available_subunits BETWEEN 0 AND 9007199254740991\)/);
  assert.match(sql, /reserved_subunits INTEGER NOT NULL DEFAULT 0 CHECK \(reserved_subunits BETWEEN 0 AND 9007199254740991\)/);
});

test('existing and future Member accounts are provisioned with zero only', () => {
  assert.match(sql, /SELECT id, 0, 0 FROM users WHERE role='user'/);
  assert.match(sql, /AFTER INSERT ON users WHEN NEW\.role='user'/);
  assert.match(sql, /VALUES\(NEW\.id, 0, 0\)/);
  assert.doesNotMatch(sql, /125000|12500000|DEMO_CREDIT/i);
});

test('ledger is append-only, idempotent, and the only balance mutation source', () => {
  assert.match(sql, /UNIQUE\(user_id, idempotency_key\)/);
  assert.match(sql, /CREATE TRIGGER IF NOT EXISTS coin_ledger_no_update/);
  assert.match(sql, /CREATE TRIGGER IF NOT EXISTS coin_ledger_no_delete/);
  assert.match(sql, /CREATE TRIGGER IF NOT EXISTS coin_ledger_apply_to_account/);
  assert.match(sql, /AFTER INSERT ON coin_ledger/);
  assert.match(sql, /coin account missing or balance invariant failed/);
  assert.match(sql, /CREATE VIEW IF NOT EXISTS coin_account_reconciliation/);
  assert.match(sql, /ON DELETE RESTRICT/);
});

test('event types enforce their accounting direction', () => {
  assert.match(sql, /event_type='ADMIN_CREDIT' AND available_delta_subunits > 0 AND reserved_delta_subunits=0/);
  assert.match(sql, /event_type='ROUND_RESERVE' AND available_delta_subunits < 0 AND reserved_delta_subunits > 0/);
  assert.match(sql, /event_type='ROUND_RELEASE' AND available_delta_subunits > 0 AND reserved_delta_subunits < 0/);
  assert.match(sql, /event_type='ROUND_LOSS' AND available_delta_subunits=0 AND reserved_delta_subunits < 0/);
  assert.match(sql, /event_type='ROUND_WIN_PRINCIPAL'/);
  assert.match(sql, /event_type='ROUND_WIN_PROFIT'/);
  assert.match(sql, /event_type='CORRECTION' AND actor_user_id IS NOT NULL/);
});
