import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const OWNER_USERNAME = 'dedicated-owner';
const OWNER_PASSWORD = 'dedicated-owner-password-for-runtime-test';
const hash = value => createHash('sha256').update(value).digest('base64');

function solveLoginProof(challenge) {
  const prefix = 'BINER_LOGIN_POW_V1:' + challenge.id + ':' + challenge.nonce + ':';
  for (let solution = 0; solution < 50000000; solution += 1) {
    const bytes = createHash('sha256').update(prefix + solution).digest();
    if (bytes[0] === 0 && bytes[1] === 0 && (bytes[2] & 0xf0) === 0) return String(solution);
  }
  throw new Error('Unable to solve Owner login proof in the test budget.');
}


class OwnerLoginD1 {
  constructor({ owners = [], guardOwnerId = null, users = [] } = {}) {
    this.users = [
      ...users.map(user => structuredClone(user)),
      ...owners.map(owner => ({
        email: owner.id + '@example.test',
        display_name: owner.id,
        role: 'owner',
        status: 'ACTIVE',
        ...structuredClone(owner)
      }))
    ];
    this.ownerGuardId = guardOwnerId;
    this.sessions = [];
    this.auditLogs = [];
    this.authAttempts = new Map();
    this.batchTail = Promise.resolve();
    this.authTail = Promise.resolve();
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
    if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key')) {
      const previous = this.authTail;
      let release;
      this.authTail = new Promise(resolve => { release = resolve; });
      await previous;
      try {
        const [key, rawNow] = args;
        const now = Number(rawNow);
        const current = this.authAttempts.get(key);
        if (current && Number(current.blocked_until || 0) > now) return null;
        const reset = !current || now - Number(current.window_started_at || 0) > 900;
        const attempts = reset ? 1 : current.attempts + 1;
        const delay = reset ? 1 : attempts >= 7 ? 60 : Math.pow(2, attempts - 1);
        this.authAttempts.set(key, {
          attempts,
          window_started_at: reset ? now : current.window_started_at,
          blocked_until: now + delay
        });
        return { key };
      } finally {
        release();
      }
    }
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused: 0 };
    if (sql.includes('SELECT attempts,window_started_at,blocked_until FROM auth_attempts WHERE key=? LIMIT 1')) {
      const row = this.authAttempts.get(args[0]);
      return row ? { attempts: row.attempts, window_started_at: row.window_started_at, blocked_until: row.blocked_until } : null;
    }
    if (sql.includes('SELECT blocked_until FROM auth_attempts WHERE key=?')) {
      const row = this.authAttempts.get(args[0]);
      return row ? { blocked_until: row.blocked_until } : null;
    }
    if (sql.includes('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1')) {
      return this.ownerGuardId ? { owner_user_id: this.ownerGuardId } : null;
    }
    throw new Error('Unexpected OwnerLoginD1 first() query: ' + sql);
  }

  async all(sql, args = []) {
    if (sql.includes('INSERT INTO auth_attempts') && sql.includes('RETURNING key')) {
      const previous = this.authTail;
      let release;
      this.authTail = new Promise(resolve => { release = resolve; });
      await previous;
      try {
        const [now] = args;
        const keyCount = (args.length - 3) / 2;
        const keys = args.slice(1, 1 + keyCount);
        const currentRows = keys.map(key => this.authAttempts.get(key));
        const denied = currentRows.some(row => {
          if (!row) return false;
          const expired = now - row.window_started_at > 900;
          return row.blocked_until > now || (!expired && row.attempts >= 8);
        });
        if (denied) return { results: [] };
        const results = [];
        for (let index = 0; index < keys.length; index += 1) {
          const key = keys[index];
          const current = currentRows[index];
          const expired = !current || now - current.window_started_at > 900;
          const attempts = expired ? 1 : current.attempts + 1;
          const blocked_until = expired ? 0 : (attempts >= 8 ? now + 900 : current.blocked_until);
          const row = {
            attempts,
            window_started_at: expired ? now : current.window_started_at,
            blocked_until
          };
          this.authAttempts.set(key, row);
          results.push({ key, ...row });
        }
        return { results };
      } finally {
        release();
      }
    }
    if (sql.includes("FROM users WHERE role='owner'")) {
      return {
        results: this.users.filter(user => user.role === 'owner')
          .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
          .slice(0, 2)
      };
    }
    throw new Error('Unexpected OwnerLoginD1 all() query: ' + sql);
  }

  async batch(statements) {
    const previous = this.batchTail;
    let release;
    this.batchTail = new Promise(resolve => { release = resolve; });
    await previous;
    const snapshot = {
      users: this.users.map(user => ({ ...user })),
      ownerGuardId: this.ownerGuardId,
      sessions: this.sessions.map(row => ({ ...row })),
      auditLogs: this.auditLogs.map(row => ({ ...row })),
      authAttempts: new Map(this.authAttempts)
    };
    try {
      const results = [];
      for (const statement of statements) results.push(await this.run(statement.sql, statement.args));
      return results;
    } catch (error) {
      this.users = snapshot.users;
      this.ownerGuardId = snapshot.ownerGuardId;
      this.sessions = snapshot.sessions;
      this.auditLogs = snapshot.auditLogs;
      this.authAttempts = snapshot.authAttempts;
      throw error;
    } finally {
      release();
    }
  }

  async run(sql, args) {
    let changes = 0;
    if (sql.startsWith("DELETE FROM auth_attempts WHERE key LIKE 'login-challenge:account:%' AND blocked_until<=?")) {
      const now = Number(args[0]);
      for (const [key,row] of [...this.authAttempts.entries()]) {
        if (key.startsWith('login-challenge:account:') && Number(row.blocked_until || 0) <= now) this.authAttempts.delete(key);
      }
      changes = 1;
    } else if (sql.startsWith('INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until) VALUES')) {
      const [key,window_started_at,blocked_until] = args;
      this.authAttempts.set(key, { attempts: 1, window_started_at, blocked_until });
      changes = 1;
    } else if (sql.startsWith('UPDATE auth_attempts SET attempts=2')) {
      const [key,now] = args;
      const row = this.authAttempts.get(key);
      if (row && Number(row.attempts) === 1 && Number(row.blocked_until) > Number(now)) { row.attempts = 2; changes = 1; }
    } else if (sql.startsWith('UPDATE auth_attempts SET attempts=8,window_started_at=?,blocked_until=?')) {
      const [windowStartedAt,blockedUntil,key,blockedNow,windowNow,challengeKey,challengeNow] = args;
      const row = this.authAttempts.get(key);
      const challenge = this.authAttempts.get(challengeKey);
      const blocked = row && (
        Number(row.blocked_until || 0) > Number(blockedNow) ||
        (Number(row.window_started_at || 0) >= Number(windowNow) - 900 && Number(row.attempts || 0) >= 8)
      );
      if (row && blocked && challenge && Number(challenge.attempts) === 2 && Number(challenge.blocked_until) > Number(challengeNow)) {
        row.attempts = 8; row.window_started_at = Number(windowStartedAt); row.blocked_until = Number(blockedUntil); changes = 1;
      }
    } else if (sql.startsWith('DELETE FROM auth_attempts WHERE key=? AND attempts=2')) {
      const [key] = args;
      const row = this.authAttempts.get(key);
      if (row && Number(row.attempts) === 2) { this.authAttempts.delete(key); changes = 1; }
    } else if (sql.includes('DELETE FROM auth_attempts WHERE key=?')) {
      changes = this.authAttempts.delete(args[0]) ? 1 : 0;
    } else if (sql.includes('INSERT INTO users(id,email,display_name,password_hash,role,status) SELECT')) {
      const [id, email, displayName] = args;
      const hasOwner = this.users.some(user => user.role === 'owner');
      const emailExists = this.users.some(user => user.email === email);
      if (!hasOwner && !emailExists) {
        this.users.push({
          id, email, display_name: displayName,
          role: 'owner', status: 'ACTIVE'
        });
        changes = 1;
      }
    } else if (sql.includes('INSERT INTO owner_guard(singleton_id,owner_user_id)')) {
      const [ownerId, expectedId] = args;
      const owners = this.users.filter(user => user.role === 'owner');
      if (!this.ownerGuardId && owners.length === 1 && owners[0].id === ownerId && ownerId === expectedId && owners[0].status === 'ACTIVE') {
        this.ownerGuardId = ownerId;
        changes = 1;
      }
    } else if (sql.includes('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)')) {
      const [tokenHash, userId, expiresAt] = args;
      this.sessions.push({ token_hash: tokenHash, user_id: userId, expires_at: expiresAt });
      changes = 1;
    } else if (sql.includes('INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES (?,?,?,?,?,?)')) {
      const [id, actorId, action, entityType, entityId, metadata] = args;
      this.auditLogs.push({ id, actor_user_id: actorId, action, entity_type: entityType, entity_id: entityId, metadata_json: metadata });
      changes = 1;
    } else {
      throw new Error('Unexpected OwnerLoginD1 run() query: ' + sql);
    }
    return { meta: { changes } };
  }
}

