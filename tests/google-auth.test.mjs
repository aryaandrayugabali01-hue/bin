import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import app from '../src/index.js';

const backend = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../migrations/0021_google_auth_identities.sql', import.meta.url), 'utf8');

test('Google OAuth uses an authorization-code flow with PKCE, state and nonce', () => {
  assert.match(backend, /response_type', 'code'/);
  assert.match(backend, /code_challenge_method', 'S256'/);
  assert.match(backend, /googleCookie\('biner_google_state'/);
  assert.match(backend, /googleCookie\('biner_google_nonce'/);
  assert.match(backend, /googleCookie\('biner_google_verifier'/);
  assert.match(backend, /constantTimeEqual\(state, savedState\)/);
  assert.match(backend, /constantTimeEqual\(claims\.nonce \|\| '', expectedNonce\)/);
});

test('Google ID tokens require a valid RS256 signature and trusted identity claims', () => {
  assert.match(backend, /crypto\.subtle\.importKey\('jwk'/);
  assert.match(backend, /crypto\.subtle\.verify\('RSASSA-PKCS1-v1_5'/);
  assert.match(backend, /header\.alg !== 'RS256'/);
  assert.match(backend, /claims\.iss/);
  assert.match(backend, /audienceOk/);
  assert.match(backend, /claims\.exp/);
  assert.match(backend, /claims\.email_verified === true/);
});

test('Google identities use stable provider subject and retain the verified email', () => {
  assert.match(migration, /UNIQUE\(provider, provider_subject\)/);
  assert.match(migration, /UNIQUE\(provider, user_id\)/);
  assert.match(backend, /auth_identities/);
  assert.match(backend, /provider_subject/);
  assert.match(backend, /registrationMethod: 'google'/);
  assert.match(backend, /password_hash,role,status\) VALUES\(\?,\?,NULL,\?,'oauth\$google','user','ACTIVE'\)/);
});

test('Google sign-in entry point shows a setup message while credentials are absent', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/auth/google/start'), { DB: {} }, {});
  assert.equal(response.status, 302);
  assert.match(response.headers.get('Location') || '', /google_error=not_configured/);
  assert.match(response.headers.get('Set-Cookie') || '', /biner_google_state/);
});

test('Google signup/login button is shown alongside WhatsApp/password authentication', () => {
  assert.match(ui, /href="\/api\/auth\/google\/start"/);
  assert.match(ui, /Daftar \/ Masuk dengan Google/);
  assert.match(ui, /Nomor WhatsApp/);
  assert.match(ui, /Kata Sandi/);
});

test('Google callback creates a normal user session and wallet rows', () => {
  assert.match(backend, /INSERT INTO sessions \(token_hash,user_id,expires_at\)/);
  assert.match(backend, /INSERT OR IGNORE INTO wallets\(user_id,asset,available_units,locked_units\)/);
  assert.match(backend, /sessionCookie\(session\)/);
  assert.match(backend, /GOOGLE_LOGIN/);
});

test('Signed-in dashboard prioritizes account actions without the public promo carousel', () => {
  const home = ui.split('function homeView(){')[1]?.split('function transactionsView()')[0] || '';
  assert.ok(home.length > 0, 'homeView source should exist');
  assert.doesNotMatch(home, /heroCarouselView\(\)/);
  assert.match(home, /Akses cepat/);
  assert.match(ui, /function publicLandingView\(\)/);
  assert.match(ui, /heroCarouselView\(\)/);
});

test('User account controls have safe space above the fixed mobile navigation', () => {
  assert.match(ui, /body\.user-portal-active \.main\{padding-bottom:calc\(124px \+ env\(safe-area-inset-bottom\)\)!important\}/);
  assert.match(ui, /body\.user-portal-active \.nx-logout\{min-height:50px\}/);
});
