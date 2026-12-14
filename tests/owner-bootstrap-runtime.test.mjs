import assert from 'node:assert/strict';
import { createHash, randomBytes, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const BOOTSTRAP_KEY = randomBytes(32).toString('hex');
const SEQUENTIAL_BOOTSTRAP_KEY = Array.from({ length: 32 }, (_, index) => ((index * 17) % 256).toString(16).padStart(2, '0')).join('');
const REVIEWER_PREDICTABLE_BOOTSTRAP_KEY = '00112233445566778899aabbccddeeff0112233445566778899aabbccddeeff0';
const REVIEWER_SECOND_PREDICTABLE_BOOTSTRAP_KEY = '000102030405060708090a0b0c0d0e0f10111213141516171928466496c8f0fa';
const MEMBER_TOKEN = 'isolated-member-session-token';
const hash = (value) => createHash('sha256').update(value).digest('base64');

class BootstrapD1 {
  constructor({ role = 'user', ownerId = null, existingOwnerId = null, failOn = null, isPaused = 0 } = {}) {
    this.user = {
      id: 'member-a',
      email: 'member-a@example.test',
      phone: '081234567890',
      display_name: 'Member A',
      role,
      status: 'ACTIVE',
      created_at: new Date().toISOString()
    };
    this.ownerId = ownerId;
    this.existingOwnerId = existingOwnerId;
    this.failOn = failOn;
    this.isPaused = Number(isPaused);
    this.authAttempts = new Map();
    this.lastChanges = 0;
    this.sessions = [{
      token_hash: hash(MEMBER_TOKEN),
      user_id: this.user.id,
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    }];
    this.audit = [];
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args: [],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: this.isPaused };
    if (sql.includes('SELECT blocked_until FROM auth_attempts WHERE key=?')) {
      const row = this.authAttempts.get(args[0]);
      return row ? { blocked_until: row.blocked_until } : null;
    }
    if (sql.includes('FROM sessions s JOIN users u')) {
      const [tokenHash, now] = args;
      const session = this.sessions.find(row => row.token_hash === tokenHash && row.expires_at > now);
      if (!session || session.user_id !== this.user.id || this.user.status !== 'ACTIVE') return null;
      return {
        id: this.user.id,
        email: this.user.email,
        phone: this.user.phone,
        display_name: this.user.display_name,
        role: this.user.role,
        status: this.user.status,
        created_at: this.user.created_at,
        bank: null,
        account_number: null,
        account_name: null,
        is_verified: 0
      };
    }
    if (sql.includes("SELECT id FROM users WHERE role='owner' LIMIT 1")) {
      const ownerId = this.user.role === 'owner' ? this.user.id : this.existingOwnerId;
      return ownerId ? { id: ownerId } : null;
    }
    if (sql.includes('SELECT owner_user_id FROM owner_guard')) {
      return this.ownerId ? { owner_user_id: this.ownerId } : null;
    }
    throw new Error('Unexpected FakeD1 first() query: ' + sql);
  }

  async all(sql, args) {
    if (!sql.includes('RETURNING key,attempts,blocked_until')) {
      throw new Error('Unexpected FakeD1 all() query: ' + sql);
    }
    const now = Number(args[0]);
    const keyCount = (args.length - 3) / 2;
    assert.ok(Number.isInteger(keyCount) && keyCount >= 2, 'rate limiter must bind at least two keys');
    const keys = args.slice(1, 1 + keyCount);
    const blocked = keys.some(key => {
      const row = this.authAttempts.get(key);
      return row && (
        Number(row.blocked_until || 0) > now ||
        (row.window_started_at >= now - 900 && row.attempts >= 8)
      );
    });
    if (blocked) return { results: [] };
    const results = keys.map(key => {
      const previous = this.authAttempts.get(key);
      const reset = !previous || now - previous.window_started_at > 900;
      const attempts = reset ? 1 : previous.attempts + 1;
      const blocked_until = reset ? 0 : attempts >= 8 ? now + 900 : Number(previous.blocked_until || 0);
      const row = { attempts, window_started_at: reset ? now : previous.window_started_at, blocked_until };
      this.authAttempts.set(key, row);
      return { key, attempts, blocked_until };
    });
    return { results };
  }

  async batch(statements) {
    const snapshot = {
      user: { ...this.user },
      ownerId: this.ownerId,
      sessions: this.sessions.map(row => ({ ...row })),
      audit: this.audit.map(row => [...row]),
      lastChanges: this.lastChanges,
      authAttempts: new Map([...this.authAttempts].map(([key, row]) => [key, { ...row }]))
    };
    try {
      const results = [];
      for (const statement of statements) results.push(await this.run(statement.sql, statement.args));
      return results;
    } catch (error) {
      this.user = snapshot.user;
      this.ownerId = snapshot.ownerId;
      this.sessions = snapshot.sessions;
      this.audit = snapshot.audit;
      this.lastChanges = snapshot.lastChanges;
      this.authAttempts = snapshot.authAttempts;
      throw error;
    }
  }

  async run(sql, args) {
    if (this.failOn === 'audit' && sql.includes('INSERT INTO audit_logs')) throw new Error('Simulated audit insert failure');
    if (this.failOn === 'session' && sql.includes('INSERT INTO sessions')) throw new Error('Simulated Owner session insert failure');

    let changes = 0;
    if (sql.includes('DELETE FROM auth_attempts WHERE key=?')) {
      changes = this.authAttempts.delete(args[0]) ? 1 : 0;
    } else if (sql.includes('INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until)')) {
      const [key, rawNow] = args;
      const now = Number(rawNow);
      const previous = this.authAttempts.get(key);
      const reset = !previous || now - previous.window_started_at > 900;
      const attempts = reset ? 1 : previous.attempts + 1;
      this.authAttempts.set(key, {
        attempts,
        window_started_at: reset ? now : previous.window_started_at,
        blocked_until: attempts >= 8 ? now + 900 : Number(previous?.blocked_until || 0)
      });
      changes = 1;
    } else if (sql.includes('INSERT INTO owner_guard')) {
      if (!this.ownerId && !this.existingOwnerId && this.user.role === 'user') {
        this.ownerId = args[0];
        changes = 1;
      }
    } else if (sql.includes("UPDATE users SET role='owner'")) {
      const [updatedAt, userId, guardUserId] = args;
      if (this.user.id === userId && this.user.role === 'user' &&
          this.user.status === 'ACTIVE' && !this.existingOwnerId && this.ownerId === guardUserId) {
        this.user.role = 'owner';
        this.user.updated_at = updatedAt;
        changes = 1;
      }
    } else if (sql.includes('INSERT INTO audit_logs')) {
      const [id, actorId, entityId, metadata] = args;
      if (this.lastChanges === 1 && this.user.role === 'owner' && this.ownerId === this.user.id) {
        this.audit.push([id, actorId, entityId, metadata]);
        changes = 1;
      }
    } else if (sql.includes('INSERT INTO sessions')) {
      const [tokenHash, userId, expiresAt] = args;
      if (this.user.id === userId && this.user.role === 'owner' &&
          this.user.status === 'ACTIVE' && this.ownerId === userId) {
        this.sessions.push({ token_hash: tokenHash, user_id: userId, expires_at: expiresAt });
        changes = 1;
      }
    } else if (sql.includes('DELETE FROM owner_guard')) {
      const [guardUserId, userId] = args;
      if (this.ownerId === guardUserId &&
          !(this.user.id === userId && this.user.role === 'owner' && this.user.status === 'ACTIVE')) {
        this.ownerId = null;
        changes = 1;
      }
    } else {
      throw new Error('Unexpected FakeD1 run() query: ' + sql);
    }
    this.lastChanges = changes;
    return { meta: { changes } };
  }
}