function loginRequest(password = OWNER_PASSWORD, ip = '203.0.113.149', loginChallenge = null) {
  return new Request('https://biner.my.id/api/owner/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'CF-Connecting-IP': ip
    },
    body: JSON.stringify({ username: OWNER_USERNAME, password, ...(loginChallenge ? { loginChallenge } : {}) })
  });
}

async function login(DB, password = OWNER_PASSWORD, ip = '203.0.113.149', loginChallenge = null) {
  return app.fetch(loginRequest(password, ip, loginChallenge), {
    DB,
    OWNER_USERNAME,
    OWNER_PASSWORD
  }, {});
}

test('dedicated Owner login creates exactly one Owner and binds owner_guard atomically', async () => {
  const DB = new OwnerLoginD1();
  const first = await login(DB);
  assert.equal(first.status, 200);
  const firstBody = await first.json();
  assert.equal(firstBody.user.role, 'owner');
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.ownerGuardId, firstBody.user.id);
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.auditLogs.length, 1);
  assert.equal(DB.auditLogs[0].action, 'OWNER_LOGIN');

  const second = await login(DB);
  assert.equal(second.status, 200);
  const secondBody = await second.json();
  assert.equal(secondBody.user.id, firstBody.user.id);
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.ownerGuardId, firstBody.user.id);
  assert.equal(DB.sessions.length, 2);
  assert.equal(DB.auditLogs.length, 2);
});

