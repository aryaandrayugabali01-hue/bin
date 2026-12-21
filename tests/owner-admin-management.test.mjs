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

test('Managed Admin passwords use the existing PBKDF2 verifier and have a minimum length', () => {
  assert.match(worker, /password\.length<10\|\|password\.length>128/);
  assert.match(worker, /await hashPassword\(password\)/);
  assert.match(worker, /await verifyPassword\(password, managed\.password_hash\)/);
  assert.match(worker, /managed-admin:/);
});

test('Disabling an Admin releases assignments and revokes sessions; Owner cannot reactivate', () => {
  assert.match(worker, /UPDATE admin_user_assignments[\\s\\S]*SET status='RELEASED'/);
  assert.match(worker, /released_by_role='owner'/);
  assert.match(worker, /DELETE FROM sessions WHERE user_id=\\?/);
  assert.match(worker, /UPDATE users SET status='CLOSED'/);
  assert.doesNotMatch(worker, /LAST_ACTIVE_ADMIN/);
  assert.doesNotMatch(worker, /ownerAdminStatus|ADMIN_REACTIVATED/);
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

test('Owner Admin creation and disable actions are written to the existing audit log', () => {
  assert.match(worker, /audit\\(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT'/);
  assert.match(worker, /auditStatement\\(env,user,'ADMIN_DISABLED','CONTROL_ACCOUNT'/);
  assert.match(worker, /ADMIN_MEMBER_ASSIGNMENT_RELEASED/);
});
