import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const wranglerConfig = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));

test('Owner sessions require an exact owner_guard binding', () => {
  assert.match(source, /u\.role<>'owner' OR \(\s*EXISTS\s*\(\s*SELECT 1 FROM owner_guard g WHERE g\.singleton_id=1 AND g\.owner_user_id=u\.id\)\s*AND \(SELECT COUNT\(\*\) FROM users owner_identity WHERE owner_identity\.role='owner'\)=1\s*\)/s);
});

test('unsafe API requests reject mismatched Origin, non-same-origin Fetch Metadata, and missing cookie context', () => {
  assert.match(source, /const invalidOrigin = origin !== null && !originMatches;/);
  assert.match(source, /const invalidFetchSite = fetchSite !== null && !fetchMetadataMatches;/);
  assert.match(source, /const missingCookieContext = sessionCookiePresent && !originMatches && !fetchMetadataMatches;/);
  assert.match(source, /if \(invalidOrigin \|\| invalidFetchSite \|\| missingCookieContext\)[\s\S]{0,180}CROSS_ORIGIN_FORBIDDEN/);
});

test('Owner bootstrap selects a validated singleton Owner session and ignores stale Owner cookies', () => {
  assert.ok(source.includes("const isOwnerBootstrap = path === '/api/owner/bootstrap' && method === 'POST';"));
  assert.ok(source.includes("const ownerBootstrapSession = isOwnerBootstrap"));
  assert.ok(source.includes("? await currentUser(request, env, 'biner_owner_session')"));
  assert.ok(source.includes("const ownerBootstrapUsesOwnerSession = ownerBootstrapSession?.role === 'owner';"));
  assert.match(source, /const user = ownerBootstrapUsesOwnerSession\\s*\\?\\s*ownerBootstrapSession\\s*:\\s*await requireUser\\(request, env, sessionName\\);/);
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
  assert.ok(helper.includes('if (owners.length !== 1 || !guard || owners[0].id !== guard.owner_user_id)'));
});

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

test('Owner-wide session revocation is guard-bound, atomic with audit, and clears the Owner cookie', () => {
  assert.match(source, /path === '\/api\/owner\/sessions\/revoke-all' && method === 'POST'/);
  assert.match(source, /SELECT owner_user_id FROM owner_guard WHERE singleton_id=1/);
  assert.match(source, /DELETE FROM sessions WHERE user_id=\?/);
  assert.match(source, /OWNER_SESSIONS_REVOKED/);
  assert.match(source, /SELECT \?,\?,\?,\?,\?,\? WHERE changes\(\) > 0/);
  assert.match(source, /env\.DB\.batch\(\[/);
  assert.match(source, /sessionCookie\('', 0, 'biner_owner_session', 'Strict'\)/);
});

test('Worker uploads require Owner login and bootstrap secret bindings', () => {
  assert.deepEqual(wranglerConfig.secrets?.required, [
    'OWNER_USERNAME',
    'OWNER_PASSWORD',
    'BINER_BOOTSTRAP_KEY'
  ]);
});
