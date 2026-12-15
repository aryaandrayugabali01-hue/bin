import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../migrations/0007_invite_codes.sql', import.meta.url), 'utf8');

const invitationCodes = [
  'NXSK82MHOGE0',
  'NXO5J94L0GTO',
  'NXO2VW4D6TTY',
  'NX215215F32Y',
  'NXVUKGW3RJ13'
];

test('all five owner-issued invite codes match the production migration hashes', () => {
  const hashes = [...migration.matchAll(/'([A-Za-z0-9+/]{43}=)'/g)].map(x => x[1]);
  assert.equal(hashes.length, 5);
  assert.deepEqual(invitationCodes.map(code => createHash('sha256').update(code).digest('base64')), hashes);
});

test('new registrations use phone and password; old invitation data is archive-only', () => {
  const start = worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = worker.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  const handler = worker.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(handler, /normalizePhone\(body\.phone\)/);
  assert.match(handler, /hashPassword\(password\)/);
  assert.doesNotMatch(handler, /inviteCode|invite_codes|INVALID_INVITE_CODE/i);
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'GET'"));
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'POST'"));
  assert.ok(worker.includes('INVITATION_WHITELIST_LOCKED'));
  assert.doesNotMatch(ui, /data-admin-panel="invites"|Arsip Kode Undangan|admin-invite-form/);
  assert.doesNotMatch(ui, /name="inviteCode"/);
  assert.doesNotMatch(ui, /admin-invite-form/);
});

test('User login and registration render the authenticated home before market refresh', () => {
  assert.ok(ui.includes("state.user=res.user;state.page='home';state.memberBackStack=[];render();toast('Selamat datang kembali.'"));
  assert.ok(ui.includes("state.registerStep='phone';state.registerPhone='';state.page='home';render();toast('Pendaftaran berhasil. Akun dan sesi berhasil dibuat.'"));
});

test('new Member registrations no longer create a legacy multi-asset wallet or initial Koin credit', () => {
  const start = worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = worker.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  const registration = worker.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.doesNotMatch(registration, /INSERT INTO wallets/);
  assert.doesNotMatch(registration, /INSERT INTO ledger/);
  assert.match(worker, /initialProvisioning: 0/);
  assert.match(worker, /provisioning: 'ADMIN_MANUAL'/);
});

test('Google OAuth registration does not create legacy multi-asset wallets or initial Koin credit', () => {
  const start = worker.indexOf('async function completeGoogleLogin(request, env) {');
  const end = worker.indexOf('function constantTimeEqual', start);
  assert.ok(start >= 0 && end > start);
  const googleRegistration = worker.slice(start, end);
  assert.doesNotMatch(googleRegistration, /INSERT(?: OR IGNORE)? INTO wallets/i);
  assert.doesNotMatch(googleRegistration, /INSERT INTO ledger/i);
});


test('registration IP limiter uses atomic admission instead of a read-then-increment race', () => {
  const start = worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = worker.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  const handler = worker.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.match(handler, /admitDualRateLimitAttempt\(env, \[registrationKey\]\)/);
  assert.doesNotMatch(handler, /authBlocked\(env, registrationKey\)/);
  assert.doesNotMatch(handler, /rateLimitAuth\(env, registrationKey, false\)/);
  assert.match(handler, /rateLimitAuth\(env, registrationKey, true\)/);
});
