import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const engine=await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const index=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

function blockBetween(source,start,end){
  const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'expected source block '+start);
  return source.slice(first,last);
}

test('Admin Global controls Winrate, distribution mode, batch size, schedule and explicit save',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/id="admin-koin-global-form"/);
  assert.match(admin,/name="targetWinrate"/);
  assert.match(admin,/name="distributionMode"/);
  assert.match(admin,/value="PROBABILITY"/);
  assert.match(admin,/value="BATCH_QUOTA"/);
  assert.match(admin,/name="batchSize"/);
  assert.match(admin,/name="effectiveAt"/);
  assert.match(admin,/name="expiresAt"/);
  assert.match(admin,/name="reason"/);
  assert.match(admin,/id="admin-koin-pause-form"/);
  assert.match(admin,/id="admin-koin-user-form"/);
  assert.match(admin,/Riwayat Batch/);
  assert.match(ui,/Tekan Simpan untuk membuat versi baru/);
  assert.doesNotMatch(ui,/if\(slider\)[\s\S]{0,140}requestSubmit\(\)/);
  assert.match(engine,/Per User hanya mengatur target Winrate/);
  assert.match(engine,/UNSUPPORTED_POLICY_FIELD/);
  assert.doesNotMatch(admin,/name="(?:payout|multiplier)"/);
});

test('Per User policy does not set batch mode or batch size',()=>{
  const enginePolicy=blockBetween(engine,'async function insertPolicy','async function adminHandler');
  assert.match(enginePolicy,/scope === 'PER_USER'[\s\S]{0,400}distributionMode.*batchSize/);
  assert.match(enginePolicy,/PER_USER_DISTRIBUTION_INHERITS_GLOBAL/);
  assert.match(enginePolicy,/distributionMode:mode,batchSize/);
});

test('Admin provisioning UI remains ledger-backed and idempotent',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/admin-koin-provision-/);
  assert.match(ui,/\/api\/admin\/koin\/accounts\/.*\/provision/);
  assert.match(engine,/INSERT INTO koin_admin_operations/);
  assert.match(engine,/replayProvision/);
  assert.match(ui,/idemFor\(f\.id,data\)/);
  assert.match(ui,/clearIdem\(f\.id\)/);
});

test('Payout parameters are a system rule, not an Admin form or public-config option',()=>{
  assert.match(index,/minimumProfitFactor: 0\.89/);
  assert.match(index,/maximumProfitFactor: 0\.95/);
  assert.match(index,/minimumTotalMultiplier: 1\.89/);
  assert.match(index,/maximumTotalMultiplier: 1\.95/);
  assert.match(index,/includesStake: true/);
  assert.match(index,/adminConfigurable: false/);
});
