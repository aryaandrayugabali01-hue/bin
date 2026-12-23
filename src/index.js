import { APP_HTML } from './ui.js';
import { renderLegalPage } from './legal-pages.js';
import { getLiveMarketSnapshot } from './market-data.js';
import { getMemberInstrumentCatalog, getMemberInstrumentCandleSet, sanitizeMemberMarketCatalog } from './member-market.js';
import { STATIC_ASSETS_CORE } from './static-assets-core.js';
import { STATIC_ASSETS_EXTRA } from './static-assets-extra.js';
import { STATIC_ASSETS_BRAND } from './static-assets-brand.js';
import { handleKoinRequest, settleDueRounds } from './koin-engine.js';
import { handleKoinTopupRequest, handleDipayTopupCallback } from './koin-topup.js';
import { claimAdminMember } from './admin-member-assignment.js';

const INVITE_CODE_WHITELIST = Object.freeze(['ibiner', 'binerlive']);
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const PASSWORD_HASH_ITERATIONS = 100000;
let googleOidcConfigCache = null;
let googleJwksCache = null;

const CORS_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

function response(body, status = 200, headers = {}) {
  return new Response(body, { status, headers: { ...CORS_HEADERS, ...headers } });
}
function json(data, status = 200, headers = {}) {
  return response(JSON.stringify(data), status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
}
function fail(message, status = 400, code = 'BAD_REQUEST') {
  return json({ ok: false, error: { code, message } }, status);
}
function ownerBootstrapRejected(request, reason) {
  console.warn('BINER_OWNER_BOOTSTRAP_REJECTED', JSON.stringify({
    reason,
    requestId: request?.headers?.get('CF-Ray') || null
  }));
  return fail('Permintaan tidak dapat diproses saat ini.', 400, 'AUTH_REQUEST_REJECTED');
}
function registrationRejected(reason) {
  console.warn('BINER_REGISTRATION_REJECTED', reason);
  return fail('Permintaan pendaftaran tidak dapat diproses. Periksa data dan coba kembali.', 409, 'REGISTRATION_REJECTED');
}
async function readJson(request) {
  try { return await request.json(); }
  catch { throw Object.assign(new Error('Format data tidak valid.'), { status: 400 }); }
}
function uuid() { return crypto.randomUUID(); }
function base64(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function fromBase64(value) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}
async function digest(value) {
  return base64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)));
}
async function hashPassword(password) {
  const iterations = PASSWORD_HASH_ITERATIONS;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$${iterations}$${base64(salt)}$${base64(bits)}`;
}
async function verifyPassword(password, stored) {
  const [kind, count, saltText, expectedText] = String(stored || '').split('$');
  if (kind !== 'pbkdf2' || !count || !saltText || !expectedText) return false;
  const iterations = Number(count);
  if (!Number.isInteger(iterations) || iterations !== PASSWORD_HASH_ITERATIONS) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: fromBase64(saltText), iterations, hash: 'SHA-256' }, key, 256);
  const actual = new Uint8Array(bits);
  const expected = fromBase64(expectedText);
  if (actual.length !== expected.length) return false;
  let mismatch = 0;
  for (let i = 0; i < actual.length; i++) mismatch |= actual[i] ^ expected[i];
  return mismatch === 0;
}
function normalizePhone(value) {
  const raw = String(value || '').trim();
  const digits = raw.replace(/[^0-9]/g, '');
  if (raw.startsWith('+62') || digits.startsWith('62')) return '0' + digits.slice(2);
  return digits;
}
function parseCookie(request, name) {
  const header = request.headers.get('Cookie') || '';
  const part = header.split(';').map(s => s.trim()).find(s => s.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
}
function sessionCookie(token, maxAge = SESSION_SECONDS, name = 'biner_session', sameSite = 'Lax') {
  return `${name}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=${sameSite}; Max-Age=${maxAge}`;
}
async function currentUser(request, env, cookieName = 'biner_session') {
  const expectedRole = cookieName === 'biner_session' ? 'user'
    : cookieName === 'biner_admin_session' ? 'admin'
      : cookieName === 'biner_owner_session' ? 'owner' : null;
  if (!expectedRole) return null;
  const token = parseCookie(request, cookieName);
  if (!token) return null;
  const tokenHash = await digest(token);
  const user = await env.DB.prepare(`SELECT u.id,
    CASE WHEN ai.email IS NOT NULL THEN ai.email
         WHEN u.email NOT LIKE '%@internal.biner.invalid' THEN u.email
         ELSE COALESCE(u.phone,u.display_name) END AS email,
    u.phone, u.display_name, u.role, u.status, u.created_at, u.bank, u.account_number, u.account_name, u.is_verified, s.auth_epoch AS session_auth_epoch
    FROM sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN auth_identities ai ON ai.user_id=u.id AND ai.provider='google'
    WHERE s.token_hash=? AND s.expires_at > ? AND u.status='ACTIVE'
      AND s.auth_epoch=u.auth_epoch
      AND u.role=?
      AND (u.role<>'owner' OR (
        EXISTS (SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=u.id)
        AND (SELECT COUNT(*) FROM users owner_identity WHERE owner_identity.role='owner')=1
      ))
    LIMIT 1`)
    .bind(tokenHash, new Date().toISOString(), expectedRole).first();
  if (!user) return null;
  const { session_auth_epoch: sessionAuthEpoch, ...publicUser } = user;
  Object.defineProperty(publicUser, 'sessionAuthEpoch', {
    value: Number(sessionAuthEpoch),
    enumerable: true
  });
  // Preserve the session generation through internal object spreads while keeping it out of API JSON.
  Object.defineProperty(publicUser, 'toJSON', {
    value() {
      const { sessionAuthEpoch, ...safeUser } = this;
      return safeUser;
    },
    enumerable: false
  });
  return publicUser;
}
async function requireUser(request, env, cookieName = 'biner_session') {
  const user = await currentUser(request, env, cookieName);
  if (!user) throw Object.assign(new Error('Sesi berakhir. Silakan login kembali.'), { status: 401, code: 'UNAUTHENTICATED' });
  return user;
}

async function requireKoinAdminUser(request, env) {
  const adminUser = await currentUser(request, env, 'biner_admin_session');
  if (adminUser?.role === 'admin') return adminUser;
  const ownerUser = await currentUser(request, env, 'biner_owner_session');
  if (ownerUser?.role === 'owner') throw Object.assign(new Error('Owner tidak memiliki kewenangan operasional Koin Admin.'), { status: 403, code: 'OWNER_ADMIN_OPERATIONS_FORBIDDEN' });
  throw Object.assign(new Error('Sesi Admin tidak aktif. Silakan login kembali.'), { status: 401, code: 'UNAUTHENTICATED' });
}
function requireRole(user, roles = ['admin', 'owner']) {
  if (!roles.includes(user.role)) throw Object.assign(new Error('Akses tidak diizinkan.'), { status: 403, code: 'FORBIDDEN' });
}
function currentOwnerActorPredicate(alias='owner_actor') {
  return `${alias}.id=? AND ${alias}.role='owner' AND ${alias}.status='ACTIVE'
    AND ${alias}.auth_epoch=? AND EXISTS (SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=${alias}.id)
    AND (SELECT COUNT(*) FROM users owner_identity WHERE owner_identity.role='owner')=1`;
}
function currentOwnerActorBindings(user) {
  const epoch = Number(user?.sessionAuthEpoch);
  return [user?.id || '', Number.isSafeInteger(epoch) && epoch >= 0 ? epoch : -1];
}
async function currentOwnerActorIsActive(env,user) {
  const row = await env.DB.prepare(`SELECT 1 AS ok FROM users owner_actor WHERE ${currentOwnerActorPredicate('owner_actor')}`)
    .bind(...currentOwnerActorBindings(user)).first();
  return Boolean(row);
}
async function currentSessionActorIsActive(env,user) {
  const epoch = Number(user?.sessionAuthEpoch);
  if (!user?.id || !user?.role || !Number.isSafeInteger(epoch) || epoch < 0) return false;
  const row = await env.DB.prepare("SELECT 1 AS ok FROM users WHERE id=? AND role=? AND status='ACTIVE' AND auth_epoch=?")
    .bind(user.id,user.role,epoch).first();
  return Boolean(row);
}
function staleSessionGenerationReply() {
  return fail('Sesi akun tidak lagi aktif. Silakan login kembali.', 401, 'SESSION_GENERATION_CHANGED');
}
function auditRequestContext(request){if(!request)return {};const cf=request.cf||{};return {ip:request.headers.get('CF-Connecting-IP')||null,city:cf.city||null,region:cf.region||null,country:cf.country||null,timezone:cf.timezone||null,userAgent:String(request.headers.get('User-Agent')||'').slice(0,240)};}
function auditStatement(env,actor,action,entityType,entityId,metadata={},request=null,requirePreviousChange=false){
  const details={...metadata,request:auditRequestContext(request)};
  const sql = requirePreviousChange
    ? 'INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,?,?,?,? WHERE changes()=1'
    : 'INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES (?,?,?,?,?,?)';
  return env.DB.prepare(sql)
    .bind(uuid(),actor?.id||null,action,entityType,entityId||null,JSON.stringify(details));
}
async function audit(env,actor,action,entityType,entityId,metadata={},request=null){
  await auditStatement(env,actor,action,entityType,entityId,metadata,request).run();
}
async function marketData() {
  return getLiveMarketSnapshot();
}
async function beginIdempotency(env, userId, operation, request, payload) {
  const key = String(request.headers.get('Idempotency-Key') || '').trim();
  if (!key) {
    throw Object.assign(new Error('Idempotency-Key wajib disertakan untuk transaksi yang mengubah saldo.'), { status: 400, code: 'MISSING_IDEMPOTENCY_KEY' });
  }
  if (!/^[A-Za-z0-9._:-]{16,128}$/.test(key)) {
    throw Object.assign(new Error('Idempotency-Key harus 16 sampai 128 karakter yang valid.'), { status: 400, code: 'INVALID_IDEMPOTENCY_KEY' });
  }
  const requestHash = await digest(JSON.stringify(payload));
  try {
    await env.DB.prepare(`INSERT INTO idempotency_requests(user_id,operation,idempotency_key,request_hash,status)
      VALUES(?,?,?,?,'PROCESSING')`).bind(userId, operation, key, requestHash).run();
  } catch (error) {
    const existing = await env.DB.prepare(`SELECT request_hash,status,response_json FROM idempotency_requests
      WHERE user_id=? AND operation=? AND idempotency_key=? LIMIT 1`).bind(userId, operation, key).first();
    if (!existing) throw error;
    if (existing.request_hash !== requestHash) {
      throw Object.assign(new Error('Idempotency-Key sudah digunakan untuk data transaksi yang berbeda.'), { status: 409, code: 'IDEMPOTENCY_KEY_REUSED' });
    }
    if (existing.status === 'COMPLETED' && existing.response_json) {
      return { response: json({ ...JSON.parse(existing.response_json), replayed: true }) };
    }
    throw Object.assign(new Error('Permintaan dengan kunci yang sama sedang diproses atau perlu pemeriksaan.'), { status: 409, code: 'IDEMPOTENCY_IN_PROGRESS' });
  }
  return { key, operation };
}
async function completeIdempotency(env, userId, ticket, payload) {
  if (!ticket?.key) return;
  await env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
    WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'`)
    .bind(JSON.stringify(payload), new Date().toISOString(), userId, ticket.operation, ticket.key).run();
}
async function releaseIdempotency(env, userId, ticket) {
  if (!ticket?.key) return;
  await env.DB.prepare(`DELETE FROM idempotency_requests WHERE user_id=? AND operation=? AND idempotency_key=? AND status='PROCESSING'`)
    .bind(userId, ticket.operation, ticket.key).run();
}
async function runIdempotentBatch(env, userId, ticket, statements) {
  try {
    return await env.DB.batch(statements);
  } catch (error) {
    try {
      await releaseIdempotency(env, userId, ticket);
    } catch (cleanupError) {
      console.error('Biner could not release an idempotency ticket after a D1 batch failure', cleanupError?.stack || cleanupError);
    }
    throw error;
  }
}


