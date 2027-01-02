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
  assert.ok(worker.includes('ADMIN_MEMBER_ASSIGNMENT_RELEASED'));
  assert.match(worker, /released_by_role='owner'/);
});


test('Owner can freeze and reactivate Admin accounts without Member status authority', () => {
  assert.match(worker, /ownerAdminStatus=path\.match\(\/\^\\\/api\\\/owner\\\/admins/);
  assert.match(worker, /SELECT id,display_name,status,role FROM users WHERE id=\? AND role='admin'/);
  assert.match(worker, /ADMIN_FROZEN/);
  assert.match(worker, /ADMIN_UNFROZEN/);
  const reactivateStart = worker.indexOf("UPDATE users SET status='ACTIVE',auth_epoch=auth_epoch+1,updated_at=?");
  const reactivateEnd = worker.indexOf("if(Number(results[0]?.meta?.changes||0)!==1)", reactivateStart);
  assert.ok(reactivateStart >= 0 && reactivateEnd > reactivateStart, 'reactivation must use the guarded atomic batch');
  assert.ok(worker.slice(reactivateStart, reactivateEnd).includes('DELETE FROM sessions WHERE user_id=? AND changes()=1'));
  assert.match(worker, /LAST_ACTIVE_ADMIN/);
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\? AND changes\(\)=1/);
  assert.match(ui, /data-owner-admin-status="FROZEN"/);
  assert.match(ui, /data-owner-admin-status="ACTIVE"/);
  assert.match(ui, /Aktifkan kembali/);
  assert.match(ui, /Bekukan/);
  const frozenStart = ui.indexOf('data-owner-admin-status="ACTIVE"');
  const frozenEnd = ui.indexOf("Nonaktif permanen", frozenStart);
  assert.ok(frozenStart >= 0 && frozenEnd > frozenStart);
  assert.ok(ui.slice(frozenStart, frozenEnd).includes('data-owner-admin-delete='));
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

test('Disabling an Admin revokes sessions and preserves at least one active Admin', () => {
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\?/);
  assert.match(worker, /LAST_ACTIVE_ADMIN/);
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
  const end = worker.indexOf('const ownerAdminStatus', start);
  const block = worker.slice(start, end);
  assert.ok(start >= 0 && end > start, 'Owner Admin creation handler must be present');
  assert.ok(block.includes('env.DB.batch(['));
  assert.ok(block.includes('ON CONFLICT(email) DO NOTHING'));
  assert.ok(block.includes("auditStatement(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT',id,{username},request,true)"));
  assert.ok(block.includes('ADMIN_ID_EXISTS'));
});

test('Control login rate-limits before managed Admin lookup and PBKDF2 verification, then clears only the username limiter', () => {
  const start = worker.indexOf('async function controlLogin(');
  const end = worker.indexOf('async function admitDualRateLimitAttempt(', start);
  const block = worker.slice(start, end);
  const rateLimitIndex = block.indexOf('admitDualRateLimitAttempt(env, limiterKeys)');
  const managedLookupIndex = block.indexOf("SELECT id,email,display_name,role,status,password_hash,auth_epoch FROM users WHERE email=? AND role='admin'");
  assert.ok(block.includes('password_hash,auth_epoch FROM users'),
    'managed Admin lookup must read auth_epoch so sessionForUser binds the current generation');
  const passwordVerifyIndex = block.indexOf('verifyPassword(password, managed.password_hash)');
  assert.ok(start >= 0 && end > start, 'control login handler must be present');
  assert.ok(rateLimitIndex >= 0 && managedLookupIndex > rateLimitIndex && passwordVerifyIndex > rateLimitIndex,
    'blocked managed Admin login must be rejected before account lookup and PBKDF2 password verification');
  assert.doesNotMatch(block, /env\.ADMIN_USERNAME|env\.ADMIN_PASSWORD/,
    'Admin login must not authenticate from legacy Admin secret bindings');
  assert.ok(block.includes("DELETE FROM auth_attempts WHERE key=?').bind(limiterKeys[1]).run();"),
    'successful control login must clear only the username key and preserve the shared IP quota');
  assert.doesNotMatch(block, /DELETE FROM auth_attempts WHERE key IN/);
});

test('Owner mutations are fenced by the current Owner session generation', () => {
  const createStart = worker.indexOf("if(path==='/api/owner/admins'&&method==='POST'){");
  const createEnd = worker.indexOf('const ownerAdminStatus', createStart);
  const statusStart = createEnd;
  const deleteStart = worker.indexOf('const ownerAdminDelete', statusStart);
  const systemStart = worker.indexOf("if(path==='/api/owner/system'&&method==='POST')");
  const systemEnd = worker.indexOf("if(path==='/api/admin/audit'", systemStart);
  const bootstrapStart = worker.indexOf("if (path === '/api/owner/bootstrap' && method === 'POST')");
  const bootstrapEnd = worker.indexOf("if (path.startsWith('/api/admin/')", bootstrapStart);
  assert.ok(createStart >= 0 && createEnd > createStart);
  assert.ok(deleteStart > statusStart && systemStart > deleteStart);
  for (const [label, block] of [
    ['Owner Admin create', worker.slice(createStart, createEnd)],
    ['Owner Admin status', worker.slice(statusStart, deleteStart)],
    ['Owner Admin permanent disable', worker.slice(deleteStart, systemStart)],
    ['Owner system pause/resume', worker.slice(systemStart, systemEnd)]
  ]) {
    assert.ok(block.includes('currentOwnerActorPredicate'), label+' must bind the live Owner actor in the write SQL');
  }
  assert.ok(bootstrapStart >= 0 && bootstrapEnd > bootstrapStart);
  assert.ok(worker.slice(bootstrapStart, bootstrapEnd).includes('auth_epoch=?'),
    'Owner bootstrap and recovery must bind the captured session generation');
  assert.ok(worker.includes('currentOwnerActorIsActive'));
});


test('Control-account bootstrap helper is Owner-only and cannot create Admin rows', () => {
  const start = worker.indexOf('async function ensureControlUser(env, role, username) {');
  const end = worker.indexOf('async function controlLogin(', start);
  const block = worker.slice(start, end);
  assert.ok(start >= 0 && end > start, 'control-account bootstrap helper must be present');
  assert.match(block, /if \(role !== 'owner'\)/);
  assert.match(block, /ADMIN_PROVISIONING_REQUIRES_OWNER/);
  assert.match(block, /return ensureOwnerControlUser\(env, username, email\)/);
  assert.doesNotMatch(block, /INSERT INTO users/);
});
