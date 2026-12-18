import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const engine=await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const index=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const contract=await readFile(new URL('../docs/gate0/KOIN_CONTRACT_RECONCILIATION_2026-12-19.md',import.meta.url),'utf8');

function blockBetween(source,start,end){
  const first=source.indexOf(start);
  const last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'expected source block '+start);
  return source.slice(first,last);
}

test('Admin UI writes only Global and Per User Winrate percentages while legacy payout copy is a Gate0 mismatch',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/id="admin-koin-global-form"/);
  assert.match(admin,/id="admin-koin-user-form"/);
  assert.match(admin,/name="targetWinrate"/);
  assert.match(admin,/Winrate Global/);
  assert.match(admin,/Winrate Per User/);
  assert.match(admin,/1,85x–1,95x termasuk modal/);
  assert.match(contract,/MISMATCH/);
  assert.match(contract,/1\.89x–1\.95x/);
  assert.doesNotMatch(admin,/name="(?:payout|multiplier|distributionMode|batchSize)"/);
  assert.match(engine,/UNSUPPORTED_POLICY_FIELD/);
  assert.match(engine,/KOIN_GLOBAL_POLICY_WINRATE_ONLY|distribution_mode/);
});

test('Admin provisioning UI calls the ledger-backed Admin Koin endpoint',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/admin-koin-provision-/);
  assert.match(ui,/\/api\/admin\/koin\/accounts\/.*\/provision/);
  assert.match(engine,/INSERT INTO koin_admin_operations/);
  assert.match(engine,/INSERT INTO koin_admin_operations/);
  assert.match(engine,/replayProvision/);
  assert.match(ui,/const needsIdem=.*admin-koin-global-form.*admin-koin-user-form.*admin-koin-provision-/);
  assert.match(ui,/idemFor\(f\.id,data\)/);
  assert.match(ui,/clearIdem\(f\.id\)/);
});

test('App config publishes the active ZIP payout range separately from Admin Winrate',()=>{
  assert.match(index,/minimumTotalMultiplier: 1\.89/);
  assert.match(index,/maximumTotalMultiplier: 1\.95/);
  assert.match(index,/includesStake: true/);
  assert.match(index,/adminConfigurable: false/);
});
