import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const index = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/0031_retire_batch_quota_schema.sql', import.meta.url), 'utf8');

test('Active Koin runtime has no batch allocator, endpoint, or batch row fields', () => {
  assert.doesNotMatch(engine, /koin_policy_batches|batch_id|batch_position|batch_size|batchId|batchPosition/);
  assert.doesNotMatch(engine, /\/api\/admin\/koin\/batches/);
  assert.match(engine, /distributionMode: 'PROBABILITY'/);
  assert.match(engine, /const unsupportedFields = \['payout','payoutMultiplier','payoutFactor','distributionMode','mode','batchSize'\]/);
});

test('Health and config readiness require the seven active Koin tables', () => {
  assert.doesNotMatch(index, /koin_policy_batches/);
  assert.match(index, /'koin_policy_audit','koin_rounds'\)\) AS koin_table_count/);
  assert.equal((index.match(/=== 7/g) || []).length, 2);
});

test('Migration 0031 removes batch storage and enforces PROBABILITY-only schema', () => {
  assert.match(migration, /DROP TABLE koin_policy_batches/);
  assert.match(migration, /distribution_mode='PROBABILITY'/);
  assert.doesNotMatch(migration, /BATCH_QUOTA|^\s*(batch_id|batch_position|batch_size)\b/m);
  assert.match(migration, /policy_snapshot_json/);
  assert.match(migration, /FROM koin_rounds;/);
});
