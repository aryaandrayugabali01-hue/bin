import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { handleKoinRequest } from '../src/koin-engine.js';

const retirement = await readFile(new URL('../migrations/0033_retire_batch_policy_writes.sql', import.meta.url), 'utf8');
const restoration = await readFile(new URL('../migrations/0034_restore_zip_batch_and_payout_contract.sql', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');

test('0033 retirement is historical and 0034 restores the active ZIP batch contract', () => {
  assert.match(retirement,/koin_policy_batches_retired_insert/);
  assert.match(retirement,/KOIN_POLICY_DISTRIBUTION_RETIRED/);
  assert.match(restoration,/DROP TRIGGER IF EXISTS koin_policy_batches_retired_insert/);
  assert.match(restoration,/DROP TRIGGER IF EXISTS koin_policy_batches_retired_update/);
  assert.match(restoration,/CREATE TRIGGER koin_policy_distribution_contract/);
  assert.match(restoration,/NEW[.]distribution_mode NOT IN \('PROBABILITY','BATCH_QUOTA'\)/);
  assert.match(restoration,/CREATE TRIGGER koin_policy_batch_validate_insert/);
  assert.match(restoration,/CREATE TRIGGER koin_policy_batch_validate_update/);
  assert.match(restoration,/CREATE TRIGGER koin_round_batch_allocate/);
  assert.match(engine,/async function allocateBatchRound/);
  assert.match(engine,/distributionMode === 'BATCH_QUOTA'/);
  assert.match(engine,/BATCH_QUOTA/);
  assert.match(engine,/quota_remainder_numerator/);
  assert.match(engine,/winsRemaining/);
});

test('Global batch history endpoint is read-only and returns isolated scope records', async () => {
  let sqlSeen='';
  const DB={prepare(sql){sqlSeen=sql;return {async all(){return {results:[{
    id:'batch-qa',policy_scope:'PER_USER',target_user_id:'member-qa',batch_size:100,
    quota_wins:50,rounds_allocated:12,wins_allocated:6,status:'OPEN'
  }]};}};}};
  const response=await handleKoinRequest(new Request('https://biner.test/api/admin/koin/batches'),
    {DB},{id:'qa-admin',role:'admin'});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.batches.length,1);
  assert.equal(body.batches[0].policy_scope,'PER_USER');
  assert.match(sqlSeen,/FROM koin_policy_batches/);
  assert.match(sqlSeen,/ORDER BY created_at DESC/);
});