test('dedicated Owner login reuses the Owner created by Member bootstrap', async () => {
  const DB = new OwnerLoginD1({
    owners: [{ id: 'bootstrapped-owner', email: 'member-owner@example.test', display_name: 'Original Member Name', role: 'owner', status: 'ACTIVE' }],
    guardOwnerId: 'bootstrapped-owner'
  });
  const response = await login(DB);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.user.id, 'bootstrapped-owner');
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.ownerGuardId, 'bootstrapped-owner');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.auditLogs.length, 1);
});

test('dedicated Owner login adopts one legacy Owner without creating a second account', async () => {
  const DB = new OwnerLoginD1({
    owners: [{ id: 'legacy-owner', email: 'legacy-owner@example.test', display_name: 'Legacy Owner', role: 'owner', status: 'ACTIVE' }]
  });
  const response = await login(DB);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.user.id, 'legacy-owner');
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.ownerGuardId, 'legacy-owner');
  assert.equal(DB.sessions.length, 1);
  assert.equal(DB.auditLogs.length, 1);
});

test('dedicated Owner login fails closed when multiple legacy Owners exist without a guard', async () => {
  const DB = new OwnerLoginD1({
    owners: [
      { id: 'legacy-owner-a', email: 'legacy-owner-a@example.test', display_name: 'Legacy A', role: 'owner', status: 'ACTIVE' },
      { id: 'legacy-owner-b', email: 'legacy-owner-b@example.test', display_name: 'Legacy B', role: 'owner', status: 'ACTIVE' }
    ]
  });
  const response = await login(DB);
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'OWNER_SINGLETON_CONFLICT');
  assert.equal(DB.ownerGuardId, null);
  assert.equal(DB.sessions.length, 0);
  assert.equal(DB.auditLogs.length, 0);
});

