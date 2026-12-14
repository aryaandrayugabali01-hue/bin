import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import app from '../src/index.js';
const backend=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const migration=readFileSync(new URL('../migrations/0021_google_auth_identities.sql',import.meta.url),'utf8');

test('Google OAuth uses an authorization-code flow with PKCE, state and nonce',()=>{
 for(const t of ["response_type', 'code'","code_challenge_method', 'S256'","googleCookie('biner_google_state'","googleCookie('biner_google_nonce'","googleCookie('biner_google_verifier'","constantTimeEqual(state, savedState)","constantTimeEqual(claims.nonce || '', expectedNonce)"])assert.ok(backend.includes(t));
});
test('Google ID tokens require RS256 signature and trusted identity claims',()=>{
 for(const t of ["crypto.subtle.importKey('jwk'","crypto.subtle.verify('RSASSA-PKCS1-v1_5'","header.alg !== 'RS256'","claims.iss","audienceOk","claims.exp","claims.email_verified === true"])assert.ok(backend.includes(t));
});
test('Google identities use stable provider subject and retain verified email',()=>{
 for(const t of ['UNIQUE(provider, provider_subject)','UNIQUE(provider, user_id)'])assert.ok(migration.includes(t));
 for(const t of ['auth_identities','provider_subject',"registrationMethod: 'google'","password_hash,role,status) VALUES(?,?,NULL,?,'oauth$google','user','ACTIVE')"])assert.ok(backend.includes(t));
});
test('Google sign-in entry point reports missing OAuth configuration',async()=>{
 const response=await app.fetch(new Request('https://biner.my.id/api/auth/google/start'),{DB:{}},{});
 assert.equal(response.status,302);
 assert.match(response.headers.get('Location')||'',/google_error=not_configured/);
 assert.match(response.headers.get('Set-Cookie')||'',/biner_google_state/);
});
test('Google signup and login expose separate labels through the existing OAuth endpoint',()=>{
 for(const t of ['href="/api/auth/google/start"',"isLogin?'Masuk':'Daftar'","dengan Google</span>",'name="identifier"','name="email"'])assert.ok(ui.includes(t));
});
test('Google callback creates a normal zero-Koin user session without legacy wallets',()=>{
 const start=backend.indexOf('async function completeGoogleLogin(request, env) {');
 const end=backend.indexOf('\nasync function ',start+20);
 const handler=backend.slice(start,end);
 assert.ok(start>=0&&end>start);
 for(const t of ['INSERT INTO sessions (token_hash,user_id,expires_at)',"const ownerSession = loginRole === 'owner'","const destination = ownerSession ? '/owner' : '/'","sessionCookie(session, sessionMaxAge, cookieName, ownerSession ? 'Strict' : 'Lax')",'GOOGLE_LOGIN',"registrationMethod: 'google'"])assert.ok(backend.includes(t));
 assert.doesNotMatch(handler,/INSERT OR IGNORE INTO wallets|INSERT INTO wallets|INSERT INTO ledger/);
});
test('Signed-in dashboard prioritizes account actions without public promo carousel',()=>{
 const home=ui.split('function homeView(){')[1]?.split('function transactionsView()')[0]||'';
 assert.ok(home.length>0);
 assert.ok(!home.includes('heroCarouselView()'));
 assert.ok(ui.includes('function publicLandingView()'));
 assert.ok(ui.includes('heroCarouselView()'));
});
test('User account controls have safe space above the fixed mobile navigation',()=>{
 assert.ok(ui.includes('body.user-portal-active .main{padding-bottom:calc(124px + env(safe-area-inset-bottom))!important}'));
 assert.ok(ui.includes('body.user-portal-active .nx-logout{min-height:50px}'));
});


import { generateKeyPairSync, sign } from 'node:crypto';

const ownerOAuthKeyPair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const ownerOAuthJwk = {
  ...ownerOAuthKeyPair.publicKey.export({ format: 'jwk' }),
  kid: 'biner-owner-reentry-test',
  alg: 'RS256',
  use: 'sig'
};

function makeOwnerOAuthIdToken(nonce) {
  const now = Math.floor(Date.now() / 1000);
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const unsigned = [
    encode({ alg: 'RS256', typ: 'JWT', kid: 'biner-owner-reentry-test' }),
    encode({
      iss: 'https://accounts.google.com',
      aud: 'biner-google-client',
      exp: now + 300,
      iat: now,
      nonce,
      sub: 'owner-google-subject',
      email: 'owner@example.com',
      email_verified: true,
      name: 'BINER Owner'
    })
  ].join('.');
  const signature = sign('RSA-SHA256', Buffer.from(unsigned), ownerOAuthKeyPair.privateKey).toString('base64url');
  return unsigned + '.' + signature;
}

