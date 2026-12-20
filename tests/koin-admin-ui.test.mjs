import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const engine=await readFile(new URL('../src/koin-engine.js',import.meta.url),'utf8');
const index=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

function blockBetween(source,start,end){
  const first=source.indexOf(start);
  const last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'expected source block '+start);
  return source.slice(first,last);
}

test('Admin UI writes only Global and Per User Winrate percentages',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/id="admin-koin-global-form"/);
  assert.match(admin,/id="admin-koin-user-form"/);
  assert.match(admin,/name="targetWinrate"/);
  assert.match(admin,/Winrate Global/);
  assert.match(admin,/Winrate Per User/);
  assert.match(admin,/1,85x–1,95x termasuk modal/);
  assert.doesNotMatch(admin,/name="(?:payout|multiplier|distributionMode|batchSize)"/);
  assert.match(engine,/UNSUPPORTED_POLICY_FIELD/);
  assert.match(engine,/KOIN_GLOBAL_POLICY_WINRATE_ONLY|distribution_mode/);
});

test('Admin dashboard has read-only Koin policy audit, notification inbox and Global Pause controls',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/api\('\/api\/admin\/koin\/audit\?limit=100'\)/);
  assert.match(admin,/id="nx-admin-notice-panel"/);
  assert.match(admin,/data-admin-notifications-toggle/);
  assert.match(admin,/data-admin-notifications-read-all/);
  assert.match(admin,/data-admin-notification-read/);
  assert.match(admin,/id="admin-koin-pause-form"/);
  assert.match(ui,/api\('\/api\/admin\/koin\/pause'/);
  assert.match(admin,/Riwayat Policy Koin/);
});
test('Admin Koin overview is read-only and Admin Koin routes reject Owner',()=>{
  const overview=blockBetween(engine,"if (path === '/api/admin/koin/overview' && method === 'GET')","if (path === '/api/admin/koin/policies' && method === 'GET')");
  assert.doesNotMatch(overview,/settleDueRounds\s*\(/);
  assert.match(engine,/if \(user\.role !== 'admin'\) return errorReply/);
});
test('Admin Member list opens read-only Koin account and ledger details',()=>{
  const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
  assert.match(admin,/data-admin-koin-account-view=/);
  assert.match(admin,/Rincian Koin/);
  assert.match(admin,/Ledger Koin Member/);
  assert.match(admin,/data-admin-koin-account-close/);
  assert.match(ui,/api\('\/api\/admin\/koin\/accounts\/'\+encodeURIComponent\(b\.dataset\.adminKoinAccountView\)\)/);
  assert.match(engine,/SELECT event_type,delta_available_cents,delta_reserved_cents,reference_id,actor_user_id,note,created_at FROM koin_ledger WHERE user_id=\?/);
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

test('App config documents multiplier as fixed, inclusive and not Admin-configurable',()=>{
  assert.match(index,/minimumTotalMultiplier: 1\.85/);
  assert.match(index,/maximumTotalMultiplier: 1\.95/);
  assert.match(index,/includesStake: true/);
  assert.match(index,/adminConfigurable: false/);
});