test('dedicated Owner login fails closed when owner_guard does not identify the only Owner', async () => {
  const DB = new OwnerLoginD1({
    owners: [
      { id: 'guarded-owner', email: 'guarded@example.test', display_name: 'Guarded', role: 'owner', status: 'ACTIVE' },
      { id: 'extra-owner', email: 'extra@example.test', display_name: 'Extra', role: 'owner', status: 'ACTIVE' }
    ],
    guardOwnerId: 'guarded-owner'
  });
  const response = await login(DB);
  assert.equal(response.status, 409);
  assert.equal((await response.json()).error.code, 'OWNER_SINGLETON_CONFLICT');
  assert.equal(DB.sessions.length, 0);
  assert.equal(DB.auditLogs.length, 0);
});

test('concurrent dedicated Owner logins converge on one guarded account', async () => {
  const DB = new OwnerLoginD1();
  const responses = await Promise.all(Array.from({ length: 8 }, (_, index) =>
    login(DB, OWNER_PASSWORD, `203.0.113.${150 + index}`)
  ));
  const successful = responses.filter(response => response.status === 200);
  const throttled = responses.filter(response => response.status === 429);
  assert.ok(successful.length >= 1);
  assert.equal(throttled.length + successful.length, 8);
  const bodies = await Promise.all(successful.map(response => response.json()));
  const ownerIds = new Set(bodies.map(body => body.user.id));
  assert.equal(ownerIds.size, 1);
  const ownerId = bodies[0].user.id;
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.ownerGuardId, ownerId);
  assert.equal(DB.sessions.length, successful.length);
  assert.equal(DB.auditLogs.length, successful.length);

  // A successful login clears the account cooldown; another IP can recover immediately.
  const recovered = await login(DB, OWNER_PASSWORD, '203.0.113.199');
  assert.equal(recovered.status, 200);
  const recoveredBody = await recovered.json();
  assert.equal(recoveredBody.user.id, ownerId);
  assert.equal(DB.sessions.length, successful.length + 1);
  assert.equal(DB.auditLogs.length, successful.length + 1);
});

test('concurrent failed Owner login attempts are atomically limited by IP and account', async () => {
  const DB = new OwnerLoginD1();
  const responses = await Promise.all(Array.from({ length: 16 }, () => login(DB, 'incorrect-owner-password')));
  const counts = responses.reduce((result, response) => {
    result[response.status] = (result[response.status] || 0) + 1;
    return result;
  }, {});
  assert.equal(counts[401], 8);
  assert.equal(counts[429], 8);
  const ipLimiter = DB.authAttempts.get('control-login:ip:owner:203.0.113.149');
  const userLimiter = DB.authAttempts.get('control-login:user:owner:dedicated-owner');
  for (const limiter of [ipLimiter, userLimiter]) {
    assert.equal(limiter.attempts, 8);
    assert.ok(limiter.blocked_until > Math.floor(Date.now() / 1000));
  }
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 0);
  assert.equal(DB.sessions.length, 0);
});

test('valid Owner credentials pass the one-time proof-of-work challenge after an active account failure budget', async () => {
  const DB = new OwnerLoginD1();
  const now = Math.floor(Date.now() / 1000);
  const accountKey = 'control-login:user:owner:' + OWNER_USERNAME;
  DB.authAttempts.set(accountKey, { attempts: 8, window_started_at: now - 5, blocked_until: now + 900 });
  const challengeResponse = await login(DB, OWNER_PASSWORD, '203.0.113.151');
  assert.equal(challengeResponse.status, 429);
  const challengeBody = await challengeResponse.json();
  assert.equal(challengeBody.error.code, 'LOGIN_CHALLENGE_REQUIRED');
  assert.equal(challengeBody.challenge.purpose, 'anti_automation_compute_friction');
  assert.equal(challengeBody.challenge.identityVerified, false);
  const solution = solveLoginProof(challengeBody.challenge);
  const response = await login(DB, OWNER_PASSWORD, '203.0.113.151', {
    id: challengeBody.challenge.id, nonce: challengeBody.challenge.nonce, solution
  });
  assert.equal(response.status, 200, await response.clone().text());
  const body = await response.json();
  assert.equal(body.user.role, 'owner');
  assert.equal(DB.users.filter(user => user.role === 'owner').length, 1);
  assert.equal(DB.authAttempts.has(accountKey), false);
});