function createGoogleIdentityDb({ role = 'owner', guardId = 'owner-1', owners = [{ id: 'owner-1', status: 'ACTIVE' }] } = {}) {
  const state = {
    identity: {
      identity_id: 'google-identity-1',
      user_id: 'owner-1',
      provider_email: 'owner@example.com',
      display_name: 'BINER Owner',
      role,
      status: 'ACTIVE'
    },
    identityUpdated: false,
    sessions: [],
    audits: []
  };
  const DB = {
    prepare(sql) {
      let params = [];
      return {
        bind(...values) { params = values; return this; },
        async first() {
          if (sql.includes('SELECT ai.id AS identity_id')) {
            return params[0] === 'google' && params[1] === 'owner-google-subject' ? state.identity : null;
          }
          if (sql.includes('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1')) {
            return guardId ? { owner_user_id: guardId } : null;
          }
          return null;
        },
        async all() {
          if (sql.includes("SELECT id,status FROM users WHERE role='owner'")) return { results: owners };
          return { results: [] };
        },
        async run() {
          if (sql.startsWith('UPDATE auth_identities SET email=?,last_login_at=? WHERE id=?')) {
            state.identityUpdated = true;
            return { meta: { changes: 1 } };
          }
          if (sql.startsWith('INSERT INTO audit_logs')) {
            state.audits.push({ actor_user_id: params[1], action: params[2] });
            return { meta: { changes: 1 } };
          }
          if (sql.startsWith('INSERT INTO sessions (token_hash,user_id,expires_at)')) {
            state.sessions.push({ token_hash: params[0], user_id: params[1] });
            return { meta: { changes: 1 } };
          }
          throw new Error('Unexpected Google OAuth test SQL: ' + sql);
        }
      };
    }
  };
  return { DB, state };
}

async function runGoogleCallback({ role, guardId, owners }) {
  const nonce = 'owner-reentry-nonce';
  const stateValue = 'owner-reentry-state';
  const token = makeOwnerOAuthIdToken(nonce);
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async input => {
    const url = String(input);
    if (url === 'https://accounts.google.com/.well-known/openid-configuration') {
      return new Response(JSON.stringify({
        issuer: 'https://accounts.google.com',
        authorization_endpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        token_endpoint: 'https://oauth2.googleapis.com/token',
        jwks_uri: 'https://www.googleapis.com/oauth2/v3/certs'
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url === 'https://oauth2.googleapis.com/token') {
      return new Response(JSON.stringify({ id_token: token }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    if (url === 'https://www.googleapis.com/oauth2/v3/certs') {
      return new Response(JSON.stringify({ keys: [ownerOAuthJwk] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }
    throw new Error('Unexpected Google OAuth test fetch: ' + url);
  };
  try {
    const { DB, state: dbState } = createGoogleIdentityDb({ role, guardId, owners });
    const request = new Request(
      'https://biner.my.id/api/auth/google/callback?code=synthetic-code&state=' + stateValue,
      { headers: { cookie: 'biner_google_state=' + stateValue + '; biner_google_nonce=' + nonce + '; biner_google_verifier=synthetic-verifier' } }
    );
    const response = await app.fetch(request, { DB, GOOGLE_CLIENT_ID: 'biner-google-client', GOOGLE_CLIENT_SECRET: 'synthetic-client-secret' }, {});
    return { response, dbState };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test('Google OAuth restores a guarded Owner into the Owner portal with an Owner-only session cookie', async () => {
  const { response, dbState } = await runGoogleCallback({
    role: 'owner',
    guardId: 'owner-1',
    owners: [{ id: 'owner-1', status: 'ACTIVE' }]
  });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('Location'), 'https://biner.my.id/owner');
  const cookies = response.headers.get('Set-Cookie') || '';
  assert.match(cookies, /biner_owner_session=/);
  assert.match(cookies, /SameSite=Strict/);
  assert.match(cookies, /Max-Age=14400/);
  assert.doesNotMatch(cookies, /(?:^|, )biner_session=/);
  assert.equal(dbState.sessions.length, 1);
  assert.equal(dbState.sessions[0].user_id, 'owner-1');
  assert.deepEqual(dbState.audits.map(item => item.action), ['GOOGLE_LOGIN']);
  assert.equal(dbState.identityUpdated, true);
});

test('Google OAuth rejects Owner re-entry when the singleton guard is missing or inconsistent', async () => {
  const { response, dbState } = await runGoogleCallback({
    role: 'owner',
    guardId: 'different-owner',
    owners: [{ id: 'owner-1', status: 'ACTIVE' }]
  });
  assert.equal(response.status, 302);
  assert.match(response.headers.get('Location') || '', /google_error=account_unavailable/);
  assert.equal(dbState.sessions.length, 0);
  assert.equal(dbState.audits.length, 0);
  assert.equal(dbState.identityUpdated, false);
});

test('Google OAuth Member login remains available without an Owner guard', async () => {
  const { response, dbState } = await runGoogleCallback({
    role: 'user',
    guardId: null,
    owners: []
  });
  assert.equal(response.status, 302);
  assert.equal(response.headers.get('Location'), 'https://biner.my.id/');
  const cookies = response.headers.get('Set-Cookie') || '';
  assert.match(cookies, /biner_session=/);
  assert.match(cookies, /SameSite=Lax/);
  assert.doesNotMatch(cookies, /(?:^|, )biner_owner_session=/);
  assert.equal(dbState.sessions.length, 1);
  assert.equal(dbState.sessions[0].user_id, 'owner-1');
});
