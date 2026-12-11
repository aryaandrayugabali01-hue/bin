import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const migration = readFileSync(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

test('Koin migration provisions only zero-balance Member accounts and remains additive', () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS koin_accounts/);
  assert.match(migration, /INSERT OR IGNORE INTO wallets\(user_id,asset,available_units,locked_units\)\s*SELECT id,'KOIN',0,0 FROM users WHERE role='user'/);
  assert.match(migration, /INSERT OR IGNORE INTO koin_accounts\(user_id,status\)/);
  assert.doesNotMatch(migration, /DROP TABLE|DELETE FROM wallets|UPDATE wallets/);
  assert.doesNotMatch(migration, /12500000000000|125000\.00/);
});

test('Koin schema has separate policy, distribution, batch, round and reservation records', () => {
  for (const table of ['koin_winrate_policies','koin_distribution_config','koin_batches','koin_rounds','koin_reservations']) {
    assert.match(migration, new RegExp('CREATE TABLE IF NOT EXISTS ' + table));
  }
  assert.match(migration, /scope IN \('GLOBAL','PER_USER'\)/);
  assert.match(migration, /distribution_mode IN \('PROBABILITY','BATCH_QUOTA'\)/);
  assert.match(migration, /outcome IN \('MENANG','KALAH'\)/);
  assert.match(migration, /KOIN_RESERVATION_INVALID_TRANSITION/);
  assert.match(migration, /KOIN_ROUND_SNAPSHOT_IMMUTABLE/);
});

test('password and Google registration provision a zero-balance Koin wallet and account atomically', () => {
  assert.match(worker, /SELECT \?,'KOIN',0,0 WHERE EXISTS\(SELECT 1 FROM users WHERE id=\? AND role='user'\)/);
  assert.match(worker, /INSERT INTO koin_accounts\(user_id,status\) SELECT id,'ACTIVE' FROM users WHERE id=\? AND role='user'/);
  assert.match(worker, /SELECT user_id,'KOIN',0,0 FROM auth_identities WHERE provider='google'/);
  assert.match(worker, /INSERT OR IGNORE INTO koin_accounts\(user_id,status\)/);
  assert.match(worker, /const registrationBatch = await env\.DB\.batch\(statements\)/);
  assert.match(worker, /await env\.DB\.batch\(statements\)/);
});

test('Koin stays outside the legacy exchange asset allowlist', () => {
  assert.match(worker, /const ASSETS = \['USDT', 'IDR', 'BTC', 'ETH', 'HT', 'TEST'\]/);
  assert.doesNotMatch(worker, /const ASSETS = \[[^\]]*'KOIN'/);
});
