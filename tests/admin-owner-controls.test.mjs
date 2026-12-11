import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';

const read = (relative) => readFileSync(new URL('../' + relative, import.meta.url), 'utf8');
const worker = read('src/index.js');
const ui = read('src/ui.js');
const migration = read('migrations/0005_system_control.sql');

test('restored source and compressed deployment snapshots are byte-identical', () => {
  const packedWorker = gunzipSync(Buffer.from(read('src/index.js.gz.b64').trim(), 'base64')).toString('utf8');
  const packedUi = gunzipSync(Buffer.from(read('src/ui.js.gz.b64').trim(), 'base64')).toString('utf8');
  assert.equal(packedWorker, worker);
  assert.equal(packedUi, ui);
});

test('User, Admin, and Owner use independent server-side session cookies', () => {
  assert.match(worker, /biner_admin_session/);
  assert.match(worker, /biner_owner_session/);
  assert.match(worker, /biner_session/);
  assert.match(worker, /path\.startsWith\('\/api\/admin\/'\).*biner_admin_session/);
  assert.match(worker, /path\.startsWith\('\/api\/owner\/'\).*biner_owner_session/);
});

test('Admin can freeze only User accounts and records the action', () => {
  assert.match(worker, /api\/admin\/users/);
  assert.match(worker, /target\.role!=='user'/);
  assert.match(worker, /USER_FROZEN/);
  assert.match(worker, /USER_UNFROZEN/);
  assert.match(ui, /data-user-status=/);
});

test('Owner-only proof access and audit routes are present', () => {
  assert.match(worker, /api\/owner\/deposits/);
  assert.match(worker, /api\/owner\/withdrawals/);
  assert.match(worker, /requireRole\(user,\['owner'\]\)/);
  assert.match(worker, /api\/admin\/audit/);
  assert.match(ui, /data-owner-proof=/);
  assert.match(ui, /data-owner-withdrawal-proof=/);
});

test('Owner pause/resume is backed by an additive singleton migration', () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS system_control/);
  assert.match(migration, /INSERT OR IGNORE INTO system_control/);
  assert.match(worker, /api\/owner\/system/);
  assert.match(worker, /SYSTEM_PAUSED/);
  assert.match(worker, /pauseExemptPaths=.*api\/admin\/login.*api\/owner\/login/);
  assert.match(worker, /ownerResume=path===['\"]\/api\/owner\/system['\"]&&method===['\"]POST['\"]/);
  assert.match(ui, /owner-system-form/);
  assert.match(ui, /Pause aplikasi/);
  assert.match(ui, /Resume aplikasi/);
});

test('new audit records include request IP and Cloudflare location metadata', () => {
  assert.match(worker, /auditRequestContext/);
  assert.match(worker, /CF-Connecting-IP/);
  assert.match(worker, /city:cf\.city/);
  assert.match(worker, /region:cf\.region/);
  assert.match(worker, /country:cf\.country/);
  assert.match(ui, /owner-data-ip/);
  assert.match(ui, /x\.userIp/);
  assert.match(ui, /x\.reviewerIp/);
});

test('Koin Admin policy is persisted server-side while real cash payouts remain disabled', () => {
  assert.match(worker, /realExecution:\\s*false/);
  assert.match(ui, /tidak ada pencairan bank otomatis/i);
  const panel = ui.slice(ui.indexOf('function adminWinratePanel(){'), ui.indexOf('function adminWinrateAnalyticsPanel(){'));
  assert.match(panel, /Global menjadi kebijakan default/);
  assert.match(panel, /Override Per User/);
  assert.match(panel, /Simpan Policy Global/);
  assert.match(panel, /Simpan Override Per User/);
  assert.match(ui, /api\\('\/api\/admin\/winrate\/global'/);
  assert.match(ui, /api\\('\/api\/admin\/winrate\/users\//);
  assert.match(worker, /handleKoinApi/);
  assert.match(ui, /BACKEND D1/);
  assert.doesNotMatch(panel, /Simpan konfigurasi · belum aktif|pratinjau saja/);
});

test('a frozen Admin or Owner control account cannot be reactivated by login', () => {
  assert.match(worker, /CONTROL_ACCOUNT_DISABLED/);
  assert.match(worker, /CONTROL_ROLE_MISMATCH/);
  assert.doesNotMatch(worker, /UPDATE users SET role=\?,status='ACTIVE'/);
});

test('viewing deposit proof and all role-specific logout actions are audited', () => {
  assert.match(worker, /DEPOSIT_PROOF_VIEWED/);
  assert.match(worker, /USER_LOGOUT/);
  assert.match(worker, /ADMIN_LOGOUT/);
  assert.match(worker, /OWNER_LOGOUT/);
});

test('Owner transaction activity shows separate user and reviewer IP/location from audit events', () => {
  for (const marker of [
    "$.request.ip", "$.request.city", "$.request.region", "$.request.country",
    "DEPOSIT_REQUESTED", "WITHDRAWAL_REQUESTED", "DEPOSIT_APPROVED", "WITHDRAWAL_APPROVED"
  ]) assert.ok(worker.includes(marker), 'missing audit field ' + marker);
  assert.match(worker, /userIp: row\.user_ip/);
  assert.match(worker, /reviewerIp: row\.reviewer_ip/);
  assert.match(ui, /owner-data-ip/);
  assert.match(ui, /x\.userIp/);
  assert.match(ui, /x\.reviewerIp/);
  assert.match(worker, /WITHDRAWAL_PAYOUT_PROOF_ATTACHED/);
  assert.match(worker, /payout_proof_data_url/);
});