function request(path, body, cookie, ip = '203.0.113.10') {
  return new Request('https://biner.my.id' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(cookie ? { Cookie: cookie } : {}),
      'CF-Connecting-IP': ip
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test('bootstrap rejects a weakly configured shared key before consuming attempt budgets', async () => {
  for (const weakKey of ['a'.repeat(64), '0123456789abcdef'.repeat(4), SEQUENTIAL_BOOTSTRAP_KEY, REVIEWER_PREDICTABLE_BOOTSTRAP_KEY, REVIEWER_SECOND_PREDICTABLE_BOOTSTRAP_KEY, 'short-key']) {
    const DB = new BootstrapD1();
    const response = await app.fetch(
      request('/api/owner/bootstrap', { bootstrapKey: weakKey }, 'biner_session=' + MEMBER_TOKEN),
      { DB, BINER_BOOTSTRAP_KEY: weakKey },
      {}
    );
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error.code, 'BOOTSTRAP_KEY_CONFIGURATION_INVALID');
    assert.equal(DB.user.role, 'user');
    assert.equal(DB.ownerId, null);
    assert.equal(DB.authAttempts.size, 0);
  }
});

test('bootstrap accepts an authenticated Member session, promotes once, and returns a separate Owner session', async () => {
  const DB = new BootstrapD1();
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );

  assert.equal(response.status, 200);
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, DB.user.id);
  assert.equal(DB.audit.length, 1);
  assert.equal(DB.authAttempts.size, 0);
  assert.match(response.headers.get('Set-Cookie') || '', /^biner_owner_session=.*HttpOnly; Secure; SameSite=Strict/);

  const ownerCookie = response.headers.get('Set-Cookie').split(';')[0];
  const ownerSession = await app.fetch(request('/api/owner/login', undefined, ownerCookie), env, {});
  assert.equal(ownerSession.status, 200);
  assert.equal((await ownerSession.json()).user.role, 'owner');

  const memberCookieCannotReplaceTheOwnerSession = await app.fetch(
    request('/api/owner/login', undefined, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );
  assert.equal(memberCookieCannotReplaceTheOwnerSession.status, 401);
});

