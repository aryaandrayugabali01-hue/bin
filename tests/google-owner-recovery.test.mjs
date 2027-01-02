import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, webcrypto } from 'node:crypto';
import test from 'node:test';
import app from '../src/index.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;

const CLIENT_ID = 'biner-google-recovery-test-client';
const OWNER_ID = 'qa-owner-google';
const OIDC_DISCOVERY_URL = 'https://accounts.google.com/.well-known/openid-configuration';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const OAUTH_STATE = 'qa-oauth-state';
const OAUTH_NONCE = 'qa-oauth-nonce';
const OAUTH_VERIFIER = 'qa-oauth-verifier';

function encodeBase64Url(value) {
  return Buffer.from(value).toString('base64url');
}

function makeIdToken(privateKey) {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg:'RS256', typ:'JWT', kid:'qa-owner-key' }));
  const claims = encodeBase64Url(JSON.stringify({
    iss:'https://accounts.google.com',
    aud:CLIENT_ID,
    sub:'qa-google-owner-subject',
    email:'owner@example.test',
    email_verified:true,
    name:'QA Owner',
    iat:now,
    exp:now + 600,
    nonce:OAUTH_NONCE
  }));
  const signed = header + '.' + claims;
  return signed + '.' + sign('RSA-SHA256', Buffer.from(signed), privateKey).toString('base64url');
}

class GoogleOwnerRecoveryD1 {
  constructor({ guardOwnerId = OWNER_ID, ownerCount = 1 } = {}) {
    this.guardOwnerId = guardOwnerId;
    this.ownerCount = ownerCount;
    this.identity = {
      identity_id:'qa-google-identity',
      user_id:OWNER_ID,
      provider_email:'owner@example.test',
      display_name:'QA Owner',
      role:'owner',
      status:'ACTIVE',
      auth_epoch:0
    };
    this.sessions = [];
    this.audit = [];
  }

  prepare(sql) {
    const db = this;
    return {
      sql,
      args:[],
      bind(...args) { this.args = args; return this; },
      first() { return db.first(this.sql, this.args); },
      run() { return db.run(this.sql, this.args); },
      all() { return db.all(this.sql, this.args); }
    };
  }

  async first(sql, args) {
    if (sql.includes("pragma_table_info('users')") && sql.includes("pragma_table_info('sessions')")) {
      return { user_auth_epoch:1, session_auth_epoch:1, admin_assignments:1, koin_contract_migrations:3 };
    }
    if (sql.includes('SELECT is_paused FROM system_control')) return { is_paused:0 };
    if (sql.includes("SELECT auth_epoch FROM users WHERE id=? AND status='ACTIVE'")) {
      return args[0] === this.identity.user_id && this.identity.status === 'ACTIVE'
        ? { auth_epoch: Number(this.identity.auth_epoch || 0) } : null;
    }
    if (sql.includes('FROM auth_identities ai JOIN users u')) return { ...this.identity };
    if (sql.includes('FROM owner_guard g') && sql.includes('JOIN users u')) {
      const [guardedId, userId] = args;
      return this.guardOwnerId === guardedId && guardedId === userId && this.ownerCount === 1
        ? { id:userId }
        : null;
    }
    throw new Error('Unexpected Google recovery D1 first() query: ' + sql);
  }

  async run(sql, args) {
    if (sql.includes('UPDATE auth_identities SET email=?')) {
      this.identity.provider_email = args[0];
      return { meta:{ changes:1 } };
    }
    if (sql.includes('INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)')) {
      const [token_hash, expires_at, user_id, auth_epoch] = args;
      const valid = user_id === this.identity.user_id && this.identity.status === 'ACTIVE' && Number(this.identity.auth_epoch || 0) === Number(auth_epoch);
      if (valid) this.sessions.push({ token_hash, user_id, expires_at, auth_epoch:Number(auth_epoch) });
      return { meta:{ changes: valid ? 1 : 0 } };
    }
    if (sql.includes('INSERT INTO audit_logs')) {
      this.audit.push({ actor_user_id:args[1], action:args[2], entity_id:args[4] });
      return { meta:{ changes:1 } };
    }
    throw new Error('Unexpected Google recovery D1 run() query: ' + sql);
  }

