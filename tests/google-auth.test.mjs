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
 for(const t of ['INSERT INTO sessions (token_hash,user_id,expires_at)',"const sessionRole = ownerRecovery ? 'owner' : 'user'",'sessionCookie(session, sessionMaxAge, sessionCookieName','GOOGLE_LOGIN',"registrationMethod: 'google'"])assert.ok(backend.includes(t));
 assert.doesNotMatch(handler,/INSERT OR IGNORE INTO wallets|INSERT INTO wallets|INSERT INTO ledger/);
});
test('Signed-in dashboard uses the authenticated Koin home while public landing stays separate',()=>{
 const start=ui.indexOf('function memberKoinHomeView(){'),end=ui.indexOf('function memberKoinArenaView(){',start);
 const home=ui.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(home.includes('TOTAL KOIN GAME'));
 assert.ok(home.includes('Ronde Aktif'));
 assert.ok(ui.includes('function publicLandingView()'));
 assert.doesNotMatch(ui,/function homeView\(|function heroCarouselView\(|HERO_SLIDES/);
});
test('User account controls have safe space above the fixed mobile navigation',()=>{
 assert.ok(ui.includes('body.user-portal-active .main{padding-bottom:calc(124px + env(safe-area-inset-bottom))!important}'));
 assert.ok(ui.includes('body.user-portal-active .nx-logout{min-height:50px}'));
});
