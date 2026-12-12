import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';

const read=(relative)=>readFileSync(new URL('../'+relative,import.meta.url),'utf8');
const worker=read('src/index.js');
const ui=read('src/ui.js');
const migration=read('migrations/0005_system_control.sql');

test('restored source and compressed deployment snapshots are byte-identical',()=>{
  const packedWorker=gunzipSync(Buffer.from(read('src/index.js.gz.b64').trim(),'base64')).toString('utf8');
  const packedUi=gunzipSync(Buffer.from(read('src/ui.js.gz.b64').trim(),'base64')).toString('utf8');
  assert.equal(packedWorker,worker);
  assert.equal(packedUi,ui);
});

test('User, Admin and Owner keep independent server-side sessions',()=>{
  for(const marker of ['biner_admin_session','biner_owner_session','biner_session'])assert.ok(worker.includes(marker));
  assert.ok(worker.includes("path.startsWith('/api/admin/')"));
  assert.ok(worker.includes("path.startsWith('/api/owner/')"));
});

test('Admin can freeze only User accounts and records the action',()=>{
  for(const marker of ["target.role!=='user'","USER_FROZEN","USER_UNFROZEN"])assert.ok(worker.includes(marker));
  assert.ok(ui.includes('data-user-status='));
});

test('Owner retains Admin management, system controls and audit without finance proof UI',()=>{
  for(const marker of ["path==='/api/owner/admins'","path==='/api/owner/system'","path === '/api/owner/audit'"])assert.ok(worker.includes(marker));
  const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
  for(const marker of ["api('/api/owner/system')","api('/api/owner/admins')","api('/api/owner/audit')",'owner-admin-create-form','owner-system-form'])assert.ok(owner.includes(marker));
  assert.doesNotMatch(owner,/deposit|withdrawal|wallet|proof/i);
});

test('Owner pause/resume remains backed by existing singleton migration',()=>{
  assert.match(migration,/CREATE TABLE IF NOT EXISTS system_control/);
  assert.match(migration,/INSERT OR IGNORE INTO system_control/);
  assert.ok(worker.includes("path==='/api/owner/system'&&method==='POST'"));
  assert.ok(worker.includes('SYSTEM_PAUSED'));
  assert.ok(ui.includes('Pause aplikasi'));
  assert.ok(ui.includes('Resume aplikasi'));
});

test('audit records and role-specific logout remain active',()=>{
  for(const marker of ['auditRequestContext','CF-Connecting-IP','city:cf.city','region:cf.region','country:cf.country','USER_LOGOUT','ADMIN_LOGOUT','OWNER_LOGOUT'])assert.ok(worker.includes(marker));
  assert.ok(worker.includes("path === '/api/admin/audit'"));
  assert.ok(worker.includes("path === '/api/owner/audit'"));
});

test('real execution is disabled and Admin Winrate is explicitly non-operational',()=>{
  assert.ok(worker.includes('realExecution: false'));
  assert.ok(worker.includes('KOIN_PREVIEW'));
  const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
  for(const marker of ['data-admin-panel="winrate"','Winrate Global','Winrate Per User','BELUM AKTIF','disabled'])assert.ok(admin.includes(marker));
  assert.equal(ui.includes('function adminStage1Panels(){'),false);
});

test('Owner console displays audit events instead of legacy financial transaction monitoring',()=>{
  const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
  assert.ok(owner.includes('Catatan Operasional'));
  assert.doesNotMatch(owner,/deposit|withdrawal|wallet|proof/i);
});