async function sessionForUser(env, userId, maxAgeSeconds = SESSION_SECONDS, authEpoch = 0) {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(tokenBytes, b => b.toString(16).padStart(2, '0')).join('');
  const tokenHash = await digest(token);
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000).toISOString();
  const result = await env.DB.prepare(`INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)
    SELECT ?,u.id,?,u.auth_epoch FROM users u
    WHERE u.id=? AND u.status='ACTIVE' AND u.auth_epoch=?`)
    .bind(tokenHash, expiresAt, userId, Number(authEpoch)).run();
  if (Number(result?.meta?.changes || 0) !== 1) {
    throw Object.assign(new Error('Sesi berubah saat login. Silakan login kembali.'), {
      status: 401,
      code: 'SESSION_GENERATION_CHANGED'
    });
  }
  return token;
}

function base64UrlEncode(bytes) { return base64(bytes).split('+').join('-').split('/').join('_').replace(/=+$/g, ''); }
function base64UrlDecode(value) {
  const normalized = String(value || '').replace(/-/g, '+').replace(/_/g, '/');
  return fromBase64(normalized + '='.repeat((4 - normalized.length % 4) % 4));
}
function randomOAuthToken(size = 32) { return base64UrlEncode(crypto.getRandomValues(new Uint8Array(size))); }
function googleCookie(name, value, maxAge = 600) {
  return name + '=' + encodeURIComponent(value) + '; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge;
}
function clearGoogleCookies() {
  return ['biner_google_state','biner_google_nonce','biner_google_verifier'].map(name =>
    name + '=; Path=/api/auth/google; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
}
function redirectWithCookies(location, cookies = []) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(null, { status: 302, headers });
}
async function getGoogleOidcConfig() {
  if (googleOidcConfigCache && googleOidcConfigCache.expiresAt > Date.now()) return googleOidcConfigCache.value;
  const response = await fetch('https://accounts.google.com/.well-known/openid-configuration', {
    headers: { Accept: 'application/json' }, cache: 'no-store'
  });
  if (!response.ok) throw new Error('Google OpenID discovery unavailable.');
  const data = await response.json();
  if (data.issuer !== 'https://accounts.google.com' ||
      data.authorization_endpoint !== 'https://accounts.google.com/o/oauth2/v2/auth' ||
      data.token_endpoint !== 'https://oauth2.googleapis.com/token' ||
      !String(data.jwks_uri || '').startsWith('https://www.googleapis.com/oauth2/v3/certs')) {
    throw new Error('Google OpenID discovery metadata is not trusted.');
  }
  googleOidcConfigCache = { value: data, expiresAt: Date.now() + 10 * 60 * 1000 };
  return data;
}
async function getGoogleJwks(jwksUri, refresh = false) {
  if (!refresh && googleJwksCache && googleJwksCache.expiresAt > Date.now()) return googleJwksCache.value;
  const response = await fetch(jwksUri, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (!response.ok) throw new Error('Google signing keys are unavailable.');
  const data = await response.json();
  if (!Array.isArray(data.keys) || !data.keys.length) throw new Error('Google signing keys are invalid.');
  googleJwksCache = { value: data, expiresAt: Date.now() + 30 * 60 * 1000 };
  return data;
}
async function verifyGoogleIdToken(idToken, expectedNonce, clientId, discovery) {
  if (typeof idToken !== 'string' || idToken.length > 16384) throw new Error('Google ID token is invalid.');
  const parts = idToken.split('.');
  if (parts.length !== 3) throw new Error('Google ID token format is invalid.');
  const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
  if (header.alg !== 'RS256' || !header.kid) throw new Error('Google ID token algorithm is not allowed.');
  let keys = await getGoogleJwks(discovery.jwks_uri);
  let jwk = keys.keys.find(key => key.kid === header.kid && key.kty === 'RSA' && (!key.alg || key.alg === 'RS256') && (!key.use || key.use === 'sig'));
  if (!jwk) {
    keys = await getGoogleJwks(discovery.jwks_uri, true);
    jwk = keys.keys.find(key => key.kid === header.kid && key.kty === 'RSA' && (!key.alg || key.alg === 'RS256') && (!key.use || key.use === 'sig'));
  }
  if (!jwk) throw new Error('Google signing key was not found.');
  const publicKey = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const verified = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', publicKey, base64UrlDecode(parts[2]), new TextEncoder().encode(parts[0] + '.' + parts[1]));
  if (!verified) throw new Error('Google ID token signature is invalid.');
  const now = Math.floor(Date.now() / 1000);
  const audienceOk = typeof claims.aud === 'string' ? claims.aud === clientId : Array.isArray(claims.aud) && claims.aud.includes(clientId);
  if (!['https://accounts.google.com','accounts.google.com'].includes(claims.iss) ||
      !audienceOk || (claims.azp && claims.azp !== clientId) ||
      !Number.isFinite(Number(claims.exp)) || Number(claims.exp) <= now ||
      !Number.isFinite(Number(claims.iat)) || Number(claims.iat) > now + 60 ||
      !constantTimeEqual(claims.nonce || '', expectedNonce) ||
      !String(claims.sub || '').trim() || !String(claims.email || '').trim() ||
      !(claims.email_verified === true || claims.email_verified === 'true')) {
    throw new Error('Google ID token claims did not pass validation.');
  }
  return claims;
}
function googleLoginErrorRedirect(request, reason) {
  const target = new URL('/?auth=login&google_error=' + encodeURIComponent(reason), request.url);
  return redirectWithCookies(target.href, clearGoogleCookies());
}
async function beginGoogleLogin(request, env) {
  const clientId = String(env.GOOGLE_CLIENT_ID || '').trim();
  const clientSecret = String(env.GOOGLE_CLIENT_SECRET || '').trim();
  if (!clientId || !clientSecret) return googleLoginErrorRedirect(request, 'not_configured');
  const redirectUri = String(env.GOOGLE_REDIRECT_URI || 'https://biner.my.id/api/auth/google/callback').trim();
  const state = randomOAuthToken(32), nonce = randomOAuthToken(32), verifier = randomOAuthToken(48);
  const challenge = base64UrlEncode(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  const discovery = await getGoogleOidcConfig();
  const authorization = new URL(discovery.authorization_endpoint);
  authorization.searchParams.set('client_id', clientId);
  authorization.searchParams.set('redirect_uri', redirectUri);
  authorization.searchParams.set('response_type', 'code');
  authorization.searchParams.set('scope', 'openid email profile');
  authorization.searchParams.set('state', state);
  authorization.searchParams.set('nonce', nonce);
  authorization.searchParams.set('code_challenge', challenge);
  authorization.searchParams.set('code_challenge_method', 'S256');
  authorization.searchParams.set('prompt', 'select_account');
  return redirectWithCookies(authorization.href, [
    googleCookie('biner_google_state', state), googleCookie('biner_google_nonce', nonce), googleCookie('biner_google_verifier', verifier)
  ]);
}
async function isGuardedOwnerGoogleIdentity(env, identity) {
  if (!identity || identity.role !== 'owner' || identity.status !== 'ACTIVE') return false;
  const guarded = await env.DB.prepare(`
    SELECT u.id FROM owner_guard g
    JOIN users u ON u.id=g.owner_user_id
    WHERE g.singleton_id=1 AND g.owner_user_id=? AND u.id=?
      AND u.role='owner' AND u.status='ACTIVE'
      AND (SELECT COUNT(*) FROM users WHERE role='owner')=1
    LIMIT 1
  `).bind(identity.user_id, identity.user_id).first();
  return Boolean(guarded);
}
async function completeGoogleLogin(request, env) {
  const url = new URL(request.url);
  const state = url.searchParams.get('state') || '', code = url.searchParams.get('code') || '';
  const savedState = parseCookie(request, 'biner_google_state');
  const nonce = parseCookie(request, 'biner_google_nonce');
  const verifier = parseCookie(request, 'biner_google_verifier');
  if (url.searchParams.get('error')) return googleLoginErrorRedirect(request, 'cancelled');
  if (!code || !state || !savedState || !nonce || !verifier || !constantTimeEqual(state, savedState)) return googleLoginErrorRedirect(request, 'state');
  const clientId = String(env.GOOGLE_CLIENT_ID || '').trim(), clientSecret = String(env.GOOGLE_CLIENT_SECRET || '').trim();
  const redirectUri = String(env.GOOGLE_REDIRECT_URI || 'https://biner.my.id/api/auth/google/callback').trim();
  if (!clientId || !clientSecret) return googleLoginErrorRedirect(request, 'not_configured');
  try {
    const discovery = await getGoogleOidcConfig();
    const tokenResponse = await fetch(discovery.token_endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: verifier })
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.id_token) throw new Error('Google authorization code exchange failed.');
    const claims = await verifyGoogleIdToken(tokenData.id_token, nonce, clientId, discovery);
    const subject = String(claims.sub), email = String(claims.email).trim().toLowerCase().slice(0, 254);
    const now = new Date().toISOString();
    const selectIdentity = () => env.DB.prepare('SELECT ai.id AS identity_id, ai.user_id, ai.email AS provider_email, u.display_name, u.role, u.status, u.auth_epoch FROM auth_identities ai JOIN users u ON u.id=ai.user_id WHERE ai.provider=? AND ai.provider_subject=? LIMIT 1').bind('google', subject).first();
    let identity = await selectIdentity();
    if (!identity) {
      const fingerprint = (await digest('google:' + subject)).replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 32);
      const internalEmail = 'google-' + fingerprint + '@internal.biner.invalid';
      const displayName = String(claims.name || email.split('@')[0] || 'Google User').trim().slice(0, 120);
      const newUserId = uuid();
      const statements = [
        env.DB.prepare("INSERT OR IGNORE INTO users(id,email,phone,display_name,password_hash,role,status) VALUES(?,?,NULL,?,'oauth$google','user','ACTIVE')").bind(newUserId, internalEmail, displayName),
        env.DB.prepare("INSERT OR IGNORE INTO auth_identities(id,provider,provider_subject,user_id,email,created_at,last_login_at) SELECT ?, 'google', ?, id, ?, ?, ? FROM users WHERE email=?").bind(uuid(), subject, email, now, now, internalEmail)
      ];
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,user_id,'USER_REGISTERED','USER',?,? FROM auth_identities WHERE provider='google' AND provider_subject=?").bind(uuid(), newUserId, JSON.stringify({ registrationMethod: 'google', providerEmail: email, request: auditRequestContext(request) }), subject));
      await env.DB.batch(statements);
      identity = await selectIdentity();
    } else {
      await env.DB.prepare('UPDATE auth_identities SET email=?,last_login_at=? WHERE id=?').bind(email, now, identity.identity_id).run();
    }
    const ownerRecovery = identity?.role === 'owner' && await isGuardedOwnerGoogleIdentity(env, identity);
    if (!identity || identity.status !== 'ACTIVE' || (identity.role !== 'user' && !ownerRecovery)) {
      return googleLoginErrorRedirect(request, 'account_unavailable');
    }
    const sessionRole = ownerRecovery ? 'owner' : 'user';
    const sessionMaxAge = ownerRecovery ? 4 * 60 * 60 : SESSION_SECONDS;
    const sessionCookieName = ownerRecovery ? 'biner_owner_session' : 'biner_session';
    await audit(env, { id: identity.user_id, role: sessionRole },
      ownerRecovery ? 'OWNER_GOOGLE_SESSION_RECOVERED' : 'GOOGLE_LOGIN',
      'AUTH_IDENTITY', identity.identity_id, { providerEmail: email }, request);
    const session = await sessionForUser(env, identity.user_id, sessionMaxAge, identity.auth_epoch);
    const headers = new Headers({ Location: new URL('/', request.url).href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    for (const cookie of clearGoogleCookies()) headers.append('Set-Cookie', cookie);
    headers.append('Set-Cookie', sessionCookie(session, sessionMaxAge, sessionCookieName, ownerRecovery ? 'Strict' : 'Lax'));
    return new Response(null, { status: 302, headers });
  } catch (error) {
    return googleLoginErrorRedirect(request, 'failed');
  }
}
function constantTimeEqual(left, right) {
  const a = new TextEncoder().encode(String(left ?? ''));
  const b = new TextEncoder().encode(String(right ?? ''));
  let mismatch = a.length ^ b.length;
  const size = Math.max(a.length, b.length);
  for (let i = 0; i < size; i++) mismatch |= (a[i] || 0) ^ (b[i] || 0);
  return mismatch === 0;
}
function isValidBootstrapKeyFormat(value) {
  // Require a 256-bit hexadecimal secret; this format check cannot prove entropy.
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/i.test(value)) return false;
  const bytes = (value.match(/../g) || []).map(pair => Number.parseInt(pair, 16));
  if (bytes.length !== 32 || new Set(bytes).size < 24) return false;
  const deltaCounts = new Map();
  for (let index = 1; index < bytes.length; index += 1) {
    const delta = (bytes[index] - bytes[index - 1] + 256) % 256;
    deltaCounts.set(delta, (deltaCounts.get(delta) || 0) + 1);
  }
  if (Math.max(...deltaCounts.values()) >= 23) return false;
  for (let blockSize = 1; blockSize <= 16; blockSize += 1) {
    if (bytes.every((byte, index) => byte === bytes[index % blockSize])) return false;
  }
  return true;
}
function ownerSingletonConflict() {
  return Object.assign(new Error('Konfigurasi Owner tidak konsisten. Pastikan hanya satu akun Owner aktif dan owner_guard menunjuk akun yang sama.'), {
    status: 409,
    code: 'OWNER_SINGLETON_CONFLICT'
  });
}
async function ensureOwnerControlUser(env, username, email) {
  const readOwners = async () => {
    const result = await env.DB.prepare("SELECT id,email,display_name,role,status,auth_epoch FROM users WHERE role='owner' ORDER BY created_at ASC LIMIT 2").all();
    return result.results || [];
  };
  const readGuard = async () => env.DB.prepare('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1').first();

  let owners = await readOwners();
  let guard = await readGuard();
  if (guard) {
    if (owners.length !== 1 || owners[0].id !== guard.owner_user_id) throw ownerSingletonConflict();
    if (owners[0].status !== 'ACTIVE') {
      throw Object.assign(new Error('Akun Owner utama dinonaktifkan.'), { status: 403, code: 'CONTROL_ACCOUNT_DISABLED' });
    }
    return owners[0];
  }
  if (owners.length > 1) throw ownerSingletonConflict();

  if (owners.length === 1) {
    const existingOwner = owners[0];
    if (existingOwner.status !== 'ACTIVE') {
      throw Object.assign(new Error('Akun Owner utama dinonaktifkan.'), { status: 403, code: 'CONTROL_ACCOUNT_DISABLED' });
    }
    await env.DB.batch([
      env.DB.prepare("INSERT INTO owner_guard(singleton_id,owner_user_id) SELECT 1,? WHERE EXISTS (SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE') AND (SELECT COUNT(*) FROM users WHERE role='owner')=1 ON CONFLICT(singleton_id) DO NOTHING")
        .bind(existingOwner.id, existingOwner.id)
    ]);
  } else {
    const id = uuid();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users(id,email,display_name,password_hash,role,status) SELECT ?,?,?,'control-secret-only','owner','ACTIVE' WHERE NOT EXISTS (SELECT 1 FROM users WHERE role='owner') ON CONFLICT(email) DO NOTHING")
        .bind(id, email, username),
      env.DB.prepare("INSERT INTO owner_guard(singleton_id,owner_user_id) SELECT 1,? WHERE EXISTS (SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE') AND (SELECT COUNT(*) FROM users WHERE role='owner')=1 ON CONFLICT(singleton_id) DO NOTHING")
        .bind(id, id)
    ]);
  }

  owners = await readOwners();
  guard = await readGuard();
  if (owners.length !== 1 || !guard || owners[0].id !== guard.owner_user_id) throw ownerSingletonConflict();
  if (owners[0].status !== 'ACTIVE') {
    throw Object.assign(new Error('Akun Owner utama dinonaktifkan.'), { status: 403, code: 'CONTROL_ACCOUNT_DISABLED' });
  }
  return owners[0];
}
async function ensureControlUser(env, role, username) {
  const fingerprint = await digest(role + ':' + username.toLowerCase());
  const suffix = fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24);
  const email = role + '-' + suffix + '@internal.biner.invalid';
  if (role === 'owner') return ensureOwnerControlUser(env, username, email);
  let account = await env.DB.prepare('SELECT id,email,display_name,role,status,auth_epoch FROM users WHERE email=? LIMIT 1').bind(email).first();
  if (!account) {
    const id = uuid();
    await env.DB.prepare("INSERT OR IGNORE INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,'control-secret-only',?,'ACTIVE')")
      .bind(id, email, username, role).run();
    account = await env.DB.prepare('SELECT id,email,display_name,role,status,auth_epoch FROM users WHERE email=? LIMIT 1').bind(email).first();
  }
  if (!account) throw new Error('Control account could not be created.');
  if(account.role!==role)throw Object.assign(new Error('Role akun kontrol tidak sesuai konfigurasi.'),{status:403,code:'CONTROL_ROLE_MISMATCH'});
  if(account.status!=='ACTIVE')throw Object.assign(new Error('Akun kontrol dinonaktifkan oleh Owner.'),{status:403,code:'CONTROL_ACCOUNT_DISABLED'});
  if(account.display_name!==username){await env.DB.prepare('UPDATE users SET display_name=?,updated_at=? WHERE id=?').bind(username,new Date().toISOString(),account.id).run();account={...account,display_name:username};}
  return account;
}
async function controlLogin(request, env, role) {
  const configured = role === 'owner'
    ? [{ username: env.OWNER_USERNAME, password: env.OWNER_PASSWORD }]
    : [
        { username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD },
        { username: env.ADMIN_USERNAME2, password: env.ADMIN_PASSWORD2 }
      ];
  const credentials = configured.filter(item => item.username && item.password);
  const body = await readJson(request);
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const limiterKeys = [
    ('control-login:' + role + ':ip:' + ip).slice(0, 220),
    ('control-login:' + role + ':user:' + username.toLowerCase()).slice(0, 220)
  ];

  // Rate-limit every attempt before querying managed-account state or checking
  // configured credentials. Missing secrets and unknown usernames receive the
  // same public response as a password mismatch.
  if (!(await admitDualRateLimitAttempt(env, limiterKeys))) {
    return fail('Terlalu banyak percobaan login. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED');
  }

  if (role === 'owner' && credentials.length === 0) {
    const reason = Boolean(env.OWNER_USERNAME) !== Boolean(env.OWNER_PASSWORD)
      ? 'CREDENTIAL_PAIR_INCOMPLETE'
      : 'CREDENTIALS_NOT_CONFIGURED';
    console.warn('BINER_CONTROL_LOGIN_CONFIG_REJECTED', JSON.stringify({ role, reason }));
  }

  let preloadedManagedAccount = null;
  if (role === 'admin' && credentials.length === 0 && /^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {
    const fingerprint = await digest('managed-admin:' + username.toLowerCase());
    const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
    preloadedManagedAccount = await env.DB.prepare("SELECT id,email,display_name,role,status,password_hash,auth_epoch FROM users WHERE email=? AND role='admin' LIMIT 1").bind(email).first();
  }
  if (role === 'admin' && credentials.length === 0 && !preloadedManagedAccount) {
    console.warn('BINER_CONTROL_LOGIN_CONFIG_REJECTED', JSON.stringify({
      role,
      reason: 'CREDENTIALS_NOT_CONFIGURED_OR_MANAGED_ACCOUNT_MISSING'
    }));
  }

  let matched = credentials.some(item => constantTimeEqual(username, item.username) && constantTimeEqual(password, item.password));
  let account = null;
  if (!matched && role === 'admin' && /^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {
    let managed = preloadedManagedAccount;
    if (!managed) {
      const fingerprint = await digest('managed-admin:' + username.toLowerCase());
      const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
      managed = await env.DB.prepare("SELECT id,email,display_name,role,status,password_hash,auth_epoch FROM users WHERE email=? AND role='admin' LIMIT 1").bind(email).first();
    }
    if (managed && managed.status === 'ACTIVE' && await verifyPassword(password, managed.password_hash)) {
      account = managed;
      matched = true;
    }
  }
  if (!matched) return fail('Username atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');

  await env.DB.prepare('DELETE FROM auth_attempts WHERE key=?').bind(limiterKeys[1]).run();
  if (!account) {
    try {
      account = await ensureControlUser(env, role, username);
    } catch (error) {
      const concealedStateCodes = ['CONTROL_ACCOUNT_DISABLED', 'CONTROL_ROLE_MISMATCH', 'OWNER_SINGLETON_CONFLICT'];
      if (concealedStateCodes.includes(error?.code)) {
        console.warn('BINER_CONTROL_LOGIN_STATE_REJECTED', JSON.stringify({ role, reason: error.code }));
        return fail('Username atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
      }
      throw error;
    }
  }
  const maxAge = role === 'owner' ? 4 * 60 * 60 : 2 * 60 * 60;
  const cookieName = role === 'owner' ? 'biner_owner_session' : 'biner_admin_session';
  const token = await sessionForUser(env, account.id, maxAge, account.auth_epoch);
  await audit(env, account, role.toUpperCase() + '_LOGIN', 'CONTROL_ACCOUNT', account.id, { username: username }, request);
  const user = {
    id: account.id, phone: null, email: username, display_name: username,
    role: role, status: 'ACTIVE'
  };
  return json({ ok: true, authenticated: true, user: user }, 200, { 'Set-Cookie': sessionCookie(token, maxAge, cookieName, role === 'owner' ? 'Strict' : 'Lax') });
}
async function rateLimitAuth(env, key, success) {
  const now = Math.floor(Date.now() / 1000);
  if (success) {
    await env.DB.prepare('DELETE FROM auth_attempts WHERE key=?').bind(key).run();
    return;
  }
  await env.DB.prepare(`INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until)
    VALUES(?,1,?,0)
    ON CONFLICT(key) DO UPDATE SET
      attempts=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 1 ELSE auth_attempts.attempts+1 END,
      window_started_at=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN excluded.window_started_at ELSE auth_attempts.window_started_at END,
      blocked_until=CASE WHEN (CASE WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 1 ELSE auth_attempts.attempts+1 END) >= 8 THEN excluded.window_started_at+900 ELSE auth_attempts.blocked_until END`)
    .bind(key, now).run();
}
async function admitDualRateLimitAttempt(env, keys) {
  if (!Array.isArray(keys) || keys.length < 1 ||
      keys.some(key => typeof key !== 'string' || !key) ||
      new Set(keys).size !== keys.length) {
    throw new Error('Rate limit requires at least one distinct key.');
  }
  const now = Math.floor(Date.now() / 1000);
  const insertSources = keys.map(() => 'SELECT ? AS key').join(' UNION ALL ');
  const keyPlaceholders = keys.map(() => '?').join(',');
  const result = await env.DB.prepare(`
    INSERT INTO auth_attempts(key,attempts,window_started_at,blocked_until)
    SELECT key,1,?,0 FROM (${insertSources})
    WHERE NOT EXISTS (
      SELECT 1 FROM auth_attempts
      WHERE key IN (${keyPlaceholders})
        AND (
          blocked_until > ?
          OR (window_started_at >= ? - 900 AND attempts >= 8)
        )
    )
    ON CONFLICT(key) DO UPDATE SET
      attempts=CASE
        WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 1
        ELSE auth_attempts.attempts+1
      END,
      window_started_at=CASE
        WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN excluded.window_started_at
        ELSE auth_attempts.window_started_at
      END,
      blocked_until=CASE
        WHEN excluded.window_started_at-auth_attempts.window_started_at > 900 THEN 0
        WHEN auth_attempts.attempts+1 >= 8 THEN excluded.window_started_at+900
        ELSE auth_attempts.blocked_until
      END
    WHERE auth_attempts.blocked_until <= excluded.window_started_at
      AND (
        excluded.window_started_at-auth_attempts.window_started_at > 900
        OR auth_attempts.attempts < 8
      )
  `).bind(now, ...keys, ...keys, now, now).run();
  return Number(result.meta?.changes || 0) === keys.length;
}



async function authBlocked(env, key) {
  const row = await env.DB.prepare('SELECT blocked_until FROM auth_attempts WHERE key=?').bind(key).first();
  return Number(row?.blocked_until || 0) > Math.floor(Date.now() / 1000);
}

const DIPAY_BASE_URL = 'https://www.dipayuk.com/api';
const DIPAY_CALLBACK_URL = 'https://biner.my.id/api/dipay/callback';



const LEGACY_DISABLED_API_ROUTES = new Set([
  'GET /api/wallet','GET /api/transactions','POST /api/deposits','POST /api/withdrawals','POST /api/exchange',
  'GET /api/trading/positions','POST /api/trading/open',
  'GET /api/admin/overview','GET /api/admin/deposits','GET /api/admin/withdrawals','GET /api/admin/positions',
  'GET /api/admin/trades','GET /api/admin/accounts','POST /api/admin/wallet/adjust',
  'GET /api/owner/wallets','GET /api/owner/activity'
]);
function isLegacyFinancialApiRoute(path, method, url) {
  if (path === '/api/dipay/callback') return true;
  if (path === '/api/dipay/invoices' && method === 'POST') return true;
  if (method === 'GET' && /^\/api\/dipay\/invoices\/[0-9a-f-]{36}\/status$/i.test(path)) return true;
  if (LEGACY_DISABLED_API_ROUTES.has(method + ' ' + path)) return true;
  if (/^\/api\/trading\/positions\/[0-9a-f-]{36}\/close$/i.test(path) && method === 'POST') return true;
  if (/^\/api\/admin\/trades\/[0-9a-f-]{36}\/settle$/i.test(path) && method === 'POST') return true;
  if (/^\/api\/admin\/deposits\/[0-9a-f-]{36}\/proof$/i.test(path) && method === 'GET') return true;
  if (/^\/api\/admin\/deposits\/[0-9a-f-]{36}\/(approve|reject)$/i.test(path) && method === 'POST') return true;
  if (/^\/api\/admin\/withdrawals\/[0-9a-f-]{36}\/proof$/i.test(path) && ['GET','POST'].includes(method)) return true;
  if (/^\/api\/admin\/withdrawals\/[0-9a-f-]{36}\/(approve|reject)$/i.test(path) && method === 'POST') return true;
  if (/^\/api\/owner\/(deposits|withdrawals)\/[0-9a-f-]{36}\/proof$/i.test(path) && method === 'GET') return true;
  if (path === '/api/mous' && method === 'GET') return true;
  if (path.startsWith('/api/mous/') && path.endsWith('/sign') && method === 'POST') return true;
  if (path === '/api/admin/mous' && ['GET','POST'].includes(method)) return true;
  if (path.startsWith('/api/admin/mous/') && (method === 'GET' || (method === 'POST' && path.endsWith('/acknowledge')))) return true;
  if (path.startsWith('/api/public/mous/') && method === 'POST' && path.endsWith('/sign')) return true;
  if (path === '/api/market' && (url.searchParams.has('rates') || url.searchParams.has('symbol'))) return true;
  return false;
}

async function routeApi(request, env, ctx) {
  const url = new URL(request.url);
  let path = url.pathname;
  if (path === '/api/trade/open') path = '/api/trading/open';
  const method = request.method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && path !== '/api/dipay/callback') {
    const origin = request.headers.get('Origin');
    const fetchSite = request.headers.get('Sec-Fetch-Site');
    const sessionCookiePresent = ['biner_session', 'biner_admin_session', 'biner_owner_session']
      .some(cookieName => Boolean(parseCookie(request, cookieName)));
    const originMatches = origin === url.origin;
    const fetchMetadataMatches = fetchSite === 'same-origin';
    const invalidOrigin = origin !== null && !originMatches;
    const invalidFetchSite = fetchSite !== null && !fetchMetadataMatches;
    const missingCookieContext = sessionCookiePresent && !originMatches && !fetchMetadataMatches;
    if (invalidOrigin || invalidFetchSite || missingCookieContext) {
      return fail('Permintaan mutasi harus berasal dari origin yang sama.', 403, 'CROSS_ORIGIN_FORBIDDEN');
    }
  }
  if (path !== '/api/dipay/callback' && isLegacyFinancialApiRoute(path, method, url)) {
    return fail('Fitur wallet, deposit, penarikan, pertukaran, Dipay, dan trading lama telah dinonaktifkan.', 410, 'LEGACY_FEATURE_DISABLED');
  }


  if (path === '/api/auth/google/start' && method === 'GET') {
    try { return await beginGoogleLogin(request, env); }
    catch (error) { return googleLoginErrorRedirect(request, 'unavailable'); }
  }
  if (path === '/api/auth/google/callback' && method === 'GET') {
    return await completeGoogleLogin(request, env);
  }


  const control=await env.DB.prepare('SELECT is_paused FROM system_control WHERE singleton_id=1').first();const paused=Number(control?.is_paused||0)===1;const pauseExemptPaths=['/api/auth/login','/api/auth/logout','/api/admin/login','/api/admin/logout','/api/owner/login','/api/owner/logout'];const ownerResume=path==='/api/owner/system'&&method==='POST';if(paused&&method!=='GET'&&!pauseExemptPaths.includes(path)&&!ownerResume)return fail('Seluruh aktivitas aplikasi sedang dijeda oleh Owner.',503,'SYSTEM_PAUSED');
  if(paused&&!path.startsWith('/api/owner/'))return fail('Seluruh aplikasi sedang dijeda oleh Owner.',503,'SYSTEM_PAUSED');
  if (path === '/api/dipay/callback') return await handleDipayTopupCallback(request, env);

  if (path === '/api/health' && method === 'GET') {
    const row = await env.DB.prepare(`SELECT 1 AS ok,
      (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name IN ('koin_accounts','koin_admin_operations','koin_ledger','koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds')) AS koin_table_count,
      (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1
        AND effective_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
        AND (expires_at IS NULL OR expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))) AS active_global_policy
      FROM system_control WHERE singleton_id=1`).first();
    const koinReady = Number(row?.koin_table_count || 0) === 8;
    const policyReady = koinReady && Number(row?.active_global_policy || 0) > 0;
    return json({ ok: true, service: 'BINER', database: row?.ok === 1 || row?.is_paused !== undefined, mode: policyReady ? 'KOIN_BACKEND' : 'KOIN_PREVIEW', realExecution: false, legacyFeatures: 'DISABLED', koinEngine: koinReady ? 'READY' : 'NOT_CONFIGURED', adminWinrate: policyReady ? 'CONFIGURED' : 'NOT_CONFIGURED' });
  }
  if (path === '/api/config' && method === 'GET') {
    const row = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name IN ('koin_accounts','koin_admin_operations','koin_ledger','koin_policy_versions','koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds')) AS koin_table_count,
      (SELECT COUNT(*) FROM sqlite_master WHERE type='table' AND name='koin_topup_orders') AS koin_topup_table_count,
      (SELECT COUNT(*) FROM koin_policy_versions WHERE scope='GLOBAL' AND target_user_id IS NULL AND is_enabled=1
        AND effective_at<=strftime('%Y-%m-%dT%H:%M:%fZ','now')
        AND (expires_at IS NULL OR expires_at>strftime('%Y-%m-%dT%H:%M:%fZ','now'))) AS active_global_policy
      FROM system_control WHERE singleton_id=1`).first();
    const koinReady = Number(row?.koin_table_count || 0) === 8;
    const policyReady = koinReady && Number(row?.active_global_policy || 0) > 0;
    return json({ ok: true, brand: 'BINER', app: 'BINER Member v1.1', mode: policyReady ? 'KOIN_BACKEND' : 'KOIN_PREVIEW', legacyFeatures: 'DISABLED', realExecution: false, koin: { engine: koinReady ? 'READY' : 'NOT_CONFIGURED', initialProvisioning: 0, provisioning: 'ADMIN_MANUAL', minimumPerRound: 100, maximumPerRound: 50000, closedLoop: true, topUp: { enabled: true, provider: 'DIPAY_QRIS', mode: String(env.DIPAY_MODE||'sandbox').toLowerCase(), configured: Boolean(String(String(env.DIPAY_MODE||'sandbox').toLowerCase()==='live'?env.DIPAY_API_KEY||'':env.DIPAY_SANDBOX_API_KEY||'').trim()), schemaReady: Number(row?.koin_topup_table_count||0)>0, ready: Number(row?.koin_topup_table_count||0)>0 && Boolean(String(String(env.DIPAY_MODE||'sandbox').toLowerCase()==='live'?env.DIPAY_API_KEY||'':env.DIPAY_SANDBOX_API_KEY||'').trim()), minimumKoin: 20000, credit: 'AFTER_VERIFIED_PAID' }, precision: 2 }, rounds: { enabled: policyReady, durationsSeconds: [15, 30, 45, 60, 300] }, adminWinrate: { global: policyReady ? 'CONFIGURED' : 'NOT_CONFIGURED', perUser: koinReady ? 'AVAILABLE' : 'NOT_CONFIGURED' }, payout: { mode: 'SYSTEM_RANDOM_ON_WIN', minimumTotalMultiplier: 1.85, maximumTotalMultiplier: 1.95, step: 0.01, includesStake: true, appliesTo: ['UP','DOWN'], adminConfigurable: false } });
  }
  if (path === '/api/market' && method === 'GET') {
    try {
      const publicMarket = await marketData();
      return json({ ok: true, ...publicMarket, tradingMode: 'SANDBOX', marketAvailable: true });
    } catch (error) {
      return json({ ok: true, source: 'UNAVAILABLE', isLive: false, stale: false, updatedAt: null, markets: [], tradingMode: 'SANDBOX', marketAvailable: false, marketMessage: 'Data pasar sedang tidak tersedia. Wallet dan halaman akun tetap dapat digunakan.' });
    }
  }
  if (path === '/api/auth/register' && method === 'POST') {
    const registrationIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const registrationKey = ('register:' + registrationIp).slice(0, 220);
    if (!(await admitDualRateLimitAttempt(env, [registrationKey]))) {
      return fail('Terlalu banyak percobaan registrasi. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED');
    }
    const body = await readJson(request);
    const phone = normalizePhone(body.phone);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const displayName = String(body.displayName || '').trim().slice(0, 120) || phone;
    if (!/^0[0-9]{9,15}$/.test(phone)) return fail('Format nomor WhatsApp tidak valid. Gunakan nomor aktif dengan kode negara Indonesia atau awalan 08.');
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) return fail('Format email tidak valid.');
    if (email && email.endsWith('@internal.biner.invalid')) return fail('Format email tidak valid.');
    if (displayName.length < 2) return fail('Nama lengkap minimal 2 karakter.');
    if (password.length < 6 || password.length > 128) return fail('Password harus terdiri dari 6 sampai 128 karakter.');
    const existingPhone = await env.DB.prepare('SELECT id FROM users WHERE phone=? LIMIT 1').bind(phone).first();
    let existingEmail = null;
    let googleIdentity = null;
    if (email) {
      existingEmail = await env.DB.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE LIMIT 1').bind(email).first();
      googleIdentity = await env.DB.prepare("SELECT user_id AS id FROM auth_identities WHERE provider='google' AND lower(email)=? LIMIT 1").bind(email).first();
    }
    if (existingPhone) return registrationRejected('PHONE_CONFLICT');
    if (existingEmail || googleIdentity) return registrationRejected('EMAIL_CONFLICT');
    const passwordHash = await hashPassword(password);
    const userId = uuid();
    const accountEmail = email || ('wa-' + phone.replace(/[^0-9]/g, '') + '@internal.biner.invalid');
    try {
      const statements = [
        env.DB.prepare('INSERT INTO users(id,email,phone,invite_code_used,display_name,password_hash) VALUES(?,?,?,?,?,?)')
          .bind(userId, accountEmail, phone, '', displayName, passwordHash)
      ];
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'USER_REGISTERED','USER',?,? WHERE EXISTS(SELECT 1 FROM users WHERE id=?)").bind(uuid(), userId, userId, JSON.stringify({ email: email || null, phone, registrationMethod: 'password', request: auditRequestContext(request) }), userId));
      const registrationBatch = await env.DB.batch(statements);
      if (!(registrationBatch[0]?.meta?.changes > 0)) throw new Error('User registration insert did not complete.');
    } catch (error) {
      if (String(error).toLowerCase().includes('unique')) return registrationRejected('UNIQUE_CONFLICT');
      throw error;
    }
    const newUserSessionState = await env.DB.prepare("SELECT auth_epoch FROM users WHERE id=? AND status='ACTIVE'").bind(userId).first();
    const token = await sessionForUser(env, userId, SESSION_SECONDS, Number(newUserSessionState?.auth_epoch ?? 0));
    return json({ ok: true, user: { id: userId, phone, email: email || phone, display_name: displayName, role: 'user', status: 'ACTIVE' } }, 201, { 'Set-Cookie': sessionCookie(token) });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const body = await readJson(request);
    const identifier = String(body.identifier || body.email || body.phone || '').trim();
    const email = identifier.includes('@') ? identifier.toLowerCase() : '';
    const phone = normalizePhone(body.phone || (email ? '' : identifier));
    const password = String(body.password || '');
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const identifierForLimit = email || phone || identifier.toLowerCase() || 'unknown';
    const limiterKeys = [
      ('member-login:ip:' + ip).slice(0, 220),
      ('member-login:identifier:' + identifierForLimit).slice(0, 220)
    ];
    if (!(await admitDualRateLimitAttempt(env, limiterKeys))) {
      return fail('Terlalu banyak percobaan login. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED');
    }
    const user = email
      ? await env.DB.prepare(`SELECT id,email,phone,display_name,password_hash,role,status,auth_epoch FROM users WHERE lower(email)=? AND role='user' LIMIT 1`).bind(email).first()
      : phone
        ? await env.DB.prepare(`SELECT id,email,phone,display_name,password_hash,role,status,auth_epoch FROM users WHERE phone=? AND role='user' LIMIT 1`).bind(phone).first()
        : null;
    const verified = Boolean(user && await verifyPassword(password, user.password_hash));
    if (!verified || !user || user.status !== 'ACTIVE') return fail('Email/nomor WhatsApp atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
    await env.DB.prepare('DELETE FROM auth_attempts WHERE key=?').bind(limiterKeys[1]).run();
    const token = await sessionForUser(env, user.id, SESSION_SECONDS, user.auth_epoch);
    await audit(env, user, 'USER_LOGIN', 'USER', user.id, {}, request);
    const publicEmail = user.email && !String(user.email).endsWith('@internal.biner.invalid') ? user.email : (user.phone || phone);
    return json({ ok: true, user: { id: user.id, phone: user.phone, email: publicEmail, display_name: user.display_name, role: user.role, status: user.status } }, 200, { 'Set-Cookie': sessionCookie(token) });
  }

if (path === '/api/auth/logout' && method === 'POST') {
    const token = parseCookie(request, 'biner_session');
    const actor = token ? await currentUser(request,env,'biner_session') : null;
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(token)).run();
    if(actor)await audit(env,actor,'USER_LOGOUT','USER',actor.id,{},request);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) });
  }
  if (path === '/api/auth/me' && method === 'GET') {
    const user = await currentUser(request, env);
    return user ? json({ ok: true, user }) : fail('Belum login.', 401, 'UNAUTHENTICATED');
  }
  if (path === '/api/admin/login' && method === 'GET') {
    const user = await currentUser(request, env, 'biner_admin_session');
    return user && user.role === 'admin' ? json({ ok: true, authenticated: true, user }) : fail('Sesi Admin tidak aktif.', 401, 'UNAUTHENTICATED');
  }
  if (path === '/api/admin/login' && method === 'POST') return await controlLogin(request, env, 'admin');
  if (path === '/api/admin/logout' && method === 'POST') {
    const token = parseCookie(request, 'biner_admin_session');
    const actor = token ? await currentUser(request,env,'biner_admin_session') : null;
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(token)).run();
    if(actor)await audit(env,actor,'ADMIN_LOGOUT','CONTROL_ACCOUNT',actor.id,{},request);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0, 'biner_admin_session', 'Lax') });
  }
  if (path === '/api/owner/login' && method === 'GET') {
    const user = await currentUser(request, env, 'biner_owner_session');
    return user && user.role === 'owner' ? json({ ok: true, authenticated: true, user }) : fail('Sesi Owner tidak aktif.', 401, 'UNAUTHENTICATED');
  }
  if (path === '/api/owner/login' && method === 'POST') return await controlLogin(request, env, 'owner');
  if (path === '/api/owner/logout' && method === 'POST') {
    const token = parseCookie(request, 'biner_owner_session');
    const actor = token ? await currentUser(request,env,'biner_owner_session') : null;
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await digest(token)).run();
    if(actor)await audit(env,actor,'OWNER_LOGOUT','CONTROL_ACCOUNT',actor.id,{},request);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0, 'biner_owner_session', 'Strict') });
  }

  const isOwnerBootstrap = path === '/api/owner/bootstrap' && method === 'POST';
  const ownerBootstrapSession = isOwnerBootstrap
    ? await currentUser(request, env, 'biner_owner_session')
    : null;
  const ownerBootstrapUsesOwnerSession = Boolean(ownerBootstrapSession);
  const isKoinAdminApi = path.startsWith('/api/admin/koin/');
  const sessionName = path.startsWith('/api/admin/') ? 'biner_admin_session'
    : path.startsWith('/api/owner/') && (!isOwnerBootstrap || ownerBootstrapUsesOwnerSession)
      ? 'biner_owner_session'
      : 'biner_session';
  const user = ownerBootstrapUsesOwnerSession
    ? ownerBootstrapSession
    : isKoinAdminApi
      ? await requireKoinAdminUser(request, env)
      : await requireUser(request, env, sessionName);
  const topupResponse = await handleKoinTopupRequest(request, env, user);
  if (topupResponse) return topupResponse;

  if (path === '/api/member/instruments' && method === 'GET') {
    const catalog = await getMemberInstrumentCatalog();
    return json({ ok: true, ...sanitizeMemberMarketCatalog(catalog) });
  }
  const memberInstrumentCandlesMatch = path.match(/^\/api\/member\/instruments\/([A-Za-z0-9]+)\/candles$/);
  if (memberInstrumentCandlesMatch && method === 'GET') {
    const url = new URL(request.url);
    const interval = String(url.searchParams.get('interval') || '').trim().toUpperCase();
    const candles = await getMemberInstrumentCandleSet(memberInstrumentCandlesMatch[1], interval);
    if (!candles) return fail('Simbol tidak ditemukan pada Market Master.', 404, 'INSTRUMENT_NOT_FOUND');
    if (candles.ok === false) return json({ ok: false, error: { code: candles.code, message: 'Interval chart tidak didukung.' }, available_timeframes: candles.available_timeframes }, 400);
    return json(candles);
  }
  const memberInstrumentQuoteMatch = path.match(/^\/api\/member\/instruments\/([A-Za-z0-9]+)\/quote$/);
  if (memberInstrumentQuoteMatch && method === 'GET') {
    const catalog = await getMemberInstrumentCatalog();
    const safeCatalog = sanitizeMemberMarketCatalog(catalog);
    const instrument = safeCatalog.instruments.find(item => item.symbol === memberInstrumentQuoteMatch[1].toUpperCase());
    if (!instrument) return fail('Simbol tidak ditemukan pada Market Master.', 404, 'INSTRUMENT_NOT_FOUND');
    return json({ ok: true, instrument });
  }

  const koinResponse = await handleKoinRequest(request, env, user);
  if (koinResponse) return koinResponse;


  if (path === '/api/profile' && method === 'PATCH') {
    const body = await readJson(request);
    const name = String(body.name || '').trim().slice(0, 70);
    if (name.length < 2) return fail('Nama minimal 2 karakter.');
    await env.DB.prepare(`UPDATE users SET display_name=?,updated_at=? WHERE id=?`).bind(name, new Date().toISOString(), user.id).run();
    await audit(env, user, 'PROFILE_UPDATED', 'USER', user.id, { displayName: name }, request);
    return json({ ok: true, display_name: name });
  }
  if (path === '/api/profile/password' && method === 'POST') {
    const body = await readJson(request);
    const oldPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');
    const row = await env.DB.prepare('SELECT password_hash FROM users WHERE id=?').bind(user.id).first();
    if (!await verifyPassword(oldPassword, row?.password_hash)) return fail('Password saat ini tidak sesuai.', 401);
    if (newPassword.length < 10 || newPassword.length > 128) return fail('Password baru harus 10 sampai 128 karakter.');
    // Bind the new session to the generation produced by this exact password update.
    // Re-reading auth_epoch afterwards could accidentally adopt a later concurrent generation.
    const passwordUpdate = await env.DB.prepare("UPDATE users SET password_hash=?,auth_epoch=auth_epoch+1,updated_at=? WHERE id=? AND status='ACTIVE' AND auth_epoch=? RETURNING auth_epoch").bind(await hashPassword(newPassword), new Date().toISOString(), user.id, Number(user.sessionAuthEpoch)).first();
    if (!passwordUpdate) return fail('Status akun berubah. Silakan login kembali.', 409, 'SESSION_GENERATION_CHANGED');
    await env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(user.id).run();
    const token = await sessionForUser(env, user.id, SESSION_SECONDS, Number(passwordUpdate.auth_epoch));
    await audit(env, user, 'PASSWORD_CHANGED', 'USER', user.id, {}, request);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token) });
  }
  if (path === '/api/notifications' && method === 'GET') {
    const url = new URL(request.url);
    const unreadOnly = url.searchParams.get('unread') === 'true';
    const rawLimit = Number(url.searchParams.get('limit') || 30);
    if (!Number.isSafeInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) return fail('limit harus 1 sampai 100.', 400, 'INVALID_NOTIFICATION_LIMIT');
    const [rows, unread] = await Promise.all([
      env.DB.prepare(`SELECT id,title,body,type,reference_type,reference_id,is_read,created_at,read_at,
          0 AS requires_action
        FROM user_notifications WHERE user_id=? AND COALESCE(reference_type,'')<>'MOU' AND (?=0 OR is_read=0)
        ORDER BY created_at DESC LIMIT ?`).bind(user.id, unreadOnly ? 1 : 0, rawLimit).all(),
      env.DB.prepare("SELECT COUNT(*) AS unread_count FROM user_notifications n WHERE n.user_id=? AND n.is_read=0 AND COALESCE(n.reference_type,'')<>'MOU'").bind(user.id).first()
    ]);
    return json({ ok: true, items: (rows.results || []).map(row => ({ ...row, is_read: Number(row.is_read) === 1 })),
      unreadCount: Number(unread?.unread_count || 0) });
  }
  if (path === '/api/notifications' && method === 'POST') {
    const body = await readJson(request);
    const now = new Date().toISOString();
    if (body.markAllRead === true) {
      const result = await env.DB.prepare("UPDATE user_notifications SET is_read=1,read_at=? WHERE user_id=? AND is_read=0 AND COALESCE(reference_type,'')<>'MOU'").bind(now, user.id).run();
      return json({ ok: true, marked: 'all', count: Number(result.meta?.changes || 0) });
    }
    const notificationId = String(body.notificationId || '').trim();
    if (!notificationId || notificationId.length > 80) return fail('notificationId wajib diisi.', 400, 'INVALID_NOTIFICATION_ID');
    const existing = await env.DB.prepare("SELECT id,is_read FROM user_notifications WHERE id=? AND user_id=? AND COALESCE(reference_type,'')<>'MOU' LIMIT 1").bind(notificationId, user.id).first();
    if (!existing) return fail('Notifikasi tidak ditemukan.', 404, 'NOTIFICATION_NOT_FOUND');
    if (Number(existing.is_read) !== 1) {
      await env.DB.prepare('UPDATE user_notifications SET is_read=1,read_at=? WHERE id=? AND user_id=? AND is_read=0').bind(now, notificationId, user.id).run();
    }
    return json({ ok: true, notificationId, marked: true });
  }
  if (path === '/api/owner/bootstrap' && method === 'POST') {
    const ownerUsernameConfigured = Boolean(env.OWNER_USERNAME);
    const ownerPasswordConfigured = Boolean(env.OWNER_PASSWORD);
    if (ownerUsernameConfigured !== ownerPasswordConfigured) {
      return ownerBootstrapRejected(request, 'OWNER_CREDENTIAL_PAIR_INCOMPLETE');
    }
    if (ownerUsernameConfigured && ownerPasswordConfigured) return ownerBootstrapRejected(request, 'OWNER_DIRECT_LOGIN_CONFIGURED');
    if (!['user', 'owner'].includes(user.role)) {
      return ownerBootstrapRejected(request, 'OWNER_BOOTSTRAP_ROLE_FORBIDDEN');
    }
    if (!isValidBootstrapKeyFormat(env.BINER_BOOTSTRAP_KEY)) {
      return ownerBootstrapRejected(request, 'BOOTSTRAP_KEY_CONFIGURATION_INVALID');
    }
    const bootstrapIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const bootstrapLimiterKeys = [
      ('owner-bootstrap:ip:' + bootstrapIp).slice(0, 220),
      ('owner-bootstrap:user:' + user.id).slice(0, 220)
    ];
    if (!(await admitDualRateLimitAttempt(env, bootstrapLimiterKeys))) {
      return fail('Terlalu banyak percobaan bootstrap Owner. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED');
    }
    const body = await readJson(request);
    const supplied = String(body.bootstrapKey || '');
    if (!constantTimeEqual(supplied, env.BINER_BOOTSTRAP_KEY)) {
      return ownerBootstrapRejected(request, 'INVALID_BOOTSTRAP_KEY');
    }
    await env.DB.prepare('DELETE FROM auth_attempts WHERE key=?').bind(bootstrapLimiterKeys[1]).run();

    const ownersResult = await env.DB.prepare("SELECT id FROM users WHERE role='owner' ORDER BY created_at ASC LIMIT 2").all();
    const owners = ownersResult.results || [];
    const guard = await env.DB.prepare('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1').first();
    if (user.role === 'owner') {
      if (owners.length !== 1 || owners[0].id !== user.id || guard?.owner_user_id !== user.id) {
        return ownerBootstrapRejected(request, 'OWNER_SINGLETON_CONFLICT');
      }
    } else if (owners.length > 0 || (guard && guard.owner_user_id !== user.id)) {
      return ownerBootstrapRejected(request, 'OWNER_ALREADY_INITIALIZED');
    }

    const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const ownerToken = Array.from(tokenBytes, byte => byte.toString(16).padStart(2, '0')).join('');
    const tokenHash = await digest(ownerToken);
    const expiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    const memberToken = parseCookie(request, 'biner_session');
    const memberTokenHash = memberToken ? await digest(memberToken) : '';
    const statements = [];
    let results;
    let sessionInsertIndex;
    let auditInsertIndex;
    if (user.role === 'user') {
      statements.push(env.DB.prepare(`INSERT INTO owner_guard(singleton_id,owner_user_id)
        SELECT 1,? WHERE EXISTS (SELECT 1 FROM users WHERE id=? AND role='user' AND status='ACTIVE' AND auth_epoch=?)
        AND NOT EXISTS (SELECT 1 FROM users WHERE role='owner')
        ON CONFLICT(singleton_id) DO NOTHING`).bind(user.id, user.id, Number(user.sessionAuthEpoch)));
      statements.push(env.DB.prepare(`UPDATE users SET role='owner',auth_epoch=auth_epoch+1,updated_at=?
        WHERE id=? AND role='user' AND status='ACTIVE' AND auth_epoch=?
        AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)
        AND NOT EXISTS (SELECT 1 FROM users WHERE role='owner')`).bind(new Date().toISOString(), user.id, Number(user.sessionAuthEpoch), user.id));
      statements.push(env.DB.prepare(`INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)
        SELECT ?,u.id,?,u.auth_epoch FROM users u
        WHERE u.id=? AND changes()=1 AND u.role='owner' AND u.status='ACTIVE'
          AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=u.id)
        `).bind(tokenHash, expiresAt, user.id));
      statements.push(auditStatement(env, { ...user, role:'owner' }, 'OWNER_BOOTSTRAPPED', 'USER', user.id, {}, request, true));
      statements.push(env.DB.prepare('DELETE FROM sessions WHERE token_hash=? AND user_id=? AND changes()=1')
        .bind(memberTokenHash, user.id));
      results = await env.DB.batch(statements);
      if (!(results[1]?.meta?.changes > 0)) {
        if (!(await currentSessionActorIsActive(env,user))) return staleSessionGenerationReply();
        return ownerBootstrapRejected(request, 'OWNER_BOOTSTRAP_RACE');
      }
      sessionInsertIndex = 2;
      auditInsertIndex = 3;
    } else {
      statements.push(env.DB.prepare(`INSERT INTO sessions (token_hash,user_id,expires_at,auth_epoch)
        SELECT ?,u.id,?,u.auth_epoch FROM users u
        WHERE u.id=? AND u.role='owner' AND u.status='ACTIVE' AND u.auth_epoch=?
          AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=u.id)
        `).bind(tokenHash, expiresAt, user.id, Number(user.sessionAuthEpoch)));
      statements.push(auditStatement(env, user, 'OWNER_SESSION_RECOVERED', 'USER', user.id, {}, request, true));
      statements.push(env.DB.prepare('DELETE FROM sessions WHERE token_hash=? AND user_id=? AND changes()=1')
        .bind(memberTokenHash, user.id));
      results = await env.DB.batch(statements);
      sessionInsertIndex = 0;
      auditInsertIndex = 1;
    }
    if (!(results[sessionInsertIndex]?.meta?.changes > 0) ||
        !(results[auditInsertIndex]?.meta?.changes > 0)) {
      const actorStillCurrent = user.role === 'owner'
        ? await currentOwnerActorIsActive(env,user)
        : await currentSessionActorIsActive(env,user);
      if (!actorStillCurrent) return staleSessionGenerationReply();
      return ownerBootstrapRejected(request, 'OWNER_SESSION_NOT_ISSUED');
    }

    return json({
      ok: true,
      role: 'owner',
      message: user.role === 'user' ? 'Owner Biner berhasil diinisialisasi.' : 'Sesi Owner berhasil dipulihkan.'
    }, 200, { 'Set-Cookie': sessionCookie(ownerToken, 4 * 60 * 60, 'biner_owner_session', 'Strict') });
  }

  if (path.startsWith('/api/admin/') || path.startsWith('/api/owner/')) {
    requireRole(user, path.startsWith('/api/admin/') ? ['admin'] : ['owner']);
    
  if (path === '/api/admin/users' && method === 'GET') {
      requireRole(user,['admin']);
      const [assigned,unassigned]=await Promise.all([
        env.DB.prepare(`SELECT u.id,u.phone,u.display_name,u.role,u.status,u.created_at,u.is_verified FROM users u
          WHERE u.role='user' AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.admin_id=? AND a.status='ACTIVE')
          ORDER BY u.created_at DESC LIMIT 250`).bind(user.id).all(),
        env.DB.prepare(`SELECT u.id,u.display_name,u.status,u.created_at FROM users u WHERE u.role='user' AND u.status IN ('ACTIVE','FROZEN')
          AND NOT EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.status='ACTIVE')
          ORDER BY u.created_at ASC LIMIT 100`).all()
      ]);
      return json({ok:true,users:assigned.results||[],unassigned:unassigned.results||[]});
    }
    const adminUserClaim=path.match(/^\/api\/admin\/users\/([0-9a-f-]{36})\/claim$/i);
    if(adminUserClaim&&method==='POST'){
      requireRole(user,['admin']);
      const result=await claimAdminMember(env,user,adminUserClaim[1],request);
      if(!result.ok)return fail('Member tidak ditemukan atau tidak dapat diakses.',result.status||404,result.code||'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
      return json({ok:true,claimed:result.claimed,assignment:result.assignment},result.claimed?201:200);
    }
    const adminUserStatus=path.match(/^\/api\/admin\/users\/([0-9a-f-]{36})\/status$/i);
    if(adminUserStatus&&method==='POST'){
      requireRole(user,['admin']);
      const targetId=adminUserStatus[1],body=await readJson(request),status=String(body.status||'').toUpperCase();
      if(!['ACTIVE','FROZEN'].includes(status))return fail('Status pengguna tidak valid.',400,'INVALID_USER_STATUS');
      const target=await env.DB.prepare(`SELECT u.id,u.status FROM users u WHERE u.id=? AND u.role='user' AND u.status IN ('ACTIVE','FROZEN')
        AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=u.id AND a.admin_id=? AND a.status='ACTIVE') LIMIT 1`).bind(targetId,user.id).first();
      if(!target)return fail('Member tidak ditemukan atau tidak ditangani Admin ini.',404,'MEMBER_NOT_FOUND_OR_NOT_ASSIGNED');
      if(target.status!==status){
        const now=new Date().toISOString();
        const actorEpoch=Number(user.sessionAuthEpoch);
        const update=env.DB.prepare(`UPDATE users SET status=?,auth_epoch=auth_epoch+1,updated_at=? WHERE id=? AND role='user' AND status=?
          AND EXISTS(SELECT 1 FROM admin_user_assignments a WHERE a.user_id=users.id AND a.admin_id=? AND a.status='ACTIVE')
          AND EXISTS(SELECT 1 FROM users actor WHERE actor.id=? AND actor.role='admin' AND actor.status='ACTIVE' AND actor.auth_epoch=?)`).bind(status,now,targetId,target.status,user.id,user.id,actorEpoch);
        const results=await env.DB.batch([update,auditStatement(env,user,status==='FROZEN'?'USER_FROZEN':'USER_UNFROZEN','USER',targetId,{previousStatus:target.status,status},request,true),env.DB.prepare('DELETE FROM sessions WHERE user_id=? AND changes()=1').bind(targetId)]);
        if(Number(results?.[0]?.meta?.changes||0)!==1){
          if(!(await currentSessionActorIsActive(env,user)))return staleSessionGenerationReply();
          return fail('Status akun berubah atau Member tidak lagi ditangani Admin ini.',409,'USER_STATUS_CHANGED');
        }
      }
      return json({ok:true,status,changed:target.status!==status});
    }
    if (path === '/api/admin/invites' && method === 'GET') {
      requireRole(user, ['admin']);
      const rows = await env.DB.prepare('SELECT id,is_active,use_count,created_at,last_used_at FROM invite_codes ORDER BY created_at DESC LIMIT 100').all();
      return json({ ok: true, invites: rows.results || [], allowedCodes: INVITE_CODE_WHITELIST, invitationManagementLocked: true, registrationUsesInvites: false });
    }
    if (path === '/api/admin/invites' && method === 'POST') {
      requireRole(user, ['admin']);
      return fail('Kode undangan sudah tidak digunakan untuk pendaftaran. Riwayat lama hanya tersedia untuk audit.', 403, 'INVITATION_WHITELIST_LOCKED');
    }
    if(path==='/api/owner/admins'&&method==='GET'){
      requireRole(user,['owner']);
      const rows=await env.DB.prepare("SELECT id,display_name,status,created_at,email FROM users WHERE role='admin' ORDER BY created_at DESC").all();
      return json({ok:true,admins:rows.results||[]});
    }
    if(path==='/api/owner/admins'&&method==='POST'){
      requireRole(user,['owner']);
      const body=await readJson(request);
      const username=String(body.username||'').trim();
      const password=String(body.password||'');
      if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username))return fail('ID Admin harus 3–40 karakter dan hanya berisi huruf, angka, titik, garis bawah, atau tanda hubung.',400,'INVALID_ADMIN_ID');
      if(password.length<10||password.length>128)return fail('Password Admin harus 10–128 karakter.',400,'INVALID_ADMIN_PASSWORD');
      const fingerprint=await digest('managed-admin:'+username.toLowerCase());
      const email='managed-admin-'+fingerprint.replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,24)+'@internal.biner.invalid';
      const existing=await env.DB.prepare('SELECT id FROM users WHERE email=? LIMIT 1').bind(email).first();
      if(existing)return fail('ID Admin sudah pernah digunakan.',409,'ADMIN_ID_EXISTS');
      const id=uuid(),passwordHash=await hashPassword(password),now=new Date().toISOString();
      const ownerActorPredicate=currentOwnerActorPredicate('owner_actor');
      const ownerActorBindings=currentOwnerActorBindings(user);
      const results=await env.DB.batch([
        env.DB.prepare(`INSERT INTO users(id,email,display_name,password_hash,role,status,created_at,updated_at)
          SELECT ?,?,?,?,'admin','ACTIVE',?,?
          WHERE EXISTS (SELECT 1 FROM users owner_actor WHERE ${ownerActorPredicate})
          ON CONFLICT(email) DO NOTHING`).bind(id,email,username,passwordHash,now,now,...ownerActorBindings),
        auditStatement(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT',id,{username},request,true)
      ]);
      if(Number(results[0]?.meta?.changes||0)!==1){
        if(!(await currentOwnerActorIsActive(env,user)))return staleSessionGenerationReply();
        return fail('ID Admin sudah pernah digunakan.',409,'ADMIN_ID_EXISTS');
      }
      if(Number(results[1]?.meta?.changes||0)!==1)throw new Error('Admin creation audit was not committed.');
      return json({ok:true,admin:{id,username,status:'ACTIVE',createdAt:now}},201);
    }
    const ownerAdminStatus=path.match(/^\/api\/owner\/admins\/([0-9a-f-]+)\/status$/i);
    if(ownerAdminStatus&&method==='POST'){
      requireRole(user,['owner']);
      const id=ownerAdminStatus[1];
      const body=await readJson(request);
      const status=String(body.status||'').toUpperCase();
      if(!/^[0-9a-f-]{36}$/i.test(id)||status!=='FROZEN')return fail('Status Admin tidak valid.',400,'INVALID_ADMIN_STATUS');
      const target=await env.DB.prepare("SELECT id,display_name,status,role FROM users WHERE id=? AND role='admin' LIMIT 1").bind(id).first();
      if(!target)return fail('Akun Admin tidak ditemukan.',404,'ADMIN_NOT_FOUND');
      if(target.status==='CLOSED')return fail('Akun Admin sudah dinonaktifkan permanen.',409,'ADMIN_CLOSED');
      if(target.status===status)return json({ok:true,admin:{id:target.id,status},changed:false});
      const now=new Date().toISOString();
      const ownerActorPredicate=currentOwnerActorPredicate('owner_actor');
      const ownerActorBindings=currentOwnerActorBindings(user);
      if(status==='FROZEN'){
        const results=await env.DB.batch([
          env.DB.prepare(`UPDATE users SET status='FROZEN',auth_epoch=auth_epoch+1,updated_at=? WHERE id=? AND role='admin' AND status='ACTIVE' AND (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE')>1
            AND EXISTS (SELECT 1 FROM users owner_actor WHERE ${ownerActorPredicate})`).bind(now,id,...ownerActorBindings),
          auditStatement(env,user,'ADMIN_FROZEN','CONTROL_ACCOUNT',id,{username:target.display_name,previousStatus:target.status,status:'FROZEN'},request,true),
          env.DB.prepare('DELETE FROM sessions WHERE user_id=? AND changes()=1').bind(id)
        ]);
        if(Number(results[0]?.meta?.changes||0)!==1){
          if(!(await currentOwnerActorIsActive(env,user)))return staleSessionGenerationReply();
          return fail('Minimal satu akun Admin aktif harus dipertahankan.',409,'LAST_ACTIVE_ADMIN');
        }
      }
      return json({ok:true,admin:{id:target.id,status},changed:true});
    }
    const ownerAdminDelete=path.match(/^\/api\/owner\/admins\/([0-9a-f-]+)$/i);
    if(ownerAdminDelete&&method==='DELETE'){
      requireRole(user,['owner']);
      const target=await env.DB.prepare("SELECT id,display_name,status,role FROM users WHERE id=? LIMIT 1").bind(ownerAdminDelete[1]).first();
      if(!target||target.role!=='admin')return fail('Akun Admin tidak ditemukan.',404,'ADMIN_NOT_FOUND');
      if(target.status==='CLOSED')return fail('Akun Admin sudah dinonaktifkan.',409,'ADMIN_ALREADY_DISABLED');
      const now=new Date().toISOString();
      const ownerActorPredicate=currentOwnerActorPredicate('owner_actor');
      const ownerActorBindings=currentOwnerActorBindings(user);
      const close=env.DB.prepare(`UPDATE users SET status='CLOSED',auth_epoch=auth_epoch+1,updated_at=?
        WHERE id=? AND role='admin' AND status=?
          AND EXISTS(SELECT 1 FROM users owner_actor WHERE ${ownerActorPredicate})`).bind(now,target.id,target.status,...ownerActorBindings);
      const closeAudit=auditStatement(env,user,'ADMIN_DISABLED','CONTROL_ACCOUNT',target.id,
        {username:target.display_name,previousStatus:target.status,status:'CLOSED'},request,true);
      const releaseAssignments=env.DB.prepare(`UPDATE admin_user_assignments
        SET status='RELEASED',released_at=?,release_reason='ADMIN_DISABLED',released_by_role='owner',released_by_id=?
        WHERE admin_id=? AND status='ACTIVE'
          AND EXISTS(SELECT 1 FROM users owner_actor WHERE ${ownerActorPredicate})
          AND EXISTS(SELECT 1 FROM users disabled_admin WHERE disabled_admin.id=? AND disabled_admin.role='admin' AND disabled_admin.status='CLOSED')`)
        .bind(now,user.id,target.id,...ownerActorBindings,target.id);
      const assignmentAudit=env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT lower(hex(randomblob(16))),?,'ADMIN_MEMBER_ASSIGNMENT_RELEASED','USER',user_id,
          json_object('adminId',?,'reason','ADMIN_DISABLED')
        FROM admin_user_assignments
        WHERE admin_id=? AND status='RELEASED' AND released_at=? AND released_by_id=? AND changes()>0`)
        .bind(user.id,target.id,target.id,now,user.id);
      const clearSessions=env.DB.prepare(`DELETE FROM sessions WHERE user_id=?
        AND EXISTS(SELECT 1 FROM users disabled_admin WHERE disabled_admin.id=? AND disabled_admin.role='admin' AND disabled_admin.status='CLOSED')`)
        .bind(target.id,target.id);
      const results=await env.DB.batch([close,closeAudit,releaseAssignments,assignmentAudit,clearSessions]);
      if(Number(results?.[0]?.meta?.changes||0)!==1){
        if(!(await currentOwnerActorIsActive(env,user)))return staleSessionGenerationReply();
        return fail('Status Admin berubah; muat ulang daftar Admin.',409,'ADMIN_STATUS_CHANGED');
      }
      return json({ok:true,admin:{id:target.id,status:'CLOSED'},releasedAssignments:Number(results?.[2]?.meta?.changes||0)>0});
    }
    if(path==='/api/owner/system'&&method==='GET'){requireRole(user,['owner']);const x=await env.DB.prepare('SELECT is_paused,reason,updated_by,updated_at FROM system_control WHERE singleton_id=1').first();return json({ok:true,system:{paused:Number(x?.is_paused||0)===1,reason:x?.reason||'',updatedBy:x?.updated_by||null,updatedAt:x?.updated_at||null}});}
    if(path==='/api/owner/system'&&method==='POST'){
      requireRole(user,['owner']);
      const body=await readJson(request);
      const paused=body.paused===true||String(body.paused||'').toLowerCase()==='true';
      const reason=String(body.reason||'').trim().slice(0,180);
      if(paused&&reason.length<5)return fail('Alasan pause minimal 5 karakter.',400,'PAUSE_REASON_REQUIRED');
      const now=new Date().toISOString();
      const old=await env.DB.prepare('SELECT is_paused FROM system_control WHERE singleton_id=1').first();
      const ownerActorPredicate=currentOwnerActorPredicate('owner_actor');
      const ownerActorBindings=currentOwnerActorBindings(user);
      const update=env.DB.prepare(`UPDATE system_control SET is_paused=?,reason=?,updated_by=?,updated_at=?
        WHERE singleton_id=1 AND EXISTS (SELECT 1 FROM users owner_actor WHERE ${ownerActorPredicate})`)
        .bind(paused?1:0,paused?reason:'',user.id,now,...ownerActorBindings);
      const auditWrite=auditStatement(env,user,paused?'SYSTEM_PAUSED':'SYSTEM_RESUMED','SYSTEM','1',
        {previousPaused:Number(old?.is_paused||0)===1,paused,reason:paused?reason:''},request,true);
      const results=await env.DB.batch([update,auditWrite]);
      if(Number(results[0]?.meta?.changes||0)!==1){
        if(!(await currentOwnerActorIsActive(env,user)))return staleSessionGenerationReply();
        return fail('Kontrol sistem tidak tersedia.',503,'SYSTEM_CONTROL_UNAVAILABLE');
      }
      if(Number(results[1]?.meta?.changes||0)!==1)throw new Error('System control audit was not committed.');
      return json({ok:true,system:{paused,reason:paused?reason:'',updatedBy:user.id,updatedAt:now}});
    }
    if(path==='/api/admin/audit'&&method==='GET'){requireRole(user,['admin']);const logs=await env.DB.prepare("SELECT a.*,COALESCE(u.phone,u.display_name) AS actor_email FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_user_id WHERE a.actor_user_id=? OR (a.entity_type='USER' AND EXISTS (SELECT 1 FROM admin_user_assignments assigned WHERE assigned.user_id=a.entity_id AND assigned.admin_id=? AND assigned.status='ACTIVE')) ORDER BY a.created_at DESC LIMIT 200").bind(user.id,user.id).all();return json({ok:true,logs:logs.results||[]});}

    if(path==='/api/owner/transactions'&&method==='GET'){
      requireRole(user,['owner']);
      const type=String(url.searchParams.get('type')||'all').toLowerCase();
      if(!['all','deposit','withdrawal'].includes(type))return fail('Jenis transaksi tidak valid.',400,'INVALID_TRANSACTION_TYPE');
      const from=String(url.searchParams.get('from')||''),to=String(url.searchParams.get('to')||'');
      const validDate=value=>!value||(/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value+'T00:00:00Z')));
      if(!validDate(from)||!validDate(to)||(from&&to&&from>to))return fail('Rentang tanggal tidak valid.',400,'INVALID_DATE_RANGE');
      const page=Math.max(1,Math.min(10000,Number.parseInt(url.searchParams.get('page')||'1',10)||1));
      const limit=Math.max(1,Math.min(50,Number.parseInt(url.searchParams.get('limit')||'25',10)||25));
      const offset=(page-1)*limit;
      const dateClause=alias=>` AND (?='' OR date(${alias}.reviewed_at)>=date(?)) AND (?='' OR date(${alias}.reviewed_at)<=date(?))`;
      const filters=[from,from,to,to],selects=[];
      const selectDeposit=`SELECT d.id,'DEPOSIT' AS kind,d.asset,d.amount_units,d.status,d.created_at,d.reviewed_at AS approved_at,
        u.id AS user_id,u.display_name AS user_name,u.email AS user_email,d.reviewed_by AS admin_id,admin.display_name AS admin_name,
        (SELECT json_extract(al.metadata_json,'$.request.ip') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.user_id AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at ASC LIMIT 1) AS user_ip,
        (SELECT json_extract(al.metadata_json,'$.request.city') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.user_id AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at ASC LIMIT 1) AS user_city,
        (SELECT json_extract(al.metadata_json,'$.request.region') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.user_id AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at ASC LIMIT 1) AS user_region,
        (SELECT json_extract(al.metadata_json,'$.request.country') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.user_id AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at ASC LIMIT 1) AS user_country,
        (SELECT json_extract(al.metadata_json,'$.request.ip') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.reviewed_by AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at DESC LIMIT 1) AS admin_ip,
        (SELECT json_extract(al.metadata_json,'$.request.city') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.reviewed_by AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at DESC LIMIT 1) AS admin_city,
        (SELECT json_extract(al.metadata_json,'$.request.region') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.reviewed_by AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at DESC LIMIT 1) AS admin_region,
        (SELECT json_extract(al.metadata_json,'$.request.country') FROM audit_logs al WHERE al.entity_id=d.id AND al.actor_user_id=d.reviewed_by AND al.action LIKE '%DEPOSIT%' ORDER BY al.created_at DESC LIMIT 1) AS admin_country,
        CASE WHEN d.proof_data_url IS NOT NULL AND d.proof_data_url<>'' THEN 1 ELSE 0 END AS proof_available
        FROM deposit_requests d LEFT JOIN users u ON u.id=d.user_id LEFT JOIN users admin ON admin.id=d.reviewed_by
        WHERE d.status='APPROVED' ${dateClause('d')}`;
      const selectWithdrawal=`SELECT w.id,'WITHDRAWAL' AS kind,w.asset,w.amount_units,w.status,w.created_at,w.reviewed_at AS approved_at,
        u.id AS user_id,u.display_name AS user_name,u.email AS user_email,w.reviewed_by AS admin_id,admin.display_name AS admin_name,
        (SELECT json_extract(al.metadata_json,'$.request.ip') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.user_id AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at ASC LIMIT 1) AS user_ip,
        (SELECT json_extract(al.metadata_json,'$.request.city') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.user_id AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at ASC LIMIT 1) AS user_city,
        (SELECT json_extract(al.metadata_json,'$.request.region') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.user_id AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at ASC LIMIT 1) AS user_region,
        (SELECT json_extract(al.metadata_json,'$.request.country') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.user_id AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at ASC LIMIT 1) AS user_country,
        (SELECT json_extract(al.metadata_json,'$.request.ip') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.reviewed_by AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at DESC LIMIT 1) AS admin_ip,
        (SELECT json_extract(al.metadata_json,'$.request.city') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.reviewed_by AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at DESC LIMIT 1) AS admin_city,
        (SELECT json_extract(al.metadata_json,'$.request.region') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.reviewed_by AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at DESC LIMIT 1) AS admin_region,
        (SELECT json_extract(al.metadata_json,'$.request.country') FROM audit_logs al WHERE al.entity_id=w.id AND al.actor_user_id=w.reviewed_by AND al.action LIKE '%WITHDRAW%' ORDER BY al.created_at DESC LIMIT 1) AS admin_country,
        CASE WHEN w.payout_proof_data_url IS NOT NULL AND w.payout_proof_data_url<>'' THEN 1 ELSE 0 END AS proof_available
        FROM withdrawal_requests w LEFT JOIN users u ON u.id=w.user_id LEFT JOIN users admin ON admin.id=w.reviewed_by
        WHERE w.status='APPROVED' ${dateClause('w')}`;
      if(type==='all'||type==='deposit')selects.push(selectDeposit);
      if(type==='all'||type==='withdrawal')selects.push(selectWithdrawal);
      const [itemsResult,depositCount,withdrawalCount,depositSummary,withdrawalSummary]=await Promise.all([
        env.DB.prepare(selects.join(' UNION ALL ')+' ORDER BY approved_at DESC LIMIT ? OFFSET ?').bind(...filters,...(type==='all'?filters:[]),limit,offset).all(),
        type==='withdrawal'?Promise.resolve({results:[{count:0}]}):env.DB.prepare("SELECT COUNT(*) AS count FROM deposit_requests d WHERE d.status='APPROVED'"+dateClause('d')).bind(...filters).all(),
        type==='deposit'?Promise.resolve({results:[{count:0}]}):env.DB.prepare("SELECT COUNT(*) AS count FROM withdrawal_requests w WHERE w.status='APPROVED'"+dateClause('w')).bind(...filters).all(),
        env.DB.prepare("SELECT asset,COUNT(*) AS count,SUM(amount_units) AS total_units FROM deposit_requests WHERE status='APPROVED' GROUP BY asset ORDER BY asset").all(),
        env.DB.prepare("SELECT asset,COUNT(*) AS count,SUM(amount_units) AS total_units FROM withdrawal_requests WHERE status='APPROVED' GROUP BY asset ORDER BY asset").all()
      ]);
      const totalCount=Number(depositCount.results?.[0]?.count||0)+Number(withdrawalCount.results?.[0]?.count||0);
      return json({ok:true,items:(itemsResult.results||[]).map(row=>({...row,proof_available:Number(row.proof_available)===1})),page,limit,total_count:totalCount,summary:{deposits:depositSummary.results||[],withdrawals:withdrawalSummary.results||[]},privacy:{ipLocation:'TIDAK TERSEDIA ketika audit historis tidak memiliki metadata request saat pengajuan/approval',locationPrecision:'Perkiraan berdasarkan metadata IP; bukan GPS'}});
    }
    const ownerTransactionProof=path.match(/^\/api\/owner\/transactions\/([0-9a-f-]{36})\/proof$/i);
    if(ownerTransactionProof&&method==='GET'){
      requireRole(user,['owner']);
      const type=String(url.searchParams.get('type')||'').toUpperCase();
      if(!['DEPOSIT','WITHDRAWAL'].includes(type))return fail('Jenis transaksi tidak valid.',400,'INVALID_TRANSACTION_TYPE');
      const row=type==='DEPOSIT'
        ?await env.DB.prepare("SELECT proof_data_url AS proof FROM deposit_requests WHERE id=? AND status='APPROVED'").bind(ownerTransactionProof[1]).first()
        :await env.DB.prepare("SELECT payout_proof_data_url AS proof FROM withdrawal_requests WHERE id=? AND status='APPROVED'").bind(ownerTransactionProof[1]).first();
      const proof=String(row?.proof||'');
      if(!proof)return fail('Bukti transaksi yang disetujui tidak tersedia.',404,'TRANSACTION_PROOF_NOT_FOUND');
      if(proof.length>8_000_000||!/^data:image\/(?:jpeg|png|webp|gif|avif);base64,/i.test(proof))return fail('Format bukti transaksi tidak valid.',415,'TRANSACTION_PROOF_INVALID');
      await audit(env,user,'OWNER_TRANSACTION_PROOF_VIEWED','LEGACY_TRANSACTION',ownerTransactionProof[1],{type},request);
      return json({ok:true,proofDataUrl:proof,type});
    }
    if(path==='/api/owner/wallet-reconciliation'&&method==='GET'){
      requireRole(user,['owner']);
      const rows=await env.DB.prepare(`SELECT w.asset,COUNT(*) AS wallet_accounts,
        COALESCE(SUM(w.available_units),0) AS available_units,COALESCE(SUM(w.locked_units),0) AS locked_units,
        COALESCE(l.available_delta,0) AS ledger_available_delta,COALESCE(l.locked_delta,0) AS ledger_locked_delta,
        CASE WHEN COALESCE(SUM(w.available_units),0)=COALESCE(l.available_delta,0)
          AND COALESCE(SUM(w.locked_units),0)=COALESCE(l.locked_delta,0) THEN 'MATCH' ELSE 'MISMATCH' END AS status
        FROM wallets w LEFT JOIN (SELECT asset,SUM(available_delta) AS available_delta,SUM(locked_delta) AS locked_delta FROM ledger GROUP BY asset) l ON l.asset=w.asset
        GROUP BY w.asset,l.available_delta,l.locked_delta ORDER BY w.asset`).all();
      return json({ok:true,assets:rows.results||[],readOnly:true});
    }
    if (path === '/api/owner/audit' && method === 'GET') {
      requireRole(user, ['owner']);
      const rows = await env.DB.prepare(`SELECT a.*,COALESCE(u.phone,u.display_name) AS actor_email FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_user_id ORDER BY a.created_at DESC LIMIT 300`).all();
      return json({ ok: true, logs: rows.results || [] });
    }
    return fail('Endpoint admin tidak ditemukan.', 404, 'NOT_FOUND');
  }

  return fail('Endpoint tidak ditemukan.', 404, 'NOT_FOUND');
}