test('a promoted Owner cannot use the retained Member session on Member-scoped API routes', async () => {
  const DB = new BootstrapD1();
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  const bootstrap = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );
  assert.equal(bootstrap.status, 200);
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, DB.user.id);

  const memberNotifications = await app.fetch(
    request('/api/notifications', undefined, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );
  assert.equal(memberNotifications.status, 403);
  assert.equal((await memberNotifications.json()).error.code, 'FORBIDDEN');
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, DB.user.id);
  assert.equal(DB.sessions.length, 2);
});

test('the same Owner can recover a replacement Owner session after the bootstrap response is lost', async () => {
  const DB = new BootstrapD1({ role: 'owner', ownerId: 'member-a' });
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );

  assert.equal(response.status, 200);
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, DB.user.id);
  assert.equal(DB.sessions.length, 2);
  assert.equal(DB.audit.length, 1);
  assert.equal(DB.audit[0][2], 'member-a');
  assert.match(response.headers.get('Set-Cookie') || '', /^biner_owner_session=.*HttpOnly; Secure; SameSite=Strict/);

  const ownerCookie = response.headers.get('Set-Cookie').split(';')[0];
  const ownerSession = await app.fetch(request('/api/owner/login', undefined, ownerCookie), env, {});
  assert.equal(ownerSession.status, 200);
  assert.equal((await ownerSession.json()).user.role, 'owner');
});

test('Owner bootstrap recovery rejects a session whose user does not own the singleton guard', async () => {
  const DB = new BootstrapD1({ role: 'owner', ownerId: 'another-owner' });
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );

  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.audit.length, 0);
});

test('Owner bootstrap recovery still requires the bootstrap key', async () => {
  const DB = new BootstrapD1({ role: 'owner', ownerId: 'member-a' });
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: 'incorrect-key' }, 'biner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );

  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'INVALID_BOOTSTRAP_KEY');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.audit.length, 0);
});

