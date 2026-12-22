import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const ORIGIN = 'https://biner.test';
const SESSION_TOKEN = 'qa-member-session-token';
const SESSION_HASH = createHash('sha256').update(SESSION_TOKEN).digest('base64');

function request(path, method = 'GET', headers = {}, body) {
  return new Request(ORIGIN + path, {
    method,
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
}

function routeOnlyEnv() {
  return {
    DB: {
      prepare(sql) {
        const statement = {
          sql,
          args: [],
          bind(...args) { this.args = args; return this; },
          async first() {
            if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
            if (sql.includes('FROM sessions s JOIN users u')) {
              return this.args[0] === SESSION_HASH ? {
                id: 'qa-member-a',
                email: 'member-a@example.test',
                phone: '081234567890',
                display_name: 'QA Member A',
                role: 'user',
                status: 'ACTIVE',
                created_at: '2026-12-18T00:00:00.000Z',
                bank: null,
                account_number: null,
                account_name: null,
                is_verified: 0
              } : null;
            }
            return null;
          }
        };
        return statement;
      }
    }
  };
}

class RateLimitD1 {
  constructor() {
    this.attempts = new Map();
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  async first(sql) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    return null;
  }

  async run(sql, args) {
    if (sql.includes('DELETE FROM auth_attempts')) {
      this.attempts.delete(args[0]);
      return { meta: { changes: 1 } };
    }
    if (!sql.includes('INSERT INTO auth_attempts')) {
      throw new Error('Unexpected test D1 write: ' + sql);
    }

    const keyCount = (sql.match(/SELECT \? AS key/g) || []).length;
    const now = Number(args[0]);
    const keys = args.slice(1, 1 + keyCount);
    const blocked = keys.some(key => {
      const row = this.attempts.get(key);
      return row && (row.blocked_until > now || (row.window_started_at >= now - 900 && row.attempts >= 8));
    });
    if (blocked) return { meta: { changes: 0 } };

    for (const key of keys) {
      const current = this.attempts.get(key) || { attempts: 0, window_started_at: now, blocked_until: 0 };
      const expired = now - current.window_started_at > 900;
      const attempts = expired ? 1 : current.attempts + 1;
      this.attempts.set(key, {
        attempts,
        window_started_at: expired ? now : current.window_started_at,
        blocked_until: attempts >= 8 ? now + 900 : 0
      });
    }
    return { meta: { changes: keys.length } };
  }
}

test('unsupported API method and OPTIONS preflight remain closed with 404, not 405 or permissive CORS for an authenticated Member', async () => {
  const env = routeOnlyEnv();
  const unsupported = await app.fetch(request('/api/auth/register', 'GET', { Cookie: 'biner_session=' + SESSION_TOKEN }), env, {});
  const preflight = await app.fetch(request('/api/auth/register', 'OPTIONS', {
    Origin: 'https://external.example',
    'Access-Control-Request-Method': 'POST',
    'Access-Control-Request-Headers': 'content-type',
    Cookie: 'biner_session=' + SESSION_TOKEN
  }), env, {});

  assert.equal(unsupported.status, 404);
  assert.equal(preflight.status, 404);
  assert.equal(unsupported.headers.get('Allow'), null);
  assert.equal(preflight.headers.get('Allow'), null);
  for (const header of ['Access-Control-Allow-Origin', 'Access-Control-Allow-Methods', 'Access-Control-Allow-Headers']) {
    assert.equal(preflight.headers.get(header), null);
  }
  assert.equal((await preflight.json()).error.code, 'NOT_FOUND');
});

test('unsafe cross-origin mutations are rejected while same-origin requests reach normal routing', async () => {
  const env = routeOnlyEnv();
  const crossOrigin = await app.fetch(request('/api/not-a-route', 'POST', {
    Origin: 'https://external.example',
    'Sec-Fetch-Site': 'cross-site',
    Cookie: 'biner_session=' + SESSION_TOKEN
  }, {}), env, {});
  const sameOrigin = await app.fetch(request('/api/not-a-route', 'POST', {
    Origin: ORIGIN,
    'Sec-Fetch-Site': 'same-origin',
    Cookie: 'biner_session=' + SESSION_TOKEN
  }, {}), env, {});

  assert.equal(crossOrigin.status, 403);
  assert.equal((await crossOrigin.json()).error.code, 'CROSS_ORIGIN_FORBIDDEN');
  assert.equal(sameOrigin.status, 404);
  assert.equal((await sameOrigin.json()).error.code, 'NOT_FOUND');
});

test('dual-key auth limiter blocks the shared IP at eight attempts and returns retry metadata', async () => {
  const DB = new RateLimitD1();
  const env = { DB };
  const ip = '203.0.113.44';

  for (let index = 1; index <= 8; index += 1) {
    const response = await app.fetch(request('/api/auth/login', 'POST', {
      'CF-Connecting-IP': ip
    }, {
      phone: '0812345678' + String(index).padStart(2, '0'),
      password: 'wrong-password'
    }), env, {});
    assert.equal(response.status, 401);
  }

  const blockedPhone = '081234567899';
  const blocked = await app.fetch(request('/api/auth/login', 'POST', {
    'CF-Connecting-IP': ip
  }, {
    phone: blockedPhone,
    password: 'wrong-password'
  }), env, {});
  const payload = await blocked.json();

  assert.equal(blocked.status, 429);
  assert.equal(payload.error.code, 'RATE_LIMITED');
  assert.equal(blocked.headers.get('Retry-After'), '900');
  assert.equal(DB.attempts.get('member-login:ip:' + ip)?.attempts, 8);
  assert.equal(DB.attempts.has('member-login:identifier:' + blockedPhone), false);
});

test('Member API client sends one fetch and does not replay automatically on errors', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  const start = ui.indexOf('async function api(');
  const end = ui.indexOf('\nfunction toast(', start);
  assert.ok(start >= 0 && end > start, 'api() wrapper must remain discoverable');

  const implementation = ui.slice(start, end);
  assert.equal((implementation.match(/\bfetch\(/g) || []).length, 1);
  assert.doesNotMatch(implementation, /Retry-After|setTimeout|backoff|retry/i);
});
