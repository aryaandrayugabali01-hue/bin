import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

test('Owner sessions require an exact owner_guard binding', () => {
  assert.match(source, /u\.role<>'owner' OR \(\s*EXISTS\s*\(\s*SELECT 1 FROM owner_guard g WHERE g\.singleton_id=1 AND g\.owner_user_id=u\.id\)\s*AND \(SELECT COUNT\(\*\) FROM users owner_identity WHERE owner_identity\.role='owner'\)=1\s*\)/s);
});

test('unsafe API requests reject mismatched Origin, non-same-origin Fetch Metadata, and missing cookie context', () => {
  assert.match(source, /const invalidOrigin = origin !== null && !originMatches;/);
  assert.match(source, /const invalidFetchSite = fetchSite !== null && !fetchMetadataMatches;/);
  assert.match(source, /const missingCookieContext = sessionCookiePresent && !originMatches && !fetchMetadataMatches;/);
  assert.match(source, /if \(invalidOrigin \|\| invalidFetchSite \|\| missingCookieContext\)[\s\S]{0,180}CROSS_ORIGIN_FORBIDDEN/);
});

test('first-time Owner bootstrap selects Member session unless an Owner session is explicitly present', () => {
  assert.ok(source.includes("const isOwnerBootstrap = path === '/api/owner/bootstrap' && method === 'POST';"));
  assert.ok(source.includes("const ownerBootstrapUsesOwnerSession = isOwnerBootstrap && Boolean(parseCookie(request, 'biner_owner_session'));"));
  assert.ok(source.includes(": 'biner_session';"));
});test('Owner bootstrap batches guard, role, session and audit writes', () => {
  assert.match(source, /INSERT INTO owner_guard\(singleton_id,owner_user_id\)[\s\S]{0,500}UPDATE users SET role='owner'[\s\S]{0,600}INSERT INTO sessions[\s\S]{0,500}auditStatement\([\s\S]{0,300}await env\.DB\.batch\(statements\)/);
});

test('Owner control login cannot create the first Owner outside Member bootstrap', () => {
  const start = source.indexOf('async function ensureOwnerControlUser(');
  const end = source.indexOf('async function ensureControlUser(', start);
  assert.ok(start >= 0 && end > start, 'Owner control helper must remain bounded');
  const helper = source.slice(start, end);
  assert.match(helper, /OWNER_BOOTSTRAP_REQUIRED/);
  assert.doesNotMatch(helper, /INSERT INTO users/);
  assert.match(helper, /owners\\.length !== 1 \\|\\| !guard \\|\\| owners\\[0\\]\\.id !== guard\\.owner_user_id/);
});;
test('Owner session rejects singleton drift even when owner_guard points to one Owner', () => {
  assert.match(source, /owner_identity\.role='owner'\)\s*=\s*1/);
});

test('control login admits dual-key rate limit before managed-admin PBKDF2 verification', () => {
  const start = source.indexOf('async function controlLogin(');
  const end = source.indexOf('\\nasync function rateLimitAuth', start);
  const controlLogin = source.slice(start, end);
  const admission = controlLogin.indexOf('admitDualRateLimitAttempt(env, limiterKeys)');
  const passwordVerify = controlLogin.indexOf('await verifyPassword(password, managed.password_hash)');
  assert.ok(admission >= 0, 'control login must apply its atomic dual-key limiter');
  assert.ok(passwordVerify > admission, 'managed-admin PBKDF2 must not run before rate-limit admission');
});