test('Owner bootstrap recovery remains available while paused but new promotion is blocked', async () => {
  const ownerDb = new BootstrapD1({ role: 'owner', ownerId: 'member-a', isPaused: 1 });
  const ownerResponse = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB: ownerDb, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(ownerResponse.status, 200);
  assert.equal(ownerDb.user.role, 'owner');
  assert.equal(ownerDb.ownerId, 'member-a');
  assert.equal(ownerDb.sessions.length, 2);
  assert.equal(ownerDb.audit.length, 1);

  const memberDb = new BootstrapD1({ isPaused: 1 });
  const memberResponse = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB: memberDb, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(memberResponse.status, 503);
  assert.equal((await memberResponse.json()).error.code, 'SYSTEM_PAUSED');
  assert.equal(memberDb.user.role, 'user');
  assert.equal(memberDb.ownerId, null);
  assert.equal(memberDb.sessions.length, 1);
  assert.equal(memberDb.authAttempts.size, 0);
});

test('Owner bootstrap records failed key attempts and blocks subsequent guesses by IP and account', async () => {
  const DB = new BootstrapD1();
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  for (let attempt = 0; attempt < 8; attempt++) {
    const response = await app.fetch(
      request('/api/owner/bootstrap', { bootstrapKey: 'incorrect-bootstrap-key-with-sufficient-length' }, 'biner_session=' + MEMBER_TOKEN),
      env,
      {}
    );
    assert.equal(response.status, 403);
    assert.equal((await response.json()).error.code, 'INVALID_BOOTSTRAP_KEY');
  }

  const blocked = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  );
  assert.equal(blocked.status, 429);
  assert.equal((await blocked.json()).error.code, 'RATE_LIMITED');
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.audit.length, 0);
  assert.equal(DB.authAttempts.size, 2);
  assert.equal(DB.authAttempts.has('owner-bootstrap:shared:v1'), false);
});

test('distributed Member identities cannot impose a deployment-wide bootstrap lockout', async () => {
  const DB = new BootstrapD1();
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  const responses = [];
  for (let index = 0; index < 9; index++) {
    const userId = 'distributed-member-' + index;
    const token = 'distributed-member-token-' + index;
    DB.sessions.push({
      token_hash: hash(token),
      user_id: userId,
      expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString()
    });
    DB.user.id = userId;
    DB.user.email = userId + '@example.test';
    DB.user.phone = '081234567890';
    DB.user.display_name = 'Synthetic Member ' + index;
    responses.push(await app.fetch(
      request('/api/owner/bootstrap', { bootstrapKey: 'incorrect-bootstrap-key-with-sufficient-length' },
        'biner_session=' + token, '203.0.113.' + (30 + index)),
      env,
      {}
    ));
  }
  assert.ok(responses.every(response => response.status === 403));
  assert.equal(DB.authAttempts.has('owner-bootstrap:shared:v1'), false);
  assert.equal(DB.authAttempts.get('owner-bootstrap:ip:203.0.113.38').attempts, 1);
  assert.equal(DB.authAttempts.get('owner-bootstrap:user:distributed-member-8').attempts, 1);
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
  assert.equal(DB.audit.length, 0);

  const completed = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY },
      'biner_session=distributed-member-token-8', '203.0.113.38'),
    env,
    {}
  );
  assert.equal(completed.status, 200, await completed.clone().text());
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, 'distributed-member-8');
  assert.equal(DB.audit.length, 1);
});
test('concurrent bootstrap guesses are admitted atomically and never exceed eight key comparisons', async () => {
  const DB = new BootstrapD1();
  const env = { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY };
  const burst = await Promise.all(Array.from({ length: 24 }, () => app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: 'incorrect-bootstrap-key-with-sufficient-length' }, 'biner_session=' + MEMBER_TOKEN),
    env,
    {}
  )));
  const statuses = burst.map(response => response.status);
  assert.equal(statuses.filter(status => status === 403).length, 8);
  assert.equal(statuses.filter(status => status === 429).length, 16);
  assert.ok(statuses.every(status => status === 403 || status === 429));
  const ipAttempts = DB.authAttempts.get('owner-bootstrap:ip:203.0.113.10');
  const userAttempts = DB.authAttempts.get('owner-bootstrap:user:member-a');
  assert.equal(ipAttempts.attempts, 8);
  assert.equal(userAttempts.attempts, 8);
  assert.ok(ipAttempts.blocked_until > Math.floor(Date.now() / 1000));
  assert.ok(userAttempts.blocked_until > Math.floor(Date.now() / 1000));
  assert.equal(DB.authAttempts.has('owner-bootstrap:shared:v1'), false);
  assert.equal(DB.authAttempts.size, 2);
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.audit.length, 0);
});

