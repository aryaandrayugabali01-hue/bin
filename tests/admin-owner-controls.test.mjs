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

test('Owner account, system and audit controls remain available without finance proof UI', () => {
  assert.match(worker, /api\\/owner\\/admins/);
  assert.match(worker, /api\\/owner\\/system/);
  assert.match(worker, /api\\/owner\\/audit/);
  assert.match(worker, /requireRole\\(user,\\['owner'\\]\\)/);
  const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
  assert.match(owner, /owner-system-form/);
  assert.match(owner, /owner-admin-create-form/);
  assert.doesNotMatch(owner, /deposit|withdrawal|wallet|proof/i);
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

test('audit records continue to capture request and Cloudflare location metadata', () => {
  assert.match(worker, /auditRequestContext/);
  assert.match(worker, /CF-Connecting-IP/);
  assert.match(worker, /city:cf\\.city/);
  assert.match(worker, /region:cf\\.region/);
  assert.match(worker, /country:cf\\.country/);
  assert.match(worker, /api\\/admin\\/audit/);
});

test('real execution remains disabled and Admin Winrate is explicitly non-operational', () => {
  assert.match(worker, /realExecution:\\s*false/);
  assert.match(worker, /KOIN_PREVIEW/);
  const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
  assert.match(admin, /data-admin-panel="winrate"/);
  assert.match(admin, /Winrate Global/);
  assert.match(admin, /Winrate Per User/);
  assert.match(admin, /BELUM AKTIF/);
  assert.match(admin, /disabled/);
  assert.doesNotMatch(ui, /function adminStage1Panels\\(/);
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

test('Owner console displays audit events instead of legacy financial transaction monitoring', () => {
  const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
  assert.match(owner, /Catatan Operasional/);
  assert.doesNotMatch(owner, /deposit|withdrawal|wallet|proof/i);
});
