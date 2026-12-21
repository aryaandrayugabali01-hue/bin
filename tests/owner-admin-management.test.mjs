import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const authEpochMigration = readFileSync(new URL('../migrations/0035_auth_session_generation.sql', import.meta.url), 'utf8');

test('Owner alone can list, create, and disable Admin accounts', () => {
  assert.match(worker, /path===['"]\/api\/owner\/admins['"]&&method===['"]GET['"]/);
  assert.match(worker, /path===['"]\/api\/owner\/admins['"]&&method===['"]POST['"]/);
  assert.match(worker, /ownerAdminDelete=path\.match\(\/\^\\\/api\\\/owner\\\/admins/);
  assert.match(worker, /requireRole\(user,\['owner'\]\)/);
  assert.ok(worker.includes("auditStatement(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT'"));
  assert.match(worker, /ADMIN_DISABLED/);
});


test('Owner cannot freeze or reactivate Admins and may disable the last active Admin',()=>{
  assert.doesNotMatch(worker,/ownerAdminStatus/);
  assert.doesNotMatch(worker,/ADMIN_UNFROZEN/);
  assert.doesNotMatch(ui,/data-owner-admin-status/);
  assert.doesNotMatch(ui,/Aktifkan kembali/);
  assert.match(worker,/UPDATE users SET status='CLOSED',auth_epoch=auth_epoch\+1,updated_at=\?/);
  assert.doesNotMatch(worker,/LAST_ACTIVE_ADMIN/);
  assert.match(worker,/UPDATE admin_user_assignments[\s\S]*SET status='RELEASED'/);
  assert.match(worker,/released_by_role='owner'/);
  assert.match(worker,/DELETE FROM sessions WHERE user_id=\?/);
});

test('Sessions are bound to auth generation and account transitions advance it', () => {
  assert.ok(worker.includes('s.auth_epoch=u.auth_epoch'));
  assert.ok(worker.includes('INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)'));
  assert.ok(worker.includes("WHERE u.id=? AND u.status='ACTIVE' AND u.auth_epoch=?"));
  assert.ok(worker.includes('auth_epoch=auth_epoch+1'));
  assert.ok(authEpochMigration.includes('ALTER TABLE users ADD COLUMN auth_epoch INTEGER NOT NULL DEFAULT 0'));
  assert.ok(authEpochMigration.includes('ALTER TABLE sessions ADD COLUMN auth_epoch INTEGER NOT NULL DEFAULT 0'));
});

test('Password changes must remain bound to the authenticated session generation', () => {
  const passwordStart = worker.indexOf("if (path === '/api/profile/password' && method === 'POST')");
  const passwordEnd = worker.indexOf("if (path === '/api/notifications' && method === 'GET')", passwordStart);
  const passwordHandler = worker.slice(passwordStart, passwordEnd);
  assert.ok(passwordStart >= 0 && passwordEnd > passwordStart);
  assert.ok(passwordHandler.includes("AND auth_epoch=? RETURNING auth_epoch"));
  assert.ok(passwordHandler.includes("Number(user.sessionAuthEpoch)"));
  assert.ok(worker.includes("s.auth_epoch AS session_auth_epoch"));
});

test('Managed Admin passwords use the existing PBKDF2 verifier and have a minimum length', () => {
  assert.match(worker, /password\.length<10\|\|password\.length>128/);
  assert.match(worker, /await hashPassword\(password\)/);
  assert.match(worker, /await verifyPassword\(password, managed\.password_hash\)/);
  assert.match(worker, /managed-admin:/);
});

test('Disabling an Admin revokes sessions and allows the last active Admin to be disabled', () => {
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\?/);
  assert.doesNotMatch(worker, /LAST_ACTIVE_ADMIN/);
  assert.match(worker, /UPDATE users SET status='CLOSED'/);
});

test('Owner UI exposes Admin creation and disable controls without displaying passwords', () => {
  assert.match(ui, /owner-admin-create-form/);
  assert.match(ui, /data-owner-admin-delete=/);
  assert.match(ui, /Tambah Admin/);
  assert.match(ui, /Nonaktifkan/);
  assert.doesNotMatch(ui, /adminAccounts\.password_hash/);
});

test('Managed Admin login is unavailable to frozen or closed accounts', () => {
  assert.match(worker, /managed\.status === 'ACTIVE'/);
  assert.match(worker, /role='admin' LIMIT 1/);
});

test('Owner Admin creation rejects malformed IDs and short passwords', () => {
  assert.match(worker, /INVALID_ADMIN_ID/);
  assert.match(worker, /INVALID_ADMIN_PASSWORD/);
  assert.match(worker, /ADMIN_ID_EXISTS/);
});

test('Admin deletion is restricted to existing Admin records and is idempotently guarded', () => {
  assert.match(worker, /target\.role!=='admin'/);
  assert.match(worker, /ADMIN_NOT_FOUND/);
  assert.match(worker, /ADMIN_ALREADY_DISABLED/);
});

test('Owner Admin creation and atomic disable write the expected audit records', () => {
  assert.ok(worker.includes("auditStatement(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT'"));
  assert.match(worker, /auditStatement\(env,user,'ADMIN_DISABLED','CONTROL_ACCOUNT'/);
  assert.match(worker, /INSERT INTO audit_logs \(id,actor_user_id,action,entity_type,entity_id,metadata_json\) SELECT \?,\?,\?,\?,\?,\? WHERE changes\(\)=1/);
});

test('Owner Admin creation and its audit record commit atomically', () => {
  const start = worker.indexOf("if(path==='/api/owner/admins'&&method==='POST'){");
  const end = worker.indexOf('const ownerAdminDelete', start);
  const block = worker.slice(start, end);
  assert.ok(start >= 0 && end > start, 'Owner Admin creation handler must be present');
  assert.ok(block.includes('env.DB.batch(['));
  assert.ok(block.includes('ON CONFLICT(email) DO NOTHING'));
  assert.ok(block.includes("auditStatement(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT',id,{username},request,true)"));
  assert.ok(block.includes('ADMIN_ID_EXISTS'));
});

test('Control login rate-limits before managed Admin password verification and clears only the username limiter after success', () => {
  const start = worker.indexOf('async function controlLogin(');
  const end = worker.indexOf('async function rateLimitAuth(', start);
  const block = worker.slice(start, end);
  const rateLimitIndex = block.indexOf('admitDualRateLimitAttempt');
  const passwordVerifyIndex = block.indexOf('verifyPassword(password, managed.password_hash)');
  assert.ok(start >= 0 && end > start, 'control login handler must be present');
  assert.ok(rateLimitIndex >= 0 && passwordVerifyIndex > rateLimitIndex,
    'blocked managed Admin login must be rejected before PBKDF2 password verification');
  assert.ok(block.includes("DELETE FROM auth_attempts WHERE key=?').bind(limiterKeys[1]).run();"),
    'successful control login must clear only the username key and preserve the shared IP quota');
  assert.doesNotMatch(block, /DELETE FROM auth_attempts WHERE key IN/);
});

test('Owner mutations use current Owner session and release assignments only through Owner disable',()=>{
  const createStart=worker.indexOf("if(path==='/api/owner/admins'&&method==='POST'){");
  const deleteStart=worker.indexOf('const ownerAdminDelete',createStart);
  const systemStart=worker.indexOf("if(path==='/api/owner/system'&&method==='POST')");
  const systemEnd=worker.indexOf("if(path==='/api/admin/audit'",systemStart);
  assert.ok(createStart>=0&&deleteStart>createStart&&systemStart>deleteStart&&systemEnd>systemStart);
  for(const [label,block] of [
    ['Owner Admin create',worker.slice(createStart,deleteStart)],
    ['Owner Admin disable',worker.slice(deleteStart,systemStart)],
    ['Owner system pause/resume',worker.slice(systemStart,systemEnd)]
  ]) assert.ok(block.includes('currentOwnerActorPredicate'),label+' must bind the active Owner session');
  const disable=worker.slice(deleteStart,systemStart);
  assert.ok(disable.includes('UPDATE admin_user_assignments'));
  assert.ok(disable.includes("released_by_role='owner'"));
  assert.ok(disable.includes('DELETE FROM sessions WHERE user_id=?'));
  assert.doesNotMatch(worker,/ownerAdminStatus/);
  assert.doesNotMatch(worker,/\/api\/owner\/.*assignment/);
  const bootstrapStart=worker.indexOf("if (path === '/api/owner/bootstrap' && method === 'POST')");
  const bootstrapEnd=worker.indexOf("if (path.startsWith('/api/admin/')",bootstrapStart);
  assert.ok(bootstrapStart>=0&&bootstrapEnd>bootstrapStart);
  assert.ok(worker.slice(bootstrapStart,bootstrapEnd).includes('auth_epoch=?'));
  assert.ok(worker.includes('currentOwnerActorIsActive'));
});