test('bootstrap recovers a guard already reserved for the same Member after an interrupted legacy attempt', async () => {
  const DB = new BootstrapD1({ ownerId: 'member-a' });
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(response.status, 200);
  assert.equal(DB.user.role, 'owner');
  assert.equal(DB.ownerId, 'member-a');
  assert.equal(DB.audit.length, 1);
  assert.equal(DB.sessions.length, 2);
});

test('bootstrap rolls back guard, role, audit and session if an atomic batch statement fails', async () => {
  for (const failOn of ['audit', 'session']) {
    const DB = new BootstrapD1({ failOn });
    const response = await app.fetch(
      request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
      { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
      {}
    );
    assert.equal(response.status, 500, failOn);
    assert.equal(DB.user.role, 'user', failOn);
    assert.equal(DB.ownerId, null, failOn);
    assert.equal(DB.audit.length, 0, failOn);
    assert.equal(DB.sessions.length, 1, failOn);
  }
});

test('bootstrap rejects a missing or incorrect key without changing the account or guard', async () => {
  const DB = new BootstrapD1();
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: 'incorrect-key' }, 'biner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'INVALID_BOOTSTRAP_KEY');
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
});

test('bootstrap requires the Member cookie and does not accept an Owner cookie as a substitute', async () => {
  const DB = new BootstrapD1();
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_owner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(response.status, 401);
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
});

test('bootstrap refuses Admin-role accounts and preserves the single-owner guard', async () => {
  const adminDb = new BootstrapD1({ role: 'admin' });
  const adminResponse = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB: adminDb, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(adminResponse.status, 403);
  assert.equal((await adminResponse.json()).error.code, 'OWNER_BOOTSTRAP_ROLE_FORBIDDEN');
  assert.equal(adminDb.user.role, 'admin');
  assert.equal(adminDb.ownerId, null);

  const initializedDb = new BootstrapD1({ ownerId: 'another-owner' });
  const initializedResponse = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB: initializedDb, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );
  assert.equal(initializedResponse.status, 409);
  assert.equal((await initializedResponse.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
  assert.equal(initializedDb.user.role, 'user');
  assert.equal(initializedDb.ownerId, 'another-owner');
});

test('bootstrap rejects a Member when a legacy Owner exists without a singleton guard', async () => {
  const DB = new BootstrapD1({ existingOwnerId: 'legacy-owner-created-by-control-login' });
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    { DB, BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY },
    {}
  );

  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'OWNER_ALREADY_INITIALIZED');
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
  assert.equal(DB.existingOwnerId, 'legacy-owner-created-by-control-login');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.audit.length, 0);
});

test('bootstrap remains disabled when the dedicated Owner credential pair is configured', async () => {
  const DB = new BootstrapD1();
  const response = await app.fetch(
    request('/api/owner/bootstrap', { bootstrapKey: BOOTSTRAP_KEY }, 'biner_session=' + MEMBER_TOKEN),
    {
      DB,
      BINER_BOOTSTRAP_KEY: BOOTSTRAP_KEY,
      OWNER_USERNAME: 'dedicated-owner',
      OWNER_PASSWORD: 'configured-owner-password'
    },
    {}
  );
  assert.equal(response.status, 403);
  assert.equal((await response.json()).error.code, 'OWNER_LOGIN_SEPARATE');
  assert.equal(DB.user.role, 'user');
  assert.equal(DB.ownerId, null);
});
