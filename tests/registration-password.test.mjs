import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const backend = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

function registrationHandler() {
  const start = backend.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = backend.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  assert.ok(start >= 0 && end > start, 'registration and login handlers must exist');
  return backend.slice(start, end);
}

test('registration accepts WhatsApp and password without an invitation code', () => {
  const handler = registrationHandler();
  assert.match(handler, /normalizePhone\\(body\\.phone\\)/);
  assert.match(handler, /String\\(body\\.password \\|\\| ''\\)/);
  assert.match(handler, /password\\.length < 6/);
  assert.match(handler, /hashPassword\\(password\\)/);
  assert.doesNotMatch(handler, /inviteCode|invite_codes|INVITE_CODE|INVALID_INVITE_CODE/i);
});

test('registration creates a user, wallet rows, and an audit record with an empty legacy invite field', () => {
  const handler = registrationHandler();
  assert.match(handler, /INSERT INTO users\\(id,email,phone,invite_code_used,display_name,password_hash\\) VALUES\\(\\?,\\?,\\?,\\?,\\?,\\?\\)/);
  assert.match(handler, /INSERT INTO wallets\\(user_id,asset,available_units,locked_units\\)/);
  assert.match(handler, /USER_REGISTERED/);
  assert.ok(handler.includes(".bind(userId, internalEmail, phone, '', displayName, passwordHash)"));
  assert.match(handler, /registrationMethod: 'password'/);
});

test('login continues to verify the password for the WhatsApp account', () => {
  const start = backend.indexOf("if (path === '/api/auth/login' && method === 'POST')");
  const end = backend.indexOf("if (path === '/api/auth/logout'", start);
  const handler = backend.slice(start, end > start ? end : start + 3000);
  assert.match(handler, /normalizePhone\\(body\\.phone\\)/);
  assert.match(handler, /verifyPassword\\(password, user\\.password_hash\\)/);
});

test('user signup UI only submits WhatsApp phone and password and exposes Google sign-in', () => {
  const start = ui.indexOf('function authView(){');
  const end = ui.indexOf('\\nfunction ', start + 1);
  assert.ok(start >= 0 && end > start, 'auth view must exist');
  const view = ui.slice(start, end);
  assert.ok(view.includes('Nomor WhatsApp aktif'));
  assert.ok(view.includes('Kata Sandi (minimal 6 karakter)'));
  assert.ok(view.includes('name="password"'));
  assert.ok(view.includes('Daftar / Masuk dengan Google'));
  assert.ok(view.includes('href="/api/auth/google/start"'));
  assert.doesNotMatch(view, /Kode Undangan|inviteCode|ibiner atau binerlive/i);
  assert.doesNotMatch(ui, /name="inviteCode"/);
  assert.ok(ui.includes('Arsip Kode Undangan'));
});

test('registration request sends only phone and password', () => {
  assert.ok(ui.includes("api('/api/auth/register',{method:'POST',body:{phone:state.registerPhone,password:data.password}})"));
  assert.doesNotMatch(ui, /body:\\{phone:state\\.registerPhone,password:data\\.password,inviteCode:/);
});
