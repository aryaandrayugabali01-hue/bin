import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const JSON_LIMIT = 2.5 * 1024 * 1024;
const AUTH_LIMIT = 8 * 1024;
const sessionToken = 'api-body-limit-qa-session';
const sessionHash = createHash('sha256').update(sessionToken).digest('base64');
const qaUser = {
  id: 'api-body-limit-qa-user',
  email: 'qa@example.invalid',
  phone: '081234567890',
  display_name: 'QA Body Limit',
  role: 'user',
  status: 'ACTIVE',
  created_at: '2026-12-12T00:00:00.000Z',
  bank: null,
  account_number: null,
  account_name: null,
  is_verified: 0
};

class BodyLimitD1 {
  constructor(user = null) {
    this.user = user;
    this.queries = [];
    this.writes = 0;
  }
  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); }
    };
  }
  async first(sql, args) {
    this.queries.push(sql);
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('SELECT blocked_until FROM auth_attempts')) return null;
    if (sql.includes('FROM sessions s JOIN users u')) {
      assert.equal(args[0], sessionHash);
      return this.user;
    }
    if (sql.includes('FROM users WHERE lower(email)=?')) return null;
    throw new Error('Unexpected QA query: ' + sql);
  }
  async run(sql) {
    this.writes++;
    this.queries.push(sql);
    return { meta: { changes: 1 } };
  }
  async all(sql) {
    throw new Error('Unexpected QA all query: ' + sql);
  }
}

function post(path, body, headers = {}) {
  return new Request('https://biner.my.id' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body
  });
}

function oversizedJson(limit) {
  return JSON.stringify({ padding: 'x'.repeat(limit), identifier: 'qa', password: 'x' });
}

test('default JSON routes reject bodies above 2.5 MiB before password lookup', async () => {
  const db = new BodyLimitD1(qaUser);
  const body = JSON.stringify({
    currentPassword: 'qa-current',
    newPassword: 'qa-new-password',
    padding: 'x'.repeat(JSON_LIMIT)
  });
  const request = post('/api/profile/password', body, { Cookie: 'biner_session=' + sessionToken });
  const response = await app.fetch(request, { DB: db }, {});
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
  assert.equal(db.queries.some(sql => sql.includes('SELECT password_hash')), false);
});

test('User registration rejects an auth payload above 8 KiB', async () => {
  const db = new BodyLimitD1();
  const body = JSON.stringify({ phone: '081234567890', password: '123456', padding: 'x'.repeat(AUTH_LIMIT) });
  const response = await app.fetch(post('/api/auth/register', body), { DB: db }, {});
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
});

test('User login rejects an auth payload above 8 KiB', async () => {
  const db = new BodyLimitD1();
  const response = await app.fetch(post('/api/auth/login', oversizedJson(AUTH_LIMIT)), { DB: db }, {});
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
});

test('Admin control login rejects a payload above 8 KiB', async () => {
  const db = new BodyLimitD1();
  const env = { DB: db, ADMIN_USERNAME: 'qa-admin', ADMIN_PASSWORD: 'qa-password' };
  const response = await app.fetch(post('/api/admin/login', oversizedJson(AUTH_LIMIT)), env, {});
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
});

test('Owner control login rejects a payload above 8 KiB', async () => {
  const db = new BodyLimitD1();
  const env = { DB: db, OWNER_USERNAME: 'qa-owner', OWNER_PASSWORD: 'qa-password' };
  const response = await app.fetch(post('/api/owner/login', oversizedJson(AUTH_LIMIT)), env, {});
  assert.equal(response.status, 413);
  assert.equal((await response.json()).error.code, 'PAYLOAD_TOO_LARGE');
});

test('an in-limit User login body still reaches normal credential validation', async () => {
  const db = new BodyLimitD1();
  const body = JSON.stringify({ identifier: 'missing@example.invalid', password: 'wrong-password' });
  const response = await app.fetch(post('/api/auth/login', body), { DB: db }, {});
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error.code, 'INVALID_CREDENTIALS');
});
