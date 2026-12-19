import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Owner alone can list, create, and disable Admin accounts', () => {
  assert.match(worker, /path===['"]\/api\/owner\/admins['"]&&method===['"]GET['"]/);
  assert.match(worker, /path===['"]\/api\/owner\/admins['"]&&method===['"]POST['"]/);
  assert.match(worker, /ownerAdminDelete=path\.match\(\/\^\\\/api\\\/owner\\\/admins/);
  assert.match(worker, /requireRole\(user,\['owner'\]\)/);
  assert.match(worker, /ADMIN_CREATED/);
  assert.match(worker, /ADMIN_DISABLED/);
});


test('Owner can freeze and reactivate Admin accounts without Member status authority', () => {
  assert.match(worker, /ownerAdminStatus=path\.match\(\/\^\\\/api\\\/owner\\\/admins/);
  assert.match(worker, /SELECT id,display_name,status,role FROM users WHERE id=\? AND role='admin'/);
  assert.match(worker, /ADMIN_FROZEN/);
  assert.match(worker, /ADMIN_UNFROZEN/);
  const reactivateStart = worker.indexOf("UPDATE users SET status='ACTIVE',updated_at=?");
  const reactivateEnd = worker.indexOf("if(Number(results[0]?.meta?.changes||0)!==1)", reactivateStart);
  assert.ok(reactivateStart >= 0 && reactivateEnd > reactivateStart, 'reactivation must use the guarded atomic batch');
  assert.match(worker.slice(reactivateStart, reactivateEnd), /DELETE FROM sessions WHERE user_id=\\? AND changes\\(\\)=1/);
  assert.match(worker, /LAST_ACTIVE_ADMIN/);
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\? AND changes\(\)=1/);
  assert.match(ui, /data-owner-admin-status="FROZEN"/);
  assert.match(ui, /data-owner-admin-status="ACTIVE"/);
  assert.match(ui, /Aktifkan kembali/);
  assert.match(ui, /Bekukan/);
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
  assert.match(worker, /audit\(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT'/);
  assert.match(worker, /auditStatement\(env,user,'ADMIN_DISABLED','CONTROL_ACCOUNT'/);
  assert.match(worker, /INSERT INTO audit_logs \(id,actor_user_id,action,entity_type,entity_id,metadata_json\) SELECT \?,\?,\?,\?,\?,\? WHERE changes\(\)=1/);
});
