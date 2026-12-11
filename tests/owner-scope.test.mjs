import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Owner has read-only transaction monitoring, wallet reconciliation, proof viewing and system pause/resume', () => {
  for (const marker of [
    "path === '/api/owner/activity'",
    "path === '/api/owner/audit'",
    "path === '/api/owner/wallets'",
    "path==='/api/owner/system'",
    "/api/owner/deposits/",
    "/api/owner/withdrawals/",
    'owner-system-form',
    'owner-data-table',
    'owner-data-ip',
    'x.userIp',
    'x.reviewerIp',
    'data-owner-proof=',
    'data-owner-withdrawal-proof='
  ]) assert.ok(worker.includes(marker) || ui.includes(marker), 'missing Owner capability marker: ' + marker);
  assert.doesNotMatch(worker, /api\/owner\/users/);
  assert.doesNotMatch(worker, /api\/owner\/roles/);
  assert.doesNotMatch(ui, /owner-role-form|data-owner-user-status/);
  assert.doesNotMatch(ui, /Pengelolaan Role|Daftar Pengguna/);
});

test('Owner monitoring includes User and Admin IP/location and transaction proof visibility', () => {
  for (const marker of [
    'userIp: row.user_ip',
    'reviewerIp: row.reviewer_ip',
    'userCity: row.user_city',
    'reviewerCity: row.reviewer_city',
    'DEPOSIT_REQUESTED',
    'DEPOSIT_APPROVED',
    'WITHDRAWAL_REQUESTED',
    'WITHDRAWAL_APPROVED'
  ]) assert.ok(worker.includes(marker), 'missing audit mapping: ' + marker);
  assert.ok(ui.includes('owner-data-ip'));
  assert.ok(ui.includes('x.userIp'));
  assert.ok(ui.includes('x.reviewerIp'));
  assert.ok(ui.includes('data-owner-proof='));
  assert.ok(ui.includes('data-owner-withdrawal-proof='));
  assert.ok(ui.includes('Belum diunggah'));
  assert.ok(worker.includes("completed.status='APPROVED'"));
  assert.ok(worker.includes('payout_proof_data_url'));
  assert.ok(worker.includes('WITHDRAWAL_PAYOUT_PROOF_ATTACHED'));
});


test('Admin retains account, MOU and Koin controls while Member money routes are retired', () => {
  const engine = readFileSync(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
  for (const tab of ['dashboard','users','winrate-user','winrate','mou']) {
    assert.ok(ui.includes('data-admin-tab="'+tab+'"') || ui.includes("['"+tab+"'"), 'Admin navigation missing '+tab);
  }
  for (const marker of [
    "path === '/api/admin/users'",
    "path === '/api/admin/mous'",
    /path\s*===\s*'\/api\/admin\/audit'/
  ]) assert.ok(marker instanceof RegExp ? marker.test(worker) : worker.includes(marker), 'Admin route missing '+String(marker));
  for (const route of [
    '/api/admin/koin/policies','/api/admin/koin/analytics',
    '/api/admin/koin/audit','/api/admin/koin/reconciliation'
  ]) assert.ok(engine.includes(route), 'Koin Admin route missing '+route);
  assert.match(worker, /LEGACY_MEMBER_API_RETIRED/);
  assert.match(worker, /LEGACY_PAYMENT_API_RETIRED/);
  assert.match(ui, /id="admin-koin-global-form"/);
  assert.match(ui, /id="admin-koin-user-form"/);
});
test('Global pause blocks User and Admin mutations, while Owner can resume', () => {
  assert.ok(worker.includes("if(paused&&method!=='GET'&&!pauseExemptPaths.includes(path)&&!ownerResume)"));
  assert.ok(worker.includes("const ownerResume=path==='/api/owner/system'&&method==='POST'"));
  for (const authPath of ['/api/auth/login','/api/auth/logout','/api/admin/login','/api/admin/logout','/api/owner/login','/api/owner/logout']) {
    assert.ok(worker.includes("'" + authPath + "'"));
  }
});

test('Owner transaction table shows approval time, city, small IP text and modal proof', () => {
  assert.match(ui, /owner-data-table/);
  assert.match(ui, /owner-data-time/);
  assert.match(ui, /owner-data-city/);
  assert.match(ui, /owner-data-ip/);
  assert.match(ui, /x\.reviewedAt/);
  assert.match(ui, /x\.userIp/);
  assert.match(ui, /x\.reviewerIp/);
  assert.match(ui, /showOwnerProofModal\(proofData\.proofDataUrl/);
  assert.match(ui, /owner-proof-modal-backdrop/);
  assert.match(ui, /data-owner-proof-close/);
  assert.match(ui, /data-owner-page-index/);
});

test('Owner and Admin transaction notifications poll counts without rerendering the full page', () => {
  assert.match(ui, /admin-transaction-alert/);
  assert.match(ui, /owner-transaction-alert/);
  assert.match(ui, /pollAdminTransactionNotifications/);
  assert.match(ui, /pollOwnerTransactionNotifications/);
  assert.doesNotMatch(ui, /setInterval\(\(\)=>\{if\(state\.user\)refresh\(\{background:true\}\)/);
  assert.match(ui, /updateTradeMarketElements/);
});
