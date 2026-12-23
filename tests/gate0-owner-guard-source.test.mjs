import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

test('Owner sessions require an exact owner_guard binding', () => {
  assert.match(source, /u\.role<>'owner' OR \(\s*EXISTS \(SELECT 1 FROM owner_guard g WHERE g\.singleton_id=1 AND g\.owner_user_id=u\.id\)/s);
});

test('unsafe API requests reject mismatched Origin and cross-site Fetch Metadata', () => {
  assert.ok(source.includes("const originMatches = origin === url.origin;"));
  assert.ok(source.includes("const fetchMetadataMatches = fetchSite === 'same-origin';"));
  assert.ok(source.includes("const invalidOrigin = origin !== null && !originMatches;"));
  assert.ok(source.includes("const invalidFetchSite = fetchSite !== null && !fetchMetadataMatches;"));
  assert.ok(source.includes('CROSS_ORIGIN_FORBIDDEN'));
});

test('first-time Owner bootstrap selects Member session unless an Owner session is explicitly present', () => {
  assert.ok(source.includes("const isOwnerBootstrap = path === '/api/owner/bootstrap' && method === 'POST';"));
  assert.ok(source.includes('const ownerBootstrapSession = isOwnerBootstrap'));
  assert.ok(source.includes("await currentUser(request, env, 'biner_owner_session')"));
  assert.ok(source.includes(': null;'));
  assert.ok(source.includes("const ownerBootstrapUsesOwnerSession = Boolean(ownerBootstrapSession);"));
  assert.ok(source.includes("const sessionName = path.startsWith('/api/admin/') ? 'biner_admin_session'"));
  assert.ok(source.includes(": 'biner_session';"));
});test('Owner bootstrap batches guard, role, session and audit writes', () => {
  assert.match(source, /INSERT INTO owner_guard\(singleton_id,owner_user_id\)[\s\S]{0,500}UPDATE users SET role='owner'[\s\S]{0,600}INSERT INTO sessions[\s\S]{0,500}auditStatement\([\s\S]{0,300}await env\.DB\.batch\(statements\)/);
});

test('Owner control login creates or adopts only a singleton guard-bound Owner', () => {
  assert.match(source, /async function ensureOwnerControlUser[\s\S]{0,2600}owners\.length !== 1 \|\| !guard \|\| owners\[0\]\.id !== guard\.owner_user_id/);
});
test('Owner session rejects singleton drift even when owner_guard points to one Owner', () => {
  assert.match(source, /owner_identity\.role='owner'\)\s*=\s*1/);
});


test('registration reserves the internal system email namespace', () => {
  assert.ok(source.includes("email.endsWith('@internal.biner.invalid')"));
  assert.ok(source.includes("'RESERVED_EMAIL_DOMAIN'"));
});

test('successful Member, Admin and Owner operations do not clear shared IP quotas', () => {
  assert.ok(source.includes(".bind(limiterKeys[1]).run();"));
  assert.ok(source.includes(".bind(bootstrapLimiterKeys[1]).run();"));
  assert.equal(source.split("DELETE FROM auth_attempts WHERE key=?').bind(limiterKeys[1])").length - 1, 2);
  assert.doesNotMatch(source, /for \(const limiterKey of bootstrapLimiterKeys\)/);
});

test('Google Owner session recovery requires the exact active singleton guard', () => {
  assert.match(source, /async function isGuardedOwnerGoogleIdentity[\s\S]{0,800}owner_guard g[\s\S]{0,400}COUNT\(\*\) FROM users WHERE role='owner'\)=1/);
  assert.ok(source.includes("'OWNER_GOOGLE_SESSION_RECOVERED'"));
  assert.ok(source.includes("sessionCookie(session, sessionMaxAge, sessionCookieName, ownerRecovery ? 'Strict' : 'Lax')"));
});


test('Owner bootstrap configuration and singleton failures share one generic public response', () => {
  const start = source.indexOf("if (path === '/api/owner/bootstrap' && method === 'POST') {");
  const end = source.indexOf("\n  if (path.startsWith('/api/admin/')", start);
  const block = source.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(source.includes("function ownerBootstrapRejected(request, reason)"));
  assert.ok(source.includes("Permintaan tidak dapat diproses saat ini."));
  assert.ok(source.includes("'AUTH_REQUEST_REJECTED'"));
  for (const reason of [
    'OWNER_CREDENTIAL_PAIR_INCOMPLETE',
    'OWNER_DIRECT_LOGIN_CONFIGURED',
    'BOOTSTRAP_KEY_CONFIGURATION_INVALID',
    'INVALID_BOOTSTRAP_KEY',
    'OWNER_SINGLETON_CONFLICT',
    'OWNER_ALREADY_INITIALIZED',
    'OWNER_SESSION_NOT_ISSUED'
  ]) assert.ok(block.includes("ownerBootstrapRejected(request, '"+reason+"')"), reason);
  assert.doesNotMatch(block, /return fail\(['"](?:Konfigurasi kredensial Owner|Gunakan halaman login Owner|Kunci bootstrap Owner|Kode bootstrap tidak valid|Konfigurasi Owner tidak konsisten|Owner utama sudah ditetapkan|Sesi Owner tidak dapat diterbitkan)/);
  assert.ok(source.includes('BINER_OWNER_BOOTSTRAP_REJECTED'));
});

test('Control login does not expose missing credentials or disabled control-account state', () => {
  const start = source.indexOf('async function controlLogin(');
  const end = source.indexOf('async function rateLimitAuth(', start);
  const block = source.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.doesNotMatch(block, /Akun Owner belum dikonfigurasi|Akun Admin belum dikonfigurasi|CONTROL_LOGIN_NOT_CONFIGURED|Cloudflare Secrets/);
  assert.ok(block.includes("fail('Username atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS')"));
  assert.ok(block.includes('BINER_CONTROL_LOGIN_CONFIG_REJECTED'));
  assert.ok(block.includes('CREDENTIAL_PAIR_INCOMPLETE'));
  assert.ok(block.includes('CONTROL_ACCOUNT_DISABLED'));
  assert.ok(block.includes('OWNER_SINGLETON_CONFLICT'));
});