  async batch(statements) {
    const results = [];
    for (const statement of statements) results.push(await statement.run());
    return results;
  }
}

function callbackRequest() {
  return new Request(
    'https://biner.my.id/api/auth/google/callback?state=' + OAUTH_STATE + '&code=qa-code',
    {
      method:'GET',
      headers:{
        Cookie:[
          'biner_google_state=' + OAUTH_STATE,
          'biner_google_nonce=' + OAUTH_NONCE,
          'biner_google_verifier=' + OAUTH_VERIFIER
        ].join('; ')
      }
    }
  );
}

test('Google OAuth recovers only the active singleton Owner into a Strict four-hour Owner session', async () => {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength:2048 });
  const publicJwk = { ...publicKey.export({ format:'jwk' }), kid:'qa-owner-key', alg:'RS256', use:'sig' };
  const idToken = makeIdToken(privateKey);
  const originalFetch = globalThis.fetch;

  globalThis.fetch = async input => {
    const url = typeof input === 'string' ? input : input.url;
    if (url === OIDC_DISCOVERY_URL) {
      return new Response(JSON.stringify({
        issuer:'https://accounts.google.com',
        authorization_endpoint:'https://accounts.google.com/o/oauth2/v2/auth',
        token_endpoint:TOKEN_URL,
        jwks_uri:JWKS_URL
      }), { status:200, headers:{ 'Content-Type':'application/json' } });
    }
    if (url === TOKEN_URL) {
      return new Response(JSON.stringify({ id_token:idToken }), {
        status:200, headers:{ 'Content-Type':'application/json' }
      });
    }
    if (url === JWKS_URL) {
      return new Response(JSON.stringify({ keys:[publicJwk] }), {
        status:200, headers:{ 'Content-Type':'application/json' }
      });
    }
    throw new Error('Unexpected outbound request: ' + url);
  };

  try {
    const env = { DB:new GoogleOwnerRecoveryD1(), GOOGLE_CLIENT_ID:CLIENT_ID, GOOGLE_CLIENT_SECRET:'test-only' };
    const response = await app.fetch(callbackRequest(), env, {});
    assert.equal(response.status, 302);
    assert.equal(new URL(response.headers.get('Location')).pathname, '/');

    const cookies = response.headers.get('set-cookie') || '';
    assert.match(cookies, /biner_owner_session=/);
    assert.match(cookies, /SameSite=Strict/);
    assert.match(cookies, /Max-Age=14400/);
    assert.doesNotMatch(cookies, /biner_session=/);
    assert.equal(env.DB.sessions.length, 1);
    assert.equal(env.DB.sessions[0].user_id, OWNER_ID);
    assert.equal(env.DB.audit[0]?.action, 'OWNER_GOOGLE_SESSION_RECOVERED');
    const remainingSeconds = (new Date(env.DB.sessions[0].expires_at).getTime() - Date.now()) / 1000;
    assert.ok(remainingSeconds > 14390 && remainingSeconds <= 14400);

    const unguardedEnv = {
      DB:new GoogleOwnerRecoveryD1({ guardOwnerId:'different-owner' }),
      GOOGLE_CLIENT_ID:CLIENT_ID,
      GOOGLE_CLIENT_SECRET:'test-only'
    };
    const rejected = await app.fetch(callbackRequest(), unguardedEnv, {});
    assert.equal(rejected.status, 302);
    assert.match(rejected.headers.get('Location') || '', /google_error=account_unavailable/);
    assert.equal(unguardedEnv.DB.sessions.length, 0);
    assert.equal(unguardedEnv.DB.audit.length, 0);

    const multipleOwnersEnv = {
      DB:new GoogleOwnerRecoveryD1({ ownerCount:2 }),
      GOOGLE_CLIENT_ID:CLIENT_ID,
      GOOGLE_CLIENT_SECRET:'test-only'
    };
    const multipleOwners = await app.fetch(callbackRequest(), multipleOwnersEnv, {});
    assert.match(multipleOwners.headers.get('Location') || '', /google_error=account_unavailable/);
    assert.equal(multipleOwnersEnv.DB.sessions.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