export default {
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(settleDueRounds(env).catch(error => {
      console.error('BINER Koin scheduled recovery failure', error?.stack || error);
    }));
  },
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) return await routeApi(request, env, ctx);
      if (url.pathname === '/favicon.svg') return Response.redirect(new URL('/brand/biner-favicon.webp', url), 301);
      if (url.pathname === '/manifest.webmanifest') return response(MANIFEST, 200, { 'Content-Type': 'application/manifest+json' });
      const staticAsset = STATIC_ASSETS_BRAND[url.pathname] || STATIC_ASSETS_CORE[url.pathname] || STATIC_ASSETS_EXTRA[url.pathname];
      if (staticAsset) {
        const binary = atob(staticAsset.data);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return response(bytes, 200, { 'Content-Type': staticAsset.type, 'Cache-Control': 'public, max-age=86400' });
      }
      const pagePath=url.pathname.replace(/\/+$/,'')||'/';
      const legalKind = pagePath === '/privacy' || pagePath === '/privacy-policy' ? 'privacy' :
        pagePath === '/terms' || pagePath === '/terms-of-service' ? 'terms' : null;
      // Public legal pages use no-store so mobile layout updates are not held by the browser cache.
      if (legalKind) return response(renderLegalPage(legalKind), 200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
      });

      const mouPage = pagePath.match(/^\/mou\/([0-9a-f-]{36})$/i);
      if (mouPage) return response('Halaman MOU telah dihentikan.', 410, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
      const pageControl=await env.DB.prepare('SELECT is_paused FROM system_control WHERE singleton_id=1').first();
      if(Number(pageControl?.is_paused||0)===1&&pagePath!=='/owner')return response('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title></title><style>html,body{margin:0;width:100%;height:100%;background:#fff}</style></head><body></body></html>',200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
      if (pagePath === '/' || pagePath === '/index.html' || pagePath === '/admin' || pagePath === '/owner' || pagePath === '/admin/login' || pagePath === '/owner/login') {
        return response(APP_HTML, 200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Content-Security-Policy': "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
        });
      }
      return fail('Halaman tidak ditemukan.', 404, 'NOT_FOUND');
    } catch (error) {
      const status = Number(error?.status) || 500;
      if (status >= 500) console.error('Biner request failure', error?.stack || error);
      return fail(status >= 500 ? 'Terjadi kesalahan server.' : error.message || 'Permintaan gagal.', status, error?.code || 'REQUEST_FAILED');
    }
  }
};

const MANIFEST = JSON.stringify({ name: 'Biner', short_name: 'BINER', start_url: '/', display: 'standalone', background_color: '#0a1020', theme_color: '#0a1020', icons: [{ src: '/brand/biner-favicon.webp', sizes: '96x96', type: 'image/webp', purpose: 'any' }] });
