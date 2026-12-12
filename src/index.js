import { APP_HTML } from './ui.js';
import { renderLegalPage } from './legal-pages.js';
import { MOU_TEMPLATE_HTML, MOU_TEMPLATE_CLIENT_SCRIPT } from './mou-template.js';
import { getLiveMarketSnapshot, getLiveTradeMarketData } from './market-data.js';
import { isTradeQuoteWithinTolerance } from './trade-quote.js';
import { STATIC_ASSETS_CORE } from './static-assets-core.js';
import { STATIC_ASSETS_EXTRA } from './static-assets-extra.js';
import { STATIC_ASSETS_BRAND } from './static-assets-brand.js';

const ASSETS = ['USDT', 'IDR', 'BTC', 'ETH', 'HT', 'TEST'];
const LEVERAGE_OPTIONS = Object.freeze([5, 10, 20, 40, 80, 160]);
const INVITE_CODE_WHITELIST = Object.freeze(['ibiner', 'binerlive']);
const SHARIA_EXCHANGE_RATES_IDR = Object.freeze({ HT: 13000 });
const UNIT = 100000000;
const MAX_UNITS = 1000000000000000;
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const PASSWORD_HASH_ITERATIONS = 100000;
let usdtIdrCache = null;
let googleOidcConfigCache = null;
let googleJwksCache = null;
async function getLiveUsdtIdrRate() {
  const now = Date.now();
  const previous = usdtIdrCache;
  if (previous && now - previous.cachedAt < 60000) return previous.data;
  const validRate = value => Number.isFinite(Number(value)) && Number(value) >= 10000 && Number(value) <= 30000;
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      headers: { 'Accept': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('ExchangeRate-API HTTP ' + response.status);
    const payload = await response.json();
    if (payload.result !== 'success' || !validRate(payload.rates && payload.rates.IDR)) throw new Error('Kurs USD/IDR tidak valid.');
    const data = { rate: Number(payload.rates.IDR), source: 'ExchangeRate-API', updatedAt: payload.time_last_update_utc || new Date().toISOString() };
    usdtIdrCache = { cachedAt: Date.now(), data };
    return data;
  } catch (primaryError) {
    try {
      const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=idr', {
        headers: { 'Accept': 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(5000)
      });
      if (!response.ok) throw new Error('CoinGecko HTTP ' + response.status);
      const payload = await response.json();
      if (!validRate(payload && payload.tether && payload.tether.idr)) throw new Error('Kurs Tether/IDR tidak valid.');
      const data = { rate: Number(payload.tether.idr), source: 'CoinGecko', updatedAt: new Date().toISOString() };
      usdtIdrCache = { cachedAt: Date.now(), data };
      return data;
    } catch (fallbackError) {
      if (previous && now - previous.cachedAt < 600000) return previous.data;
      throw Object.assign(new Error('Kurs USDT/IDR live tidak tersedia. Coba kembali saat penyedia kurs pulih.'), {
        status: 503, code: 'EXCHANGE_RATE_UNAVAILABLE', cause: fallbackError || primaryError
      });
    }
  }
}
const INTEGRATION_STATUS = Object.freeze({
  marketData: 'LIVE_TICKER_WITH_STALE_CACHE_NO_SAMPLE_QUOTES',
  brokerExecution: 'NOT_CONFIGURED',
  depositProvider: 'NOT_CONFIGURED',
  payoutProvider: 'NOT_CONFIGURED',
  custody: 'NOT_CONFIGURED'
});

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
function fail(message, status = 400, code = 'BAD_REQUEST', headers = {}) {
  return json({ ok: false, error: { code, message } }, status, headers);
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
function isValidDepositProof(value) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(String(value || ''));
  if (!match) return false;
  let binary;
  try { binary = atob(match[2]); } catch { return false; }
  if (!binary.length || binary.length > 1350000) return false;
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  if (match[1] === 'jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (match[1] === 'png') return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  return bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
}
function mouEscapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
function mouReplaceLegacyValue(html, className, oldValue, replacement) {
  const exact = '<span class="' + className + '">' + mouEscapeHtml(oldValue || '') + '</span>';
  if (html.includes(exact)) return html.replace(exact, replacement);
  const pattern = new RegExp('<span class="' + className + '">[\\s\\S]*?<\\/span>');
  return html.replace(pattern, replacement);
}
function mouPrepareSigningBody(body, document) {
  let html = String(body || '');
  if (html.includes('id="mouInvestorName"')) return html;
  const input = (id, name, className, type, attrs, placeholder) =>
    '<input class="mou-member-field ' + className + '" type="' + type + '" id="' + id + '" name="' + name + '" ' + attrs + ' required placeholder="' + placeholder + '">';
  html = mouReplaceLegacyValue(html, 'identity-value-hero', document.investor_full_name,
    input('mouInvestorName','investorName','identity-value-hero','text','maxlength="120" autocomplete="name" value=""','Isi nama lengkap Anda'));
  html = mouReplaceLegacyValue(html, 'identity-value-serif', document.investor_phone,
    input('mouInvestorPhone','investorPhone','identity-value-serif','tel','inputmode="tel" maxlength="24" autocomplete="tel" value=""','08xxxxxxxxxx'));
  html = mouReplaceLegacyValue(html, 'identity-value-serif', document.tenor,
    input('mouTenor','tenor','identity-value-serif','number','min="1" max="36500" step="1" inputmode="numeric" value=""','Jumlah hari kalender'));
  const addressField = '<textarea class="mou-member-field identity-value-serif" id="mouInvestorAddress" name="investorAddress" maxlength="500" rows="3" autocomplete="street-address" required placeholder="Isi alamat domisili lengkap"></textarea>';
  html = mouReplaceLegacyValue(html, 'identity-value-serif', document.investor_address, addressField);
  html = mouReplaceLegacyValue(html, 'identity-value-gold', document.investment_amount,
    input('mouInvestmentAmount','investmentAmount','identity-value-gold','text','inputmode="numeric" maxlength="40" value=""','Contoh: 100000000'));
  const oldAmount = '<span class="highlight-amount">' + mouEscapeHtml(document.investment_amount || '') + '</span>';
  if (html.includes(oldAmount)) html = html.replace(oldAmount, '<span class="highlight-amount" data-mou-mirror="investmentAmount">Diisi oleh penerima link</span>');
  const oldTenor = 'letter-spacing: 1px;">' + mouEscapeHtml(document.tenor || '') + '</strong>';
  if (html.includes(oldTenor)) html = html.replace(oldTenor, 'letter-spacing: 1px;"><span data-mou-mirror="tenor">Diisi oleh penerima link</span></strong>');
  const oldName = '<div class="sig-name">' + mouEscapeHtml(document.investor_full_name || '') + '</div>';
  if (html.includes(oldName)) html = html.replace(oldName, '<div class="sig-name"><span data-mou-mirror="investorName">Nama penerima link</span></div>');
  return html;
}
function mouFinalizeBody(body, values, previousDocument) {
  let html = String(body || '');
  const spans = {
    investorName: ['mouInvestorName','identity-value-hero',previousDocument.investor_full_name],
    investorPhone: ['mouInvestorPhone','identity-value-serif',previousDocument.investor_phone],
    tenor: ['mouTenor','identity-value-serif',previousDocument.tenor],
    investorAddress: ['mouInvestorAddress','identity-value-serif',previousDocument.investor_address],
    investmentAmount: ['mouInvestmentAmount','identity-value-gold',previousDocument.investment_amount]
  };
  for (const [key, [id, className, oldValue]] of Object.entries(spans)) {
    const value = mouEscapeHtml(values[key]);
    const span = '<span class="' + className + '">' + value + '</span>';
    const inputPattern = new RegExp('<input\\b(?=[^>]*\\bid="' + id + '")[^>]*>', 'i');
    const textareaPattern = new RegExp('<textarea\\b(?=[^>]*\\bid="' + id + '")[^>]*>[\\s\\S]*?<\\/textarea>', 'i');
    if (inputPattern.test(html)) html = html.replace(inputPattern, span);
    else if (textareaPattern.test(html)) html = html.replace(textareaPattern, span);
    else html = mouReplaceLegacyValue(html, className, oldValue, span);
  }
  for (const [key, value] of Object.entries(values)) {
    const pattern = new RegExp('(<[^>]*data-mou-mirror="' + key + '"[^>]*>)[\\s\\S]*?(<\\/[^>]+>)', 'g');
    const escaped = mouEscapeHtml(value);
    html = html.replace(pattern, (all, open, close) => open + escaped + close);
  }
  const placeholders = {
    INVESTOR_NAME: values.investorName,
    INVESTOR_PHONE: values.investorPhone,
    INVESTOR_ADDRESS: values.investorAddress,
    INVESTMENT_AMOUNT: values.investmentAmount,
    TENOR: values.tenor
  };
  html = html.replace(/\{\{([A-Z_]+)\}\}/g, (all, key) => Object.prototype.hasOwnProperty.call(placeholders, key) ? mouEscapeHtml(placeholders[key]) : all);
  return html;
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
function parseUnits(value) {
  const text = String(value ?? '').trim().replace(',', '.');
  if (!/^(?:0|[1-9]\d{0,11})(?:\.\d{1,8})?$/.test(text)) throw Object.assign(new Error('Nominal tidak valid. Maksimal 8 angka desimal.'), { status: 400 });
  const [whole, fraction = ''] = text.split('.');
  const units = Number(whole) * UNIT + Number((fraction + '00000000').slice(0, 8));
  if (!Number.isSafeInteger(units) || units <= 0 || units > MAX_UNITS) throw Object.assign(new Error('Nominal berada di luar batas yang diizinkan.'), { status: 400 });
  return units;
}
function formatUnits(units) {
  const value = Number(units || 0) / UNIT;
  return Number.isFinite(value) ? value : 0;
}
function parseAssetUnits(value, asset) {
  if (asset === 'IDR') {
    const text = String(value ?? '').trim();
    if (!/^[1-9]\d{0,11}$/.test(text)) throw Object.assign(new Error('Nominal IDR harus rupiah bulat tanpa desimal.'), { status: 400 });
    const units = Number(text);
    if (!Number.isSafeInteger(units) || units > 999999999999) throw Object.assign(new Error('Nominal IDR berada di luar batas.'), { status: 400 });
    return units;
  }
  const decimals = ({ USDT: 2, BTC: 8, ETH: 6, HT: 4, TEST: 4 })[asset];
  if (!Number.isInteger(decimals)) throw Object.assign(new Error('Aset tidak tersedia untuk wallet.'), { status: 400 });
  const text = String(value ?? '').trim().replace(',', '.');
  const pieces = text.split('.');
  if (!/^(?:0|[1-9][0-9]{0,11})(?:\.[0-9]+)?$/.test(text) || (pieces[1] || '').length > decimals) {
    throw Object.assign(new Error('Nominal aset tidak valid.'), { status: 400 });
  }
  const [whole, fraction = ''] = pieces;
  const units = Number(whole) * UNIT + Number((fraction + '00000000').slice(0, 8));
  if (!Number.isSafeInteger(units) || units <= 0 || units > MAX_UNITS) throw Object.assign(new Error('Nominal aset berada di luar batas.'), { status: 400 });
  return units;
}
function formatAssetUnits(asset, units) {
  return asset === 'IDR' ? Number(units || 0) : formatUnits(units);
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
  const token = parseCookie(request, cookieName);
  if (!token) return null;
  const tokenHash = await digest(token);
  return await env.DB.prepare(`SELECT u.id,
    CASE WHEN ai.email IS NOT NULL THEN ai.email
         WHEN u.email NOT LIKE '%@internal.biner.invalid' THEN u.email
         ELSE COALESCE(u.phone,u.display_name) END AS email,
    u.phone, u.display_name, u.role, u.status, u.created_at, u.bank, u.account_number, u.account_name, u.is_verified
    FROM sessions s JOIN users u ON u.id=s.user_id
    LEFT JOIN auth_identities ai ON ai.user_id=u.id AND ai.provider='google'
    WHERE s.token_hash=? AND s.expires_at > ? AND u.status='ACTIVE' LIMIT 1`)
    .bind(tokenHash, new Date().toISOString()).first();
}
async function requireUser(request, env, cookieName = 'biner_session') {
  const user = await currentUser(request, env, cookieName);
  if (!user) throw Object.assign(new Error('Sesi berakhir. Silakan login kembali.'), { status: 401, code: 'UNAUTHENTICATED' });
  return user;
}
function requireRole(user, roles = ['admin', 'owner']) {
  if (!roles.includes(user.role)) throw Object.assign(new Error('Akses tidak diizinkan.'), { status: 403, code: 'FORBIDDEN' });
}
function auditRequestContext(request){if(!request)return {};const cf=request.cf||{};return {ip:request.headers.get('CF-Connecting-IP')||null,city:cf.city||null,region:cf.region||null,country:cf.country||null,timezone:cf.timezone||null,userAgent:String(request.headers.get('User-Agent')||'').slice(0,240)};}
async function audit(env,actor,action,entityType,entityId,metadata={},request=null){const details={...metadata,request:auditRequestContext(request)};await env.DB.prepare('INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES (?,?,?,?,?,?)').bind(uuid(),actor?.id||null,action,entityType,entityId||null,JSON.stringify(details)).run();}
async function marketData() {
  return getLiveMarketSnapshot();
}
function marketPrice(market, asset) {
  if (asset === 'USDT') return 1;
  if (asset === 'IDR') return 0;
  const rows = Array.isArray(market && market.markets) ? market.markets : [];
  const row = rows.find(item => item.base === asset);
  const price = Number(row && row.price);
  return Number.isFinite(price) && price > 0 ? price : 0;
}
async function getLiveAssetRateIdr(asset) {
  const symbol = String(asset || '').trim().toUpperCase();
  if (symbol === 'USDT') return await getLiveUsdtIdrRate();
  if (symbol === 'HT') {
    const usdtRate = await getLiveUsdtIdrRate();
    return { rate: SHARIA_EXCHANGE_RATES_IDR.HT, priceUsdt: SHARIA_EXCHANGE_RATES_IDR.HT / usdtRate.rate, source: 'ShariaEarn reference rate', updatedAt: usdtRate.updatedAt };
  }
  if (symbol === 'TEST') throw Object.assign(new Error('Kurs TEST tidak tersedia pada daftar pasar acuan. Penukaran TEST belum dapat dihitung.'), { status: 503, code: 'EXCHANGE_RATE_UNAVAILABLE' });
  if (symbol !== 'BTC' && symbol !== 'ETH') throw Object.assign(new Error('Kurs aset belum tersedia.'), { status: 503, code: 'EXCHANGE_RATE_UNAVAILABLE' });
  const [market, usdtRate] = await Promise.all([getLiveMarketSnapshot(), getLiveUsdtIdrRate()]);
  if (!market || market.isLive !== true || market.stale === true) throw Object.assign(new Error('Kurs live ' + symbol + ' belum tersedia.'), { status: 503, code: 'MARKET_DATA_UNAVAILABLE' });
  const priceUsdt = marketPrice(market, symbol);
  if (!Number.isFinite(priceUsdt) || priceUsdt <= 0) throw Object.assign(new Error('Ticker live ' + symbol + ' tidak tersedia.'), { status: 503, code: 'MARKET_DATA_UNAVAILABLE' });
  return { rate: priceUsdt * usdtRate.rate, priceUsdt, source: String(market.source || 'Live market') + ' + ' + usdtRate.source, updatedAt: market.updatedAt || usdtRate.updatedAt };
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

async function consumeTradeOpenRateLimit(env, userId) {
  const now = Date.now();
  const row = await env.DB.prepare(`INSERT INTO trade_open_rate_limits(user_id,window_started_at,hits)
    VALUES(?,?,1)
    ON CONFLICT(user_id) DO UPDATE SET
      window_started_at=CASE WHEN ? - trade_open_rate_limits.window_started_at >= 60000 THEN ? ELSE trade_open_rate_limits.window_started_at END,
      hits=CASE WHEN ? - trade_open_rate_limits.window_started_at >= 60000 THEN 1 ELSE trade_open_rate_limits.hits+1 END
    RETURNING hits,window_started_at`).bind(userId, now, now, now, now).first();
  const hits = Number(row?.hits || 0);
  const resetAt = Number(row?.window_started_at || now) + 60000;
  return { allowed: hits <= 30, hits, retryAfter: Math.max(1, Math.ceil((resetAt - now) / 1000)) };
}

async function walletRows(env, userId) {
  return await env.DB.prepare(`SELECT asset, available_units, locked_units, updated_at
    FROM wallets WHERE user_id=? ORDER BY CASE asset WHEN 'USDT' THEN 0 WHEN 'BTC' THEN 1 WHEN 'ETH' THEN 2 ELSE 3 END, asset`)
    .bind(userId).all();
}
async function sessionForUser(env, userId, maxAgeSeconds = SESSION_SECONDS) {
  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(tokenBytes, b => b.toString(16).padStart(2, '0')).join('');
  const tokenHash = await digest(token);
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000).toISOString();
  await env.DB.prepare('INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)').bind(tokenHash, userId, expiresAt).run();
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
    const selectIdentity = () => env.DB.prepare('SELECT ai.id AS identity_id, ai.user_id, ai.email AS provider_email, u.display_name, u.role, u.status FROM auth_identities ai JOIN users u ON u.id=ai.user_id WHERE ai.provider=? AND ai.provider_subject=? LIMIT 1').bind('google', subject).first();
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
      for (const asset of ASSETS) statements.push(env.DB.prepare("INSERT OR IGNORE INTO wallets(user_id,asset,available_units,locked_units) SELECT user_id,?,0,0 FROM auth_identities WHERE provider='google' AND provider_subject=?").bind(asset, subject));
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,user_id,'USER_REGISTERED','USER',?,? FROM auth_identities WHERE provider='google' AND provider_subject=?").bind(uuid(), newUserId, JSON.stringify({ registrationMethod: 'google', providerEmail: email, request: auditRequestContext(request) }), subject));
      await env.DB.batch(statements);
      identity = await selectIdentity();
    } else {
      await env.DB.prepare('UPDATE auth_identities SET email=?,last_login_at=? WHERE id=?').bind(email, now, identity.identity_id).run();
    }
    if (!identity || identity.status !== 'ACTIVE' || identity.role !== 'user') return googleLoginErrorRedirect(request, 'account_unavailable');
    await audit(env, { id: identity.user_id, role: 'user' }, 'GOOGLE_LOGIN', 'AUTH_IDENTITY', identity.identity_id, { providerEmail: email }, request);
    const session = await sessionForUser(env, identity.user_id);
    const headers = new Headers({ Location: new URL('/', request.url).href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    for (const cookie of clearGoogleCookies()) headers.append('Set-Cookie', cookie);
    headers.append('Set-Cookie', sessionCookie(session));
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
async function ensureControlUser(env, role, username) {
  const fingerprint = await digest(role + ':' + username.toLowerCase());
  const suffix = fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24);
  const email = role + '-' + suffix + '@internal.biner.invalid';
  let account = await env.DB.prepare('SELECT id,email,display_name,role,status FROM users WHERE email=? LIMIT 1').bind(email).first();
  if (!account) {
    const id = uuid();
    await env.DB.prepare("INSERT OR IGNORE INTO users(id,email,display_name,password_hash,role,status) VALUES(?,?,?,'control-secret-only',?,'ACTIVE')")
      .bind(id, email, username, role).run();
    account = await env.DB.prepare('SELECT id,email,display_name,role,status FROM users WHERE email=? LIMIT 1').bind(email).first();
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
  if (role === 'owner' && !credentials.length) return fail('Akun Owner belum dikonfigurasi di Cloudflare Secrets.', 503, 'CONTROL_LOGIN_NOT_CONFIGURED');
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const limiterKey = ('control-login:' + role + ':' + ip).slice(0, 220);
  const retryAfter = await authBlocked(env, limiterKey);
  if (retryAfter > 0) return fail('Terlalu banyak percobaan login. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED', { 'Retry-After': String(retryAfter) });
  const body = await readJson(request);
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  let matched = credentials.some(item => constantTimeEqual(username, item.username) && constantTimeEqual(password, item.password));
  let account = null;
  let managedAccountFound = false;
  if (!matched && role === 'admin' && /^[a-zA-Z0-9_.-]{3,40}$/.test(username)) {
    const fingerprint = await digest('managed-admin:' + username.toLowerCase());
    const email = 'managed-admin-' + fingerprint.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 24) + '@internal.biner.invalid';
    const managed = await env.DB.prepare("SELECT id,email,display_name,role,status,password_hash FROM users WHERE email=? AND role='admin' LIMIT 1").bind(email).first();
    managedAccountFound = Boolean(managed);
    if (managed && managed.status === 'ACTIVE' && await verifyPassword(password, managed.password_hash)) {
      account = managed;
      matched = true;
    }
  }
  if (role === 'admin' && credentials.length === 0 && !managedAccountFound) {
    return fail('Akun Admin belum dikonfigurasi. Tambahkan pasangan ADMIN_USERNAME dan ADMIN_PASSWORD (atau ADMIN_USERNAME2 dan ADMIN_PASSWORD2) pada Cloudflare Worker Secrets.', 503, 'CONTROL_LOGIN_NOT_CONFIGURED');
  }
  await rateLimitAuth(env, limiterKey, matched);
  if (!matched) return fail('Username atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
  if (!account) account = await ensureControlUser(env, role, username);
  const maxAge = role === 'owner' ? 4 * 60 * 60 : 2 * 60 * 60;
  const cookieName = role === 'owner' ? 'biner_owner_session' : 'biner_admin_session';
  const token = await sessionForUser(env, account.id, maxAge);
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
      attempts=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at >= 900 THEN 1 ELSE auth_attempts.attempts+1 END,
      window_started_at=CASE WHEN excluded.window_started_at-auth_attempts.window_started_at >= 900 THEN excluded.window_started_at ELSE auth_attempts.window_started_at END,
      blocked_until=CASE
        WHEN excluded.window_started_at-auth_attempts.window_started_at >= 900 THEN 0
        WHEN auth_attempts.attempts+1 >= 8 THEN excluded.window_started_at+900
        ELSE auth_attempts.blocked_until
      END`)
    .bind(key, now).run();
}
async function authBlocked(env, key) {
  const row = await env.DB.prepare('SELECT blocked_until FROM auth_attempts WHERE key=?').bind(key).first();
  const retryAfter = Number(row?.blocked_until || 0) - Math.floor(Date.now() / 1000);
  return retryAfter > 0 ? retryAfter : 0;
}

const DIPAY_BASE_URL = 'https://www.dipayuk.com/api';
const DIPAY_CALLBACK_URL = 'https://biner.my.id/api/dipay/callback';

function dipayMode(env) {
  const mode = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase();
  if (mode !== 'sandbox' && mode !== 'live') throw Object.assign(new Error('DIPAY_MODE harus sandbox atau live.'), { status: 503, code: 'DIPAY_MODE_INVALID' });
  return mode;
}
function dipayApiKey(env, sandbox) {
  const key = String(sandbox ? env.DIPAY_SANDBOX_API_KEY || '' : env.DIPAY_API_KEY || '').trim();
  if (!key) throw Object.assign(new Error(sandbox ? 'API key sandbox Dipay belum dipasang pada Worker Secret.' : 'API key produksi Dipay belum dipasang pada Worker Secret.'), { status: 503, code: 'DIPAY_CREDENTIALS_MISSING' });
  if (sandbox ? !/^dps_[A-Za-z0-9]+$/.test(key) : !/^dp_[A-Za-z0-9]+$/.test(key)) {
    throw Object.assign(new Error('Format API key Dipay tidak sesuai dengan mode yang dipilih.'), { status: 503, code: 'DIPAY_CREDENTIALS_INVALID' });
  }
  return key;
}
async function dipayGet(env, endpoint, params, sandbox) {
  const key = dipayApiKey(env, sandbox);
  const url = new URL(DIPAY_BASE_URL + endpoint);
  url.searchParams.set('apikey', key);
  for (const [name, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null && String(value) !== '') url.searchParams.set(name, String(value));
  }
  let response;
  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(12000)
    });
  } catch (error) {
    throw Object.assign(new Error('Dipay tidak dapat dihubungi. Coba kembali beberapa saat lagi.'), { status: 502, code: 'DIPAY_UNAVAILABLE' });
  }
  let data;
  try { data = await response.json(); }
  catch { throw Object.assign(new Error('Respons Dipay bukan JSON yang valid.'), { status: 502, code: 'DIPAY_INVALID_RESPONSE' }); }
  if (!response.ok || (data && typeof data === 'object' && data.error)) {
    const providerMessage = String(data && data.error || 'Dipay menolak permintaan.').slice(0, 240);
    throw Object.assign(new Error(providerMessage), { status: response.status >= 400 && response.status < 500 ? 400 : 502, code: 'DIPAY_API_ERROR' });
  }
  return data;
}
function dipayHex(bytes) {
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}
async function dipaySignature(rawBody, key) {
  const imported = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return dipayHex(await crypto.subtle.sign('HMAC', imported, new TextEncoder().encode(rawBody)));
}
function dipayConstantTimeHexEqual(expected, received) {
  const a = String(expected || '').trim().toLowerCase();
  const b = String(received || '').trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(a) || !/^[a-f0-9]{64}$/.test(b)) return false;
  let mismatch = 0;
  for (let i = 0; i < 64; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}
function dipayTrustedUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    return parsed.protocol === 'https:' && parsed.hostname === 'www.dipayuk.com' ? parsed.toString() : '';
  } catch { return ''; }
}
function dipaySafeInvoice(row) {
  return {
    id: row.id,
    invoiceId: row.provider_invoice_id,
    ref: row.provider_ref,
    status: row.provider_status,
    amount: Number(row.amount_units || 0),
    total: Number(row.provider_total_units || 0),
    uniqueCode: Number(row.provider_unique_code || 0),
    fee: Number(row.provider_fee_units || 0),
    net: Number(row.provider_net_units || 0),
    feeBy: row.provider_fee_by,
    qrisType: row.provider_qris_type,
    qris: row.provider_qris_payload,
    qrisImage: row.provider_qris_image,
    payUrl: row.provider_pay_url,
    expiresAt: row.provider_expires_at,
    sandbox: Number(row.provider_sandbox) === 1,
    walletCredited: Boolean(row.provider_credited_at)
  };
}
function validateDipayPayment(row, payment) {
  if (!row || !payment || typeof payment !== 'object') throw Object.assign(new Error('Tagihan Dipay tidak ditemukan.'), { status: 404, code: 'DIPAY_INVOICE_NOT_FOUND' });
  if (typeof payment.sandbox !== 'boolean') throw Object.assign(new Error('Field sandbox pada respons Dipay tidak valid.'), { status: 409, code: 'DIPAY_SANDBOX_FLAG_MISSING' });
  const sandbox = payment.sandbox === true;
  if (String(payment.id || '') !== String(row.provider_invoice_id || '') ||
      String(payment.ref || '') !== String(row.provider_ref || '') ||
      Number(payment.amount) !== Number(row.amount_units) ||
      Number(payment.total) !== Number(row.provider_total_units) ||
      sandbox !== (Number(row.provider_sandbox) === 1)) {
    throw Object.assign(new Error('Data pembayaran Dipay tidak cocok dengan invoice Biner.'), { status: 409, code: 'DIPAY_PAYMENT_MISMATCH' });
  }
  if (String(payment.status || '').toLowerCase() !== 'paid') {
    throw Object.assign(new Error('Status invoice Dipay belum paid.'), { status: 409, code: 'DIPAY_NOT_PAID' });
  }
}
async function dipaySettleInvoice(env, row, payment, source) {
  validateDipayPayment(row, payment);
  const now = new Date().toISOString();
  if (Number(row.provider_sandbox) === 1) {
    const result = await env.DB.prepare(`UPDATE deposit_requests
      SET provider_status='paid',provider_paid_at=?,provider_checked_at=?,review_note='Sandbox dibayar melalui simulasi Dipay; saldo produksi tidak dikreditkan'
      WHERE id=? AND status='PENDING' AND provider_status='pending' AND provider_sandbox=1`)
      .bind(now, now, row.id).run();
    if (result.meta?.changes > 0) {
      await env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
        VALUES(?,NULL,'DIPAY_SANDBOX_PAID','DEPOSIT',?,?)`)
        .bind(uuid(), row.id, JSON.stringify({ invoiceId: row.provider_invoice_id, ref: row.provider_ref, source, walletCredited: false })).run();
    }
    return { status: 'paid', sandbox: true, walletCredited: false, duplicate: !(result.meta?.changes > 0) };
  }
  const wallet = await env.DB.prepare("SELECT user_id FROM wallets WHERE user_id=? AND asset='IDR' LIMIT 1").bind(row.user_id).first();
  if (!wallet) throw Object.assign(new Error('Wallet IDR tidak ditemukan; pembayaran belum dapat direkonsiliasi.'), { status: 503, code: 'DIPAY_WALLET_NOT_FOUND' });
  const token = uuid();
  const key = 'dipay-credit-' + String(row.provider_invoice_id).replace(/[^A-Za-z0-9._:-]/g, '').slice(0, 90);
  const auditDetails = JSON.stringify({
    provider: 'DIPAY', invoiceId: row.provider_invoice_id, ref: row.provider_ref,
    amount: Number(row.amount_units), total: Number(row.provider_total_units),
    fee: Number(row.provider_fee_units), net: Number(row.provider_net_units),
    sandbox: false, source, creditToken: token
  });
  const batch = await env.DB.batch([
    env.DB.prepare(`UPDATE deposit_requests
      SET status='APPROVED',provider_status='paid',provider_paid_at=?,provider_checked_at=?,provider_credit_token=?,provider_credited_at=?,
          reviewed_by=NULL,reviewed_at=?,review_note='Pembayaran QRIS Dipay terverifikasi otomatis'
      WHERE id=? AND status='PENDING' AND provider_status='pending' AND provider_sandbox=0
        AND provider_invoice_id=? AND provider_ref=? AND amount_units=? AND provider_total_units=?`)
      .bind(now, now, token, now, now, row.id, row.provider_invoice_id, row.provider_ref, row.amount_units, row.provider_total_units),
    env.DB.prepare(`UPDATE wallets SET available_units=available_units+?,updated_at=?
      WHERE user_id=? AND asset='IDR'
        AND EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND status='APPROVED' AND provider_credit_token=? AND provider_sandbox=0)`)
      .bind(row.amount_units, now, row.user_id, row.id, token),
    env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note)
      SELECT ?,?,'IDR','DEPOSIT_CREDIT',?,'DEPOSIT',?,?,?
      WHERE changes()=1 AND EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND provider_credit_token=? AND status='APPROVED')
      ON CONFLICT(user_id,idempotency_key) DO NOTHING`)
      .bind(uuid(), row.user_id, row.amount_units, row.id, key, 'Deposit QRIS Dipay terverifikasi', row.id, token),
    env.DB.prepare(`UPDATE users SET display_name=CASE WHEN trim(COALESCE(account_name,''))<>'' THEN account_name ELSE display_name END,
      is_verified=CASE WHEN trim(COALESCE(bank,''))<>'' AND trim(COALESCE(account_number,''))<>'' AND trim(COALESCE(account_name,''))<>'' THEN 1 ELSE is_verified END,
      updated_at=? WHERE id=? AND EXISTS(SELECT 1 FROM ledger WHERE user_id=? AND reference_type='DEPOSIT' AND reference_id=? AND event_type='DEPOSIT_CREDIT' AND idempotency_key=?)`)
      .bind(now, row.user_id, row.user_id, row.id, key),
    env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
      SELECT ?,NULL,'DIPAY_DEPOSIT_CREDITED','DEPOSIT',?,?
      WHERE EXISTS(SELECT 1 FROM ledger WHERE user_id=? AND reference_type='DEPOSIT' AND reference_id=? AND event_type='DEPOSIT_CREDIT' AND idempotency_key=?)`)
      .bind(uuid(), row.id, auditDetails, row.user_id, row.id, key)
  ]);
  if (!(batch[0]?.meta?.changes > 0)) {
    const current = await env.DB.prepare('SELECT provider_status,provider_credited_at FROM deposit_requests WHERE id=?').bind(row.id).first();
    if (current?.provider_status === 'paid') return { status: 'paid', sandbox: false, walletCredited: Boolean(current.provider_credited_at), duplicate: true };
    throw Object.assign(new Error('Invoice tidak lagi berstatus pending atau sudah diproses.'), { status: 409, code: 'DIPAY_ALREADY_PROCESSED' });
  }
  if (!(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0) || !(batch[4]?.meta?.changes > 0)) {
    throw Object.assign(new Error('Pembayaran terkonfirmasi tetapi pencatatan ledger belum lengkap. Perlu rekonsiliasi Owner.'), { status: 503, code: 'DIPAY_LEDGER_RECONCILIATION_REQUIRED' });
  }
  return { status: 'paid', sandbox: false, walletCredited: true, duplicate: false };
}
async function dipayCallback(request, env) {
  if (request.method !== 'POST') return fail('Callback Dipay hanya menerima POST.', 405, 'METHOD_NOT_ALLOWED');
  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 65536) return fail('Payload callback Dipay kosong atau terlalu besar.', 400, 'DIPAY_INVALID_CALLBACK');
  let payment;
  try { payment = JSON.parse(rawBody); }
  catch { return fail('Payload callback Dipay bukan JSON valid.', 400, 'DIPAY_INVALID_CALLBACK'); }
  if (payment && payment.event === 'test') return json({ ok: true, received: true, event: 'test' });
  if (!payment || typeof payment.sandbox !== 'boolean') return fail('Field sandbox callback Dipay wajib boolean.', 400, 'DIPAY_SANDBOX_FLAG_MISSING');
  const sandbox = payment.sandbox === true;
  let key;
  try { key = dipayApiKey(env, sandbox); }
  catch (error) { return fail(error.message, 503, error.code || 'DIPAY_CREDENTIALS_MISSING'); }
  const signature = request.headers.get('X-Dipay-Signature') || '';
  const expected = await dipaySignature(rawBody, key);
  if (!dipayConstantTimeHexEqual(expected, signature)) return fail('Signature callback Dipay tidak valid.', 401, 'DIPAY_SIGNATURE_INVALID');
  if (payment.event !== 'invoice.paid') return json({ ok: true, received: true, ignored: true });
  const row = await env.DB.prepare(`SELECT * FROM deposit_requests WHERE provider_name='DIPAY' AND provider_invoice_id=? AND provider_ref=? LIMIT 1`)
    .bind(String(payment.id || ''), String(payment.ref || '')).first();
  if (!row) return fail('Invoice Dipay tidak ditemukan pada Biner.', 404, 'DIPAY_INVOICE_NOT_FOUND');
  try {
    const result = await dipaySettleInvoice(env, row, payment, 'WEBHOOK');
    return json({ ok: true, received: true, event: 'invoice.paid', invoiceId: row.provider_invoice_id, ...result });
  } catch (error) {
    return fail(error.message || 'Callback Dipay gagal diproses.', Number(error.status) || 409, error.code || 'DIPAY_CALLBACK_FAILED');
  }
}
async function dipayCreateInvoice(env, body, user, request) {
  const mode = dipayMode(env);
  const sandbox = mode === 'sandbox';
  const amount = parseAssetUnits(body.amount, 'IDR');
  if (amount < 2000000) throw Object.assign(new Error('Nominal minimum deposit Rp2.000.000.'), { status: 400, code: 'DEPOSIT_MINIMUM' });
  const feeBy = String(env.DIPAY_FEE_BY || 'customer').trim().toLowerCase();
  const qrisType = String(env.DIPAY_QRIS_TYPE || 'qris').trim().toLowerCase();
  if (!['merchant', 'customer'].includes(feeBy)) throw Object.assign(new Error('DIPAY_FEE_BY harus merchant atau customer.'), { status: 503, code: 'DIPAY_CONFIGURATION_INVALID' });
  if (!['qris', 'qris_custom'].includes(qrisType)) throw Object.assign(new Error('DIPAY_QRIS_TYPE harus qris atau qris_custom.'), { status: 503, code: 'DIPAY_CONFIGURATION_INVALID' });
  const note = String(body.referenceNote || 'Deposit Biner').trim().slice(0, 120) || 'Deposit Biner';
  const bank = String(body.bank || '').trim().slice(0, 60);
  const accountNumber = String(body.accountNumber || '').replace(/\s/g, '').slice(0, 40);
  const accountName = String(body.accountName || '').trim().slice(0, 80);
  const bankRow = await env.DB.prepare('SELECT bank,account_number,account_name FROM users WHERE id=?').bind(user.id).first();
  const firstBinding = !bankRow?.account_number;
  if (firstBinding && (!bank || accountNumber.length < 5 || accountName.length < 2)) throw Object.assign(new Error('Bank, nomor rekening, dan nama pemilik wajib diisi pada deposit pertama.'), { status: 400, code: 'BANK_ACCOUNT_REQUIRED' });
  const ticket = await beginIdempotency(env, user.id, 'dipay-invoice', request, {
    amount, feeBy, qrisType, note, bank, accountNumber, accountName, sandbox
  });
  if (ticket.response) return ticket.response;
  const localId = uuid();
  const ref = 'BNR-' + localId.replace(/-/g, '').toUpperCase();
  try {
    const invoice = await dipayGet(env, '/create', {
      amount, ref, note, callback_url: DIPAY_CALLBACK_URL, fee_by: feeBy, qris_type: qrisType
    }, sandbox);
    const invoiceId = String(invoice && invoice.id || '');
    const responseRef = String(invoice && invoice.ref || '');
    const total = Number(invoice && invoice.total);
    const fee = Number(invoice && invoice.fee || 0);
    const net = Number(invoice && invoice.net || 0);
    const uniqueCode = Number(invoice && invoice.unique_code || 0);
    const qrisImage = dipayTrustedUrl(invoice && invoice.qris_image);
    const payUrl = dipayTrustedUrl(invoice && invoice.pay_url);
    const expiresAt = String(invoice && invoice.expires_at || '');
    if (!/^[A-Za-z0-9_-]{6,100}$/.test(invoiceId) || responseRef !== ref ||
        Number(invoice.amount) !== amount || !Number.isSafeInteger(total) || total < amount ||
        !Number.isSafeInteger(fee) || fee < 0 || !Number.isSafeInteger(net) || net < 0 ||
        !Number.isSafeInteger(uniqueCode) || uniqueCode < 0 || !qrisImage || !payUrl ||
        !Number.isFinite(Date.parse(expiresAt)) || (invoice.status !== 'pending') ||
        Boolean(invoice.sandbox) !== sandbox) {
      throw Object.assign(new Error('Respons pembuatan tagihan Dipay tidak sesuai kontrak atau identitas invoice.'), { status: 502, code: 'DIPAY_INVALID_INVOICE_RESPONSE' });
    }
    const now = new Date().toISOString();
    const result = {
      ok: true, id: localId, invoiceId, ref, status: 'pending', amount, total,
      uniqueCode, fee, net, feeBy, qrisType: String(invoice.qris_type || qrisType),
      qris: String(invoice.qris || '').slice(0, 4000), qrisImage, payUrl,
      expiresAt, sandbox, walletCredited: false
    };
    const auditDetails = {
      provider: 'DIPAY', invoiceId, ref, amount, total, fee, net, feeBy,
      qrisType: result.qrisType, sandbox, request: auditRequestContext(request)
    };
    const statements = [];
    if (firstBinding) statements.push(env.DB.prepare("UPDATE users SET bank=?,account_number=?,account_name=?,is_verified=0,updated_at=? WHERE id=? AND (account_number IS NULL OR account_number='')").bind(bank, accountNumber, accountName, now, user.id));
    statements.push(env.DB.prepare(`INSERT INTO deposit_requests(
      id,user_id,asset,amount_units,reference_note,status,method,proof_data_url,provider_name,provider_invoice_id,provider_ref,
      provider_status,provider_total_units,provider_unique_code,provider_fee_units,provider_net_units,provider_fee_by,
      provider_qris_type,provider_qris_payload,provider_qris_image,provider_pay_url,provider_expires_at,provider_checked_at,provider_sandbox
    ) VALUES(?,?,'IDR',?,?,'PENDING','DIPAY_QRIS',NULL,'DIPAY',?,?, 'pending',?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(localId, user.id, amount, note, invoiceId, ref, total, uniqueCode, fee, net, feeBy, result.qrisType, result.qris, qrisImage, payUrl, expiresAt, now, sandbox ? 1 : 0));
    statements.push(env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
      WHERE user_id=? AND operation='dipay-invoice' AND idempotency_key=? AND status='PROCESSING'
        AND EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND user_id=? AND provider_invoice_id=?)`)
      .bind(JSON.stringify(result), now, user.id, ticket.key, localId, user.id, invoiceId));
    statements.push(env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
      SELECT ?,?,'DIPAY_INVOICE_CREATED','DEPOSIT',?,?
      WHERE EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND user_id=? AND provider_invoice_id=?)`)
      .bind(uuid(), user.id, localId, JSON.stringify(auditDetails), localId, user.id, invoiceId));
    const batch = await env.DB.batch(statements);
    if (!(batch[statements.length - 2]?.meta?.changes > 0) || !(batch[statements.length - 1]?.meta?.changes > 0)) {
      throw Object.assign(new Error('Tagihan Dipay dibuat tetapi pencatatan database belum lengkap. Perlu rekonsiliasi berdasarkan referensi ' + ref + '.'), { status: 503, code: 'DIPAY_INVOICE_RECONCILIATION_REQUIRED' });
    }
    return json(result, 201);
  } catch (error) {
    await releaseIdempotency(env, user.id, ticket);
    throw error;
  }
}
async function dipayInvoiceStatus(env, row) {
  const now = new Date().toISOString();
  if (row.provider_status === 'pending' && (!row.provider_checked_at || Date.now() - Date.parse(row.provider_checked_at) > 15000)) {
    await env.DB.prepare('UPDATE deposit_requests SET provider_checked_at=? WHERE id=? AND provider_status=\'pending\'').bind(now, row.id).run();
    const sandbox = Number(row.provider_sandbox) === 1;
    const status = await dipayGet(env, '/status', { id: row.provider_invoice_id }, sandbox);
    if (String(status.id || '') !== String(row.provider_invoice_id) ||
        String(status.ref || '') !== String(row.provider_ref) ||
        Number(status.amount) !== Number(row.amount_units) ||
        Number(status.total) !== Number(row.provider_total_units) ||
        Boolean(status.sandbox) !== sandbox) {
      throw Object.assign(new Error('Respons status Dipay tidak cocok dengan invoice Biner.'), { status: 502, code: 'DIPAY_STATUS_MISMATCH' });
    }
    const state = String(status.status || '').toLowerCase();
    if (state === 'paid') {
      await dipaySettleInvoice(env, row, status, 'STATUS_API');
    } else if (state === 'expired') {
      await env.DB.prepare(`UPDATE deposit_requests SET provider_status='expired',provider_checked_at=?,review_note='Tagihan QRIS Dipay kedaluwarsa'
        WHERE id=? AND status='PENDING' AND provider_status='pending'`).bind(new Date().toISOString(), row.id).run();
    } else if (state !== 'pending') {
      throw Object.assign(new Error('Status invoice Dipay tidak dikenal.'), { status: 502, code: 'DIPAY_STATUS_INVALID' });
    }
  }
  const fresh = await env.DB.prepare('SELECT * FROM deposit_requests WHERE id=? AND user_id=? LIMIT 1').bind(row.id, row.user_id).first();
  return dipaySafeInvoice(fresh || row);
}
function dipayIntegrationStatus(env) {
  const mode = String(env.DIPAY_MODE || 'sandbox').trim().toLowerCase();
  const ready = mode === 'live' ? Boolean(env.DIPAY_API_KEY) : Boolean(env.DIPAY_SANDBOX_API_KEY);
  return { ...INTEGRATION_STATUS, depositProvider: ready ? (mode === 'live' ? 'DIPAY_QRIS_LIVE_READY' : 'DIPAY_QRIS_SANDBOX_READY') : 'NOT_CONFIGURED' };
}

async function routeApi(request, env, ctx) {
  const url = new URL(request.url);
  let path = url.pathname;
  if (path === '/api/trade/open') path = '/api/trading/open';
  const method = request.method.toUpperCase();

  if (path === '/api/dipay/callback') return await dipayCallback(request, env);

  if (path === '/api/auth/google/start' && method === 'GET') {
    try { return await beginGoogleLogin(request, env); }
    catch (error) { return googleLoginErrorRedirect(request, 'unavailable'); }
  }
  if (path === '/api/auth/google/callback' && method === 'GET') {
    return await completeGoogleLogin(request, env);
  }

  const publicMouSign = path.match(/^\/api\/public\/mous\/([0-9a-f-]{36})\/sign$/i);
  if (publicMouSign && method === 'POST') {
    const id = publicMouSign[1];
    const body = await readJson(request);
    const signatureDataUrl = String(body.signatureDataUrl || '');
    if (signatureDataUrl.length < 100 || signatureDataUrl.length > 600000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(signatureDataUrl)) {
      return fail('Tanda tangan harus berupa gambar PNG yang valid dan berukuran maksimal 450 KB.', 400, 'INVALID_MOU_SIGNATURE');
    }
    const investorName = String(body.investorName || '').trim().replace(/\s+/g, ' ');
    const investorPhoneRaw = String(body.investorPhone || '').trim();
    const investorPhone = investorPhoneRaw.replace(/[()\s-]/g, '');
    const investorAddress = String(body.investorAddress || '').trim().replace(/\s+/g, ' ');
    const amountDigits = String(body.investmentAmount || '').replace(/\D/g, '');
    const amountValue = Number(amountDigits);
    const investmentAmount = Number.isSafeInteger(amountValue) && amountValue > 0 ? 'Rp ' + amountValue.toLocaleString('id-ID') : '';
    const tenorDigits = String(body.tenor || '').replace(/\D/g, '');
    const tenorValue = Number(tenorDigits);
    const tenor = Number.isSafeInteger(tenorValue) && tenorValue >= 1 && tenorValue <= 36500 ? tenorValue + ' hari kalender' : '';
    if (investorName.length < 2 || investorName.length > 120) return fail('Nama lengkap wajib 2 sampai 120 karakter.', 400, 'INVALID_MOU_NAME');
    if (investorPhone.length < 8 || investorPhone.length > 24 || !/^\+?[0-9]+$/.test(investorPhone)) return fail('Nomor HP atau WhatsApp tidak valid.', 400, 'INVALID_MOU_PHONE');
    if (investorAddress.length < 5 || investorAddress.length > 500) return fail('Alamat domisili wajib 5 sampai 500 karakter.', 400, 'INVALID_MOU_ADDRESS');
    if (!investmentAmount) return fail('Jumlah investasi harus berupa angka Rupiah lebih dari nol.', 400, 'INVALID_MOU_AMOUNT');
    if (!tenor) return fail('Tenor harus berupa jumlah hari kalender yang valid.', 400, 'INVALID_MOU_TENOR');
    const document = await env.DB.prepare("SELECT id,title,body,body_sha256,status,investor_full_name,investor_phone,investor_address,investment_amount,tenor FROM mou_documents WHERE id=? LIMIT 1").bind(id).first();
    if (!document) return fail('Dokumen MOU tidak ditemukan.', 404, 'MOU_NOT_FOUND');
    if (document.status !== 'PENDING_SIGNATURE') return fail('Dokumen ini sudah tidak menunggu tanda tangan.', 409, 'MOU_NOT_PENDING');
    const values = { investorName, investorPhone, investorAddress, investmentAmount, tenor };
    const finalBody = mouFinalizeBody(document.body, values, document);
    const bodyHash = await digest(finalBody);
    const now = new Date().toISOString();
    const signatureSha = await digest(signatureDataUrl);
    const signatureHash = await digest([bodyHash, signatureSha, now, id].join('|'));
    const update = await env.DB.prepare("UPDATE mou_documents SET status='SIGNED',body=?,body_sha256=?,investor_full_name=?,investor_phone=?,investor_address=?,investment_amount=?,tenor=?,signature_name=?,signature_data_url=?,signature_sha256=?,signed_at=?,signed_ip=?,signed_user_agent=?,signature_hash=?,updated_at=? WHERE id=? AND status='PENDING_SIGNATURE'")
      .bind(finalBody, bodyHash, investorName, investorPhone, investorAddress, investmentAmount, tenor, investorName, signatureDataUrl, signatureSha, now, request.headers.get('CF-Connecting-IP') || null, String(request.headers.get('User-Agent') || '').slice(0, 240), signatureHash, now, id).run();
    if (!(update.meta?.changes > 0)) return fail('MOU sudah diproses. Muat ulang halaman.', 409, 'MOU_ALREADY_PROCESSED');
    await audit(env, null, 'MOU_SIGNED_PUBLIC', 'MOU', id, { title: document.title, signatureName: investorName, investorPhone, investmentAmount, tenor, bodyHash, signatureSha, signatureHash }, request);
    return json({ ok: true, id, status: 'SIGNED', signedAt: now });
  }

  const control=await env.DB.prepare('SELECT is_paused FROM system_control WHERE singleton_id=1').first();const paused=Number(control?.is_paused||0)===1;const pauseExemptPaths=['/api/auth/login','/api/auth/logout','/api/admin/login','/api/admin/logout','/api/owner/login','/api/owner/logout'];const ownerResume=path==='/api/owner/system'&&method==='POST';if(paused&&method!=='GET'&&!pauseExemptPaths.includes(path)&&!ownerResume)return fail('Seluruh aktivitas aplikasi sedang dijeda oleh Owner.',503,'SYSTEM_PAUSED');
  if(paused&&!path.startsWith('/api/owner/'))return fail('Seluruh aplikasi sedang dijeda oleh Owner.',503,'SYSTEM_PAUSED');

  if (path === '/api/health' && method === 'GET') {
    const row = await env.DB.prepare('SELECT 1 AS ok').first();
    return json({ ok: true, service: 'Biner', database: row?.ok === 1, mode: 'SANDBOX_TRADING', realExecution: false, integrations: dipayIntegrationStatus(env) });
  }
  if (path === '/api/config' && method === 'GET') {
    return json({ ok: true, brand: 'BINER', app: 'Biner', assets: ASSETS, maxLeverage: 160, leverageOptions: LEVERAGE_OPTIONS, sandbox: true, realExecution: false, integrations: dipayIntegrationStatus(env) });
  }
  if (path === '/api/market' && method === 'GET') {
    if (url.searchParams.get('rates') === 'exchange') {
      try { return json({ ok: true, data: await getLiveUsdtIdrRate() }); }
      catch (error) { return fail(error instanceof Error ? error.message : 'Kurs USDT/IDR live tidak tersedia.', Number(error?.status) || 503, error?.code || 'EXCHANGE_RATE_UNAVAILABLE'); }
    }
    const requestedSymbol = String(url.searchParams.get('symbol') || '').trim().toUpperCase();
    if (requestedSymbol) {
      const interval = String(url.searchParams.get('interval') || '1m');
      try {
        return json({ ok: true, data: await getLiveTradeMarketData(requestedSymbol, interval), tradingMode: 'SANDBOX' });
      } catch (error) {
        return fail(error instanceof Error ? error.message : 'Data pasar live tidak tersedia.', Number(error?.status) || 503, error?.code || 'MARKET_DATA_UNAVAILABLE');
      }
    }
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
    const retryAfter = await authBlocked(env, registrationKey);
    if (retryAfter > 0) return fail('Terlalu banyak percobaan registrasi. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED', { 'Retry-After': String(retryAfter) });
    await rateLimitAuth(env, registrationKey, false);
    const body = await readJson(request);
    const phone = normalizePhone(body.phone);
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const displayName = String(body.displayName || '').trim().slice(0, 120) || phone;
    if (!/^0[0-9]{9,15}$/.test(phone)) return fail('Format nomor WhatsApp tidak valid. Gunakan nomor aktif dengan kode negara Indonesia atau awalan 08.');
    if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) return fail('Format email tidak valid.');
    if (displayName.length < 2) return fail('Nama lengkap minimal 2 karakter.');
    if (password.length < 6 || password.length > 128) return fail('Password harus terdiri dari 6 sampai 128 karakter.');
    const existingPhone = await env.DB.prepare('SELECT id FROM users WHERE phone=? LIMIT 1').bind(phone).first();
    if (existingPhone) return fail('Nomor WhatsApp sudah terdaftar.', 409, 'PHONE_EXISTS');
    if (email) {
      const existingEmail = await env.DB.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE LIMIT 1').bind(email).first();
      const googleIdentity = await env.DB.prepare("SELECT user_id AS id FROM auth_identities WHERE provider='google' AND lower(email)=? LIMIT 1").bind(email).first();
      if (existingEmail || googleIdentity) return fail('Email sudah terdaftar. Masuk menggunakan metode autentikasi yang sebelumnya dipakai.', 409, 'EMAIL_EXISTS');
    }
    const passwordHash = await hashPassword(password);
    const userId = uuid();
    const accountEmail = email || ('wa-' + phone.replace(/[^0-9]/g, '') + '@internal.biner.invalid');
    try {
      const statements = [
        env.DB.prepare('INSERT INTO users(id,email,phone,invite_code_used,display_name,password_hash) VALUES(?,?,?,?,?,?)')
          .bind(userId, accountEmail, phone, '', displayName, passwordHash)
      ];
      for (const asset of ASSETS) statements.push(env.DB.prepare('INSERT INTO wallets(user_id,asset,available_units,locked_units) SELECT ?,?,0,0 WHERE EXISTS(SELECT 1 FROM users WHERE id=?)').bind(userId, asset, userId));
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'USER_REGISTERED','USER',?,? WHERE EXISTS(SELECT 1 FROM users WHERE id=?)").bind(uuid(), userId, userId, JSON.stringify({ email: email || null, phone, registrationMethod: 'password', request: auditRequestContext(request) }), userId));
      const registrationBatch = await env.DB.batch(statements);
      if (!(registrationBatch[0]?.meta?.changes > 0)) throw new Error('User registration insert did not complete.');
    } catch (error) {
      if (String(error).toLowerCase().includes('unique')) return fail('Email atau nomor WhatsApp sudah terdaftar.', 409, 'ACCOUNT_EXISTS');
      throw error;
    }
    await rateLimitAuth(env, registrationKey, true);
    const token = await sessionForUser(env, userId);
    return json({ ok: true, user: { id: userId, phone, email: email || phone, display_name: displayName, role: 'user', status: 'ACTIVE' } }, 201, { 'Set-Cookie': sessionCookie(token) });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const body = await readJson(request);
    const identifier = String(body.identifier || body.email || body.phone || '').trim();
    const email = identifier.includes('@') ? identifier.toLowerCase() : '';
    const phone = normalizePhone(body.phone || (email ? '' : identifier));
    const password = String(body.password || '');
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limiterKey = (ip + ':' + (email || phone)).slice(0, 220);
    const retryAfter = await authBlocked(env, limiterKey);
  if (retryAfter > 0) return fail('Terlalu banyak percobaan login. Coba lagi 15 menit kemudian.', 429, 'RATE_LIMITED', { 'Retry-After': String(retryAfter) });
    const user = email
      ? await env.DB.prepare('SELECT id,email,phone,display_name,password_hash,role,status FROM users WHERE lower(email)=? LIMIT 1').bind(email).first()
      : phone
        ? await env.DB.prepare('SELECT id,email,phone,display_name,password_hash,role,status FROM users WHERE phone=? LIMIT 1').bind(phone).first()
        : null;
    const verified = Boolean(user && await verifyPassword(password, user.password_hash));
    await rateLimitAuth(env, limiterKey, verified);
    if (!verified || !user || user.status !== 'ACTIVE') return fail('Email/nomor WhatsApp atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
    const token = await sessionForUser(env, user.id);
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

  const sessionName = path === '/api/owner/bootstrap' ? 'biner_session' : path.startsWith('/api/admin/') ? 'biner_admin_session' : path.startsWith('/api/owner/') ? 'biner_owner_session' : 'biner_session';
  const user = await requireUser(request, env, sessionName);
  if (sessionName === 'biner_session' && !(path === '/api/owner/bootstrap' && method === 'POST')) requireRole(user, ['user']);

  if (path === '/api/dipay/invoices' && method === 'POST') {
    try { return await dipayCreateInvoice(env, await readJson(request), user, request); }
    catch (error) { return fail(error.message || 'Gagal membuat tagihan QRIS Dipay.', Number(error.status) || 502, error.code || 'DIPAY_CREATE_FAILED'); }
  }
  const dipayStatusMatch = path.match(/^\/api\/dipay\/invoices\/([0-9a-f-]{36})\/status$/i);
  if (dipayStatusMatch && method === 'GET') {
    const row = await env.DB.prepare("SELECT * FROM deposit_requests WHERE id=? AND user_id=? AND method='DIPAY_QRIS' LIMIT 1").bind(dipayStatusMatch[1], user.id).first();
    if (!row) return fail('Tagihan QRIS tidak ditemukan.', 404, 'DIPAY_INVOICE_NOT_FOUND');
    try {
      const invoice = await dipayInvoiceStatus(env, row);
      return json({ ok: true, invoice });
    } catch (error) {
      return fail(error.message || 'Gagal memeriksa status QRIS.', Number(error.status) || 502, error.code || 'DIPAY_STATUS_FAILED');
    }
  }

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
    await env.DB.prepare('UPDATE users SET password_hash=?,updated_at=? WHERE id=?').bind(await hashPassword(newPassword), new Date().toISOString(), user.id).run();
    await env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(user.id).run();
    const token = await sessionForUser(env, user.id);
    await audit(env, user, 'PASSWORD_CHANGED', 'USER', user.id, {}, request);
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token) });
  }
  if (path === '/api/wallet' && method === 'GET') {
    const rows = await walletRows(env, user.id);
    const raw = rows.results || [];
    const balance = asset => {
      const row = raw.find(item => item.asset === asset);
      return ((Number(row && row.available_units) || 0) + (Number(row && row.locked_units) || 0)) / UNIT;
    };
    const needsLiveRate = balance('USDT') > 0 || balance('BTC') > 0 || balance('ETH') > 0;
    const needsMarket = balance('BTC') > 0 || balance('ETH') > 0;
    const [usdtRate, market] = await Promise.all([
      needsLiveRate ? getLiveUsdtIdrRate().catch(() => null) : Promise.resolve(null),
      needsMarket ? getLiveMarketSnapshot().catch(() => null) : Promise.resolve(null)
    ]);
    const marketIsFresh = Boolean(market && market.isLive === true && market.stale !== true);
    const btcPrice = marketIsFresh ? marketPrice(market, 'BTC') : 0;
    const ethPrice = marketIsFresh ? marketPrice(market, 'ETH') : 0;
    const wallets = raw.map(row => ({
      ...row,
      available: formatAssetUnits(row.asset, row.available_units),
      locked: formatAssetUnits(row.asset, row.locked_units),
      price_usdt: row.asset === 'USDT' ? 1 : row.asset === 'HT' && usdtRate ? SHARIA_EXCHANGE_RATES_IDR.HT / usdtRate.rate : row.asset === 'BTC' ? btcPrice : row.asset === 'ETH' ? ethPrice : 0
    }));
    const hasUnpricedAsset = balance('TEST') > 0 ||
      (balance('USDT') > 0 && !usdtRate) ||
      (balance('BTC') > 0 && (!usdtRate || !(btcPrice > 0))) ||
      (balance('ETH') > 0 && (!usdtRate || !(ethPrice > 0)));
    const totalIdr = hasUnpricedAsset ? null :
      balance('IDR') + balance('USDT') * Number(usdtRate && usdtRate.rate || 0) +
      balance('BTC') * btcPrice * Number(usdtRate && usdtRate.rate || 0) +
      balance('ETH') * ethPrice * Number(usdtRate && usdtRate.rate || 0) +
      balance('HT') * SHARIA_EXCHANGE_RATES_IDR.HT;
    return json({
      ok: true, wallets, totalIdr, valuationComplete: !hasUnpricedAsset,
      valuationSource: 'Live USDT/IDR + live BTC/ETH market + ShariaEarn HT reference',
      marketSource: market && market.source || 'UNAVAILABLE', marketAvailable: marketIsFresh,
      exchangeRateSource: usdtRate && usdtRate.source || null
    });
  }
  if (path === '/api/transactions' && method === 'GET') {
    const [ledgerRows, deposits, withdrawals, exchanges, positions] = await Promise.all([
      env.DB.prepare(`SELECT id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,note,created_at FROM ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 150`).bind(user.id).all(),
      env.DB.prepare(`SELECT id,asset,amount_units,status,reference_note,method,review_note,created_at,reviewed_at,provider_invoice_id,provider_ref,provider_status,provider_total_units,provider_unique_code,provider_fee_units,provider_net_units,provider_fee_by,provider_qris_type,provider_qris_image,provider_pay_url,provider_expires_at,provider_sandbox,provider_credited_at FROM deposit_requests WHERE user_id=? ORDER BY created_at DESC LIMIT 100`).bind(user.id).all(),
      env.DB.prepare(`SELECT id,asset,amount_units,status,destination,review_note,created_at,reviewed_at FROM withdrawal_requests WHERE user_id=? ORDER BY created_at DESC LIMIT 100`).bind(user.id).all(),
      env.DB.prepare(`SELECT id,from_asset,to_asset,from_units,to_units,from_price_usdt,to_price_usdt,fee_units,created_at FROM exchange_trades WHERE user_id=? ORDER BY created_at DESC LIMIT 100`).bind(user.id).all(),
      env.DB.prepare(`SELECT id,symbol,side,margin_units,quantity_units,multiplier_x,leverage,entry_price,exit_price,pnl_units,status,opened_at,closed_at,settlement_note FROM positions WHERE user_id=? ORDER BY opened_at DESC LIMIT 100`).bind(user.id).all()
    ]);
    const transactions = [];
    for (const row of deposits.results || []) transactions.push({
      id: row.id, type: 'deposit', event_type: 'DEPOSIT', asset: row.asset,
      amount: formatAssetUnits(row.asset, row.amount_units),
      status: row.method === 'DIPAY_QRIS' ? (Number(row.provider_sandbox) === 1 && row.provider_status === 'paid' ? 'sandbox_paid' : String(row.provider_status || 'pending')) : String(row.status || 'PENDING').toLowerCase(),
      detail: JSON.stringify({ referenceNote: row.reference_note, method: row.method, reviewNote: row.review_note,
        invoiceId: row.provider_invoice_id, ref: row.provider_ref, total: row.provider_total_units,
        uniqueCode: row.provider_unique_code, fee: row.provider_fee_units, net: row.provider_net_units,
        feeBy: row.provider_fee_by, qrisType: row.provider_qris_type, qrisImage: row.provider_qris_image,
        payUrl: row.provider_pay_url, expiresAt: row.provider_expires_at, sandbox: Number(row.provider_sandbox) === 1,
        walletCredited: Boolean(row.provider_credited_at) }),
      note: row.method === 'DIPAY_QRIS' ? 'Tagihan QRIS Dipay' : (row.reference_note || row.method),
      available: 0, locked: 0, created_at: row.created_at, reviewed_at: row.reviewed_at
    });
    for (const row of withdrawals.results || []) transactions.push({
      id: row.id, type: 'withdraw', event_type: 'WITHDRAWAL', asset: row.asset,
      amount: formatAssetUnits(row.asset, row.amount_units), status: String(row.status || 'PENDING').toLowerCase(),
      detail: JSON.stringify({ destination: row.destination, reviewNote: row.review_note }),
      note: row.destination, available: 0, locked: 0, created_at: row.created_at, reviewed_at: row.reviewed_at
    });
    for (const row of exchanges.results || []) {
      const sent = formatAssetUnits(row.from_asset, row.from_units);
      const received = formatAssetUnits(row.to_asset, row.to_units);
      transactions.push({
        id: row.id, type: 'exchange', event_type: 'EXCHANGE', asset: row.from_asset, amount: sent, status: 'completed',
        detail: JSON.stringify({ from: row.from_asset, to: row.to_asset, sentAmount: sent, receivedAmount: received, rate: Number(row.from_price_usdt || 0) / Math.max(Number(row.to_price_usdt || 0), Number.EPSILON), fee: formatAssetUnits(row.from_asset, row.fee_units || 0) }),
        note: 'Penukaran aset', available: 0, locked: 0, created_at: row.created_at
      });
    }
    for (const row of positions.results || []) {
      const margin = formatUnits(row.margin_units);
      const profitLoss = formatUnits(row.pnl_units);
      transactions.push({
        id: row.id, type: row.status === 'OPEN' ? 'trade_pending' : 'trade_settled',
        event_type: row.status === 'OPEN' ? 'TRADE_PENDING' : 'TRADE_SETTLED',
        asset: row.symbol, amount: margin, status: row.status === 'OPEN' ? 'pending' : 'settled',
        detail: JSON.stringify({ symbol: row.symbol, direction: String(row.side || '').toLowerCase(), margin, profitLoss, returnedBalance: margin + profitLoss, quantity: formatUnits(row.quantity_units), multiplier: Number(row.multiplier_x || row.leverage || 1), entryPrice: Number(row.entry_price || 0), exitPrice: Number(row.exit_price || 0), settlementNote: row.settlement_note || '' }),
        note: row.settlement_note || 'Posisi trading', available: 0, locked: 0, created_at: row.closed_at || row.opened_at
      });
    }
    const representedIds = new Set(transactions.map(item => item.id));
    for (const row of ledgerRows.results || []) {
      if (['DEMO_CREDIT','REGISTRATION_CREDIT_REVERSED'].includes(String(row.event_type || '').toUpperCase())) continue;
      if (row.reference_id && representedIds.has(row.reference_id)) continue;
      if (['DEPOSIT','WITHDRAWAL','EXCHANGE','TRADE'].includes(String(row.reference_type || '').toUpperCase())) continue;
      const type = row.event_type === 'DEMO_CREDIT' ? 'register' : String(row.event_type || '').toUpperCase().includes('ADMIN') ? 'admin_balance_set' : 'adjustment';
      transactions.push({ ...row, type, status: 'completed', amount: formatAssetUnits(row.asset, Math.abs(Number(row.available_delta || 0))), available: formatAssetUnits(row.asset, row.available_delta), locked: formatAssetUnits(row.asset, row.locked_delta) });
    }
    transactions.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
    return json({ ok: true, transactions: transactions.slice(0, 50) });
  }
  if (path === '/api/mous' && method === 'GET') {
    requireRole(user, ['user']);
    const rows = await env.DB.prepare(`SELECT id,title,document_number,effective_date,status,signature_name,signed_at,created_at,sent_at,
      investor_full_name,investor_phone,investor_address,investment_amount,tenor,body,body_sha256,signature_data_url
      FROM mou_documents WHERE user_id=? ORDER BY created_at DESC LIMIT 50`).bind(user.id).all();
    return json({ ok: true, documents: rows.results || [] });
  }
  if (path.startsWith('/api/mous/') && path.endsWith('/sign') && method === 'POST') {
    requireRole(user, ['user']);
    const id = path.split('/')[3];
    if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('ID MOU tidak valid.', 400, 'INVALID_MOU_ID');
    const body = await readJson(request);
    const signatureDataUrl = String(body.signatureDataUrl || '');
    if (signatureDataUrl.length < 100 || signatureDataUrl.length > 600000 || !/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(signatureDataUrl)) {
      return fail('Tanda tangan harus berupa gambar PNG yang valid dan berukuran maksimal 450 KB.', 400, 'INVALID_MOU_SIGNATURE');
    }
    const document = await env.DB.prepare("SELECT id,title,body_sha256,status,investor_full_name FROM mou_documents WHERE id=? AND user_id=? LIMIT 1").bind(id, user.id).first();
    if (!document) return fail('Dokumen MOU tidak ditemukan.', 404, 'MOU_NOT_FOUND');
    if (document.status !== 'PENDING_SIGNATURE') return fail('Dokumen ini sudah tidak menunggu tanda tangan.', 409, 'MOU_NOT_PENDING');
    const now = new Date().toISOString();
    const signatureSha = await digest(signatureDataUrl);
    const signatureHash = await digest([document.body_sha256, signatureSha, now, user.id].join('|'));
    const update = await env.DB.prepare("UPDATE mou_documents SET status='SIGNED',signature_name=?,signature_data_url=?,signature_sha256=?,signed_at=?,signed_ip=?,signed_user_agent=?,signature_hash=?,updated_at=? WHERE id=? AND user_id=? AND status='PENDING_SIGNATURE'")
      .bind(document.investor_full_name, signatureDataUrl, signatureSha, now, request.headers.get('CF-Connecting-IP') || null, String(request.headers.get('User-Agent') || '').slice(0, 240), signatureHash, now, id, user.id).run();
    if (!(update.meta?.changes > 0)) return fail('MOU sudah diproses. Muat ulang halaman.', 409, 'MOU_ALREADY_PROCESSED');
    await audit(env, user, 'MOU_SIGNED', 'MOU', id, { title: document.title, signatureName: document.investor_full_name, bodyHash: document.body_sha256, signatureSha, signatureHash }, request);
    return json({ ok: true, id, status: 'SIGNED', signedAt: now });
  }
  if (path === '/api/notifications' && method === 'GET') {
    const url = new URL(request.url);
    const unreadOnly = url.searchParams.get('unread') === 'true';
    const rawLimit = Number(url.searchParams.get('limit') || 30);
    if (!Number.isSafeInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) return fail('limit harus 1 sampai 100.', 400, 'INVALID_NOTIFICATION_LIMIT');
    const [rows, unread] = await Promise.all([
      env.DB.prepare(`SELECT id,title,body,type,reference_type,reference_id,is_read,created_at,read_at,
          CASE WHEN reference_type='MOU' AND EXISTS (SELECT 1 FROM mou_documents m WHERE m.id=user_notifications.reference_id AND m.status='PENDING_SIGNATURE') THEN 1 ELSE 0 END AS requires_action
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
  if (path === '/api/deposits' && method === 'POST') {
    const body = await readJson(request);
    const asset = String(body.asset || 'IDR').toUpperCase();
    if (asset !== 'IDR') return fail('Deposit saat ini hanya menerima IDR.');
    const amount = parseAssetUnits(body.amount, asset);
    if (amount < 2000000) return fail('Nominal minimum deposit Rp2.000.000.');
    const method = String(body.method || '').trim().slice(0, 40);
    const proofDataUrl = String(body.proofDataUrl || '');
    const note = String(body.referenceNote || '').trim().slice(0, 180);
    if (!method) return fail('Metode pembayaran wajib dipilih.');
    if (proofDataUrl.length > 1850000 || !isValidDepositProof(proofDataUrl)) return fail('Bukti transfer harus berupa file gambar JPG, PNG, atau WEBP valid maksimal 1,35 MB setelah konversi agar sesuai batas penyimpanan database.');
    const bank = String(body.bank || '').trim().slice(0, 60);
    const accountNumber = String(body.accountNumber || '').replace(/\s/g, '').slice(0, 40);
    const accountName = String(body.accountName || '').trim().slice(0, 80);
    const bankRow = await env.DB.prepare('SELECT bank,account_number,account_name FROM users WHERE id=?').bind(user.id).first();
    const firstBinding = !bankRow?.account_number;
    if (firstBinding && (!bank || accountNumber.length < 5 || accountName.length < 2)) return fail('Bank, nomor rekening, dan nama pemilik wajib diisi pada deposit pertama.');
    const ticket = await beginIdempotency(env, user.id, 'deposit', request, { asset: asset, amount: amount, method: method, note: note, bank: bank, accountNumber: accountNumber, accountName: accountName, proofHash: await digest(proofDataUrl) });
    if (ticket.response) return ticket.response;
    const id = uuid();
    try {
      const result = { ok: true, id: id, status: 'PENDING', message: 'Deposit IDR tercatat. Admin akan memeriksa bukti transfer sebelum saldo ditambahkan.', accountBound: Boolean(firstBinding) };
      const now = new Date().toISOString();
      const auditDetails = { asset: asset, amount: formatAssetUnits(asset, amount), method: method, proofSubmitted: true, firstBankBinding: Boolean(firstBinding), request: auditRequestContext(request) };
      const statements = [];
      if (firstBinding) statements.push(env.DB.prepare("UPDATE users SET bank=?,account_number=?,account_name=?,is_verified=0,updated_at=? WHERE id=? AND (account_number IS NULL OR account_number='')").bind(bank, accountNumber, accountName, now, user.id));
      statements.push(env.DB.prepare("INSERT INTO deposit_requests(id,user_id,asset,amount_units,reference_note,method,proof_data_url) VALUES(?,?,'IDR',?,?,?,?)").bind(id, user.id, amount, note, method, proofDataUrl));
      statements.push(env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='deposit' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND user_id=?)").bind(JSON.stringify(result), now, user.id, ticket.key, id, user.id));
      statements.push(env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'DEPOSIT_REQUESTED','DEPOSIT',?,? WHERE EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND user_id=?)").bind(uuid(), user.id, id, JSON.stringify(auditDetails), id, user.id));
      const batch = await env.DB.batch(statements);
      if (!(batch[statements.length-2]?.meta?.changes > 0) || !(batch[statements.length-1]?.meta?.changes > 0)) throw new Error('Deposit request audit commit did not complete.');
      return json(result, 201);
    } catch (error) { await releaseIdempotency(env, user.id, ticket); throw error; }
  }
  if (path === '/api/withdrawals' && method === 'POST') {
    const body = await readJson(request);
    const asset = String(body.asset || 'IDR').toUpperCase();
    if (asset !== 'IDR') return fail('Saat ini hanya penarikan IDR yang tersedia.');
    if (Number(user.is_verified) !== 1 || !user.bank || !user.account_number || !user.account_name) return fail('Rekening bank belum terikat. Ajukan deposit pertama dengan data rekening dan bukti transfer.', 403, 'BANK_ACCOUNT_NOT_BOUND');
    const amount = parseAssetUnits(body.amount, asset);
    const destination = [user.bank, user.account_number, user.account_name].join(' | ').slice(0, 220);
    const ticket = await beginIdempotency(env, user.id, 'withdrawal', request, { asset: asset, amount: amount, destination: destination });
    if (ticket.response) return ticket.response;
    const id = uuid();
    const now = new Date().toISOString();
    const result = { ok: true, id: id, status: 'PENDING', message: 'Penarikan IDR tercatat. Dana ditahan sampai keputusan admin.' };
    const auditDetails = { asset: asset, amount: formatAssetUnits(asset, amount), destination: destination, request: auditRequestContext(request) };
    const batch = await runIdempotentBatch(env, user.id, ticket, [
      env.DB.prepare("UPDATE wallets SET available_units=available_units-?,locked_units=locked_units+?,updated_at=? WHERE user_id=? AND asset='IDR' AND available_units>=? AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation='withdrawal' AND idempotency_key=? AND status='PROCESSING')").bind(amount, amount, now, user.id, amount, user.id, ticket.key),
      env.DB.prepare("INSERT INTO withdrawal_requests(id,user_id,asset,amount_units,destination) SELECT ?,?,'IDR',?,? WHERE changes()=1").bind(id, user.id, amount, destination),
      env.DB.prepare("INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,'IDR','WITHDRAWAL_HOLD',?,?, 'WITHDRAWAL',?,?, 'Dana IDR ditahan menunggu persetujuan admin' WHERE changes()=1").bind(uuid(), user.id, -amount, amount, id, 'withdraw-hold-' + id),
      env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='withdrawal' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM ledger WHERE reference_type='WITHDRAWAL' AND reference_id=? AND event_type='WITHDRAWAL_HOLD')").bind(JSON.stringify(result), now, user.id, ticket.key, id),
      env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'WITHDRAWAL_REQUESTED','WITHDRAWAL',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE reference_type='WITHDRAWAL' AND reference_id=? AND event_type='WITHDRAWAL_HOLD')").bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
    ]);
    if (!(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0)) { await releaseIdempotency(env, user.id, ticket); return fail('Saldo IDR tersedia tidak mencukupi.', 409, 'INSUFFICIENT_FUNDS'); }
    return json(result, 201);
  }
  if (path === '/api/exchange' && method === 'POST') {
    const body = await readJson(request);
    const fromAsset = String(body.fromAsset || '').toUpperCase();
    const toAsset = String(body.toAsset || '').toUpperCase();
    const isIdrToAsset = fromAsset === 'IDR' && ASSETS.includes(toAsset) && toAsset !== 'IDR';
    const isAssetToIdr = toAsset === 'IDR' && ASSETS.includes(fromAsset) && fromAsset !== 'IDR';
    if (!isIdrToAsset && !isAssetToIdr) return fail('Penukaran hanya tersedia antara IDR dan satu aset wallet.');
    const asset = isIdrToAsset ? toAsset : fromAsset;
    const fromUnits = parseAssetUnits(body.amount, fromAsset);
    let assetRate;
    try { assetRate = await getLiveAssetRateIdr(asset); }
    catch (error) { return fail(error instanceof Error ? error.message : 'Kurs aset belum tersedia.', Number(error && error.status) || 503, error && error.code || 'EXCHANGE_RATE_UNAVAILABLE'); }
    const rateIdr = Number(assetRate && assetRate.rate);
    const rateSource = String(assetRate && assetRate.source || '');
    if (!Number.isFinite(rateIdr) || rateIdr <= 0) return fail('Kurs aset belum tersedia.', 503, 'EXCHANGE_RATE_UNAVAILABLE');
    const sourceAmount = formatAssetUnits(fromAsset, fromUnits);
    const receivedAmount = isIdrToAsset ? sourceAmount / rateIdr : sourceAmount * rateIdr;
    const targetScale = toAsset === 'IDR' ? 1 : UNIT;
    const toUnits = Math.round(receivedAmount * targetScale);
    const feeUnits = 0;
    const usdtRate = asset === 'USDT' ? rateIdr : Number(rateIdr / (Number(assetRate && assetRate.priceUsdt) || 1));
    const assetPriceUsdt = asset === 'USDT' ? 1 : Number(assetRate && assetRate.priceUsdt || rateIdr / usdtRate);
    const fromPrice = fromAsset === 'IDR' ? 1 / usdtRate : assetPriceUsdt;
    const toPrice = toAsset === 'IDR' ? 1 / usdtRate : assetPriceUsdt;
    if (!Number.isSafeInteger(toUnits) || toUnits <= 0) return fail('Hasil konversi tidak valid.', 400, 'INVALID_EXCHANGE_RESULT');
    const ticket = await beginIdempotency(env, user.id, 'exchange', request, { fromAsset, toAsset, fromUnits });
    if (ticket.response) return ticket.response;
    const id = uuid();
    const now = new Date().toISOString();
    const result = {
      ok: true, id, fromAsset, toAsset,
      from: formatAssetUnits(fromAsset, fromUnits), to: formatAssetUnits(toAsset, toUnits),
      receivedAmount: formatAssetUnits(toAsset, toUnits),
      fee: formatAssetUnits(fromAsset, feeUnits), fromPrice, toPrice,
      exchangeRate: rateIdr, exchangeRateSource: rateSource
    };
    const auditDetails = { fromAsset, toAsset, from: result.from, to: result.to, fee: result.fee,
      exchangeRate: rateIdr, exchangeRateSource: rateSource, request: auditRequestContext(request) };
    const batch = await runIdempotentBatch(env, user.id, ticket, [
      env.DB.prepare(`UPDATE wallets SET available_units=available_units-?,updated_at=? WHERE user_id=? AND asset=? AND available_units>=? AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation='exchange' AND idempotency_key=? AND status='PROCESSING')`).bind(fromUnits, now, user.id, fromAsset, fromUnits, user.id, ticket.key),
      env.DB.prepare(`UPDATE wallets SET available_units=available_units+?,updated_at=? WHERE user_id=? AND asset=? AND changes()=1`).bind(toUnits, now, user.id, toAsset),
      env.DB.prepare(`INSERT INTO exchange_trades(id,user_id,from_asset,to_asset,from_units,to_units,from_price_usdt,to_price_usdt,fee_units) SELECT ?,?,?,?,?,?,?,?,? WHERE changes()=1`).bind(id, user.id, fromAsset, toAsset, fromUnits, toUnits, fromPrice, toPrice, feeUnits),
      env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,?,'EXCHANGE_OUT',?,?,?,?,'Exchange debit tanpa biaya tersembunyi' WHERE EXISTS(SELECT 1 FROM exchange_trades WHERE id=?)`).bind(uuid(), user.id, fromAsset, -fromUnits, 'EXCHANGE', id, `exchange-out-${id}`, id),
      env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,?,'EXCHANGE_IN',?,?,?,?,'Hasil konversi berdasarkan kurs ShariaEarn' WHERE EXISTS(SELECT 1 FROM exchange_trades WHERE id=?)`).bind(uuid(), user.id, toAsset, toUnits, 'EXCHANGE', id, `exchange-in-${id}`, id),
      env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='exchange' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM exchange_trades WHERE id=?)").bind(JSON.stringify(result), now, user.id, ticket.key, id),
      env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'EXCHANGE_EXECUTED','EXCHANGE',?,? WHERE EXISTS(SELECT 1 FROM exchange_trades WHERE id=?)").bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
    ]);
    if (!(batch[2]?.meta?.changes > 0) || !(batch[5]?.meta?.changes > 0) || !(batch[6]?.meta?.changes > 0)) {
      await releaseIdempotency(env, user.id, ticket);
      return fail('Saldo sumber tidak mencukupi atau transaksi gagal.', 409, 'INSUFFICIENT_FUNDS');
    }
    return json(result);
  }
  if (path === '/api/trading/positions' && method === 'GET') {
    const rows = await env.DB.prepare("SELECT * FROM positions WHERE user_id=? ORDER BY opened_at DESC LIMIT 100").bind(user.id).all();
    const positions = (rows.results || []).map(p => ({
      ...p,
      margin: formatUnits(p.margin_units),
      quantity: formatUnits(p.quantity_units),
      hands: formatUnits(p.hands_units || 0),
      multiplier: Number(p.multiplier_x || p.leverage || 1),
      direction: String(p.side || '').toLowerCase(),
      statusLabel: p.status === 'OPEN' ? 'pending' : 'settled',
      pnl: formatUnits(p.pnl_units || 0),
      returnedBalance: formatUnits(Number(p.margin_units || 0) + Number(p.pnl_units || 0))
    }));
    return json({ ok: true, positions });
  }
  if (path === '/api/trading/open' && method === 'POST') {
    const rate = await consumeTradeOpenRateLimit(env, user.id);
    if (!rate.allowed) return fail('Maksimal 30 pengajuan Trade dalam 60 detik. Coba lagi setelah jendela pembatasan berakhir.', 429, 'TRADE_RATE_LIMITED', { 'Retry-After': String(rate.retryAfter) });
    const body = await readJson(request);
    const symbol = String(body.symbol || '').trim().toUpperCase();
    const side = String(body.side || body.direction || '').trim().toUpperCase();
    const quantityText = String(body.quantity ?? '').trim().replace(',', '.');
    const multiplierText = String(body.multiplier ?? '').trim().replace(',', '.');
    const multiplier = Number(multiplierText);
    const tanganSizes = { PAXG: 0.20, BTC: 0.001, ETH: 0.01, BNB: 0.01, SOL: 0.1, XRP: 10, GOLD: 0.01 };
    const fixedMultipliers = LEVERAGE_OPTIONS;
    if (!Object.prototype.hasOwnProperty.call(tanganSizes, symbol) || !['LONG', 'SHORT'].includes(side)) return fail('Instrumen atau arah posisi tidak valid.', 400, 'INVALID_TRADE_CONTRACT');
    if (!/^(?:0|[1-9]\d{0,6})(?:\.\d{1,8})?$/.test(quantityText)) return fail('Jumlah tangan tidak valid.', 400, 'INVALID_HANDS');
    const handsUnits = parseUnits(quantityText), hands = formatUnits(handsUnits);
    if (handsUnits <= 0 || hands > 1000000) return fail('Jumlah tangan harus lebih dari 0 dan maksimal 1.000.000.', 400, 'INVALID_HANDS');
    if (!/^(?:5|10|20|40|80|160)$/.test(multiplierText) || !fixedMultipliers.includes(multiplier)) return fail('Leverage hanya mendukung 5X, 10X, 20X, 40X, 80X, dan 160X.', 400, 'INVALID_MULTIPLIER');
    const ticket = await beginIdempotency(env, user.id, 'trade-open', request, { symbol, side, handsUnits, multiplier });
    if (ticket.response) return ticket.response;
    try {
      const market = await getLiveTradeMarketData(symbol, '1m');
      if (market.stale || !Number.isFinite(market.price) || market.price <= 0) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Harga pasar terlalu lama atau tidak tersedia. Trade ditolak.', 503, 'STALE_MARKET_DATA');
      }
      const quantity = hands * tanganSizes[symbol];
      const margin = Math.round((quantity * market.price / multiplier + Number.EPSILON) * 10000) / 10000;
      const expectedPrice = Number(body.expectedPrice);
      const expectedMargin = Number(body.expectedMargin);
      const hasExpectedQuote = body.expectedPrice !== undefined || body.expectedMargin !== undefined;
      if (hasExpectedQuote && !isTradeQuoteWithinTolerance(expectedPrice, expectedMargin, market.price, margin)) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Harga bergerak lebih dari batas toleransi 0,25% dari konfirmasi. Periksa harga terbaru dan konfirmasikan kembali.', 409, 'TRADE_QUOTE_CHANGED');
      }
      if (!Number.isFinite(margin) || margin <= 0 || margin > 999999999999) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Margin hasil perhitungan berada di luar batas wallet.', 400, 'INVALID_MARGIN');
      }
      const marginUnits = parseUnits(margin.toFixed(4)), quantityUnits = Math.round(quantity * UNIT);
      if (quantityUnits <= 0) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Jumlah tangan terlalu kecil untuk presisi aset yang didukung.', 400, 'QUANTITY_BELOW_PRECISION');
      }
      const legacyLeverage = Math.max(1, Math.min(10, Math.round(multiplier))), feeUnits = 0;
      const id = uuid(), now = new Date().toISOString();
      const result = { ok: true, id, symbol, side, hands: formatUnits(handsUnits), tanganSize: tanganSizes[symbol],
        multiplier, margin: formatUnits(marginUnits), quantity: formatUnits(quantityUnits), entryPrice: market.price,
        marketSource: market.source, marketUpdatedAt: market.updatedAt, fee: formatUnits(feeUnits), status: 'OPEN', mode: 'SANDBOX' };
      const auditDetails = { symbol, side, hands: formatUnits(handsUnits), tanganSize: tanganSizes[symbol],
        multiplier, margin: formatUnits(marginUnits), quantity: formatUnits(quantityUnits),
        entryPrice: market.price, marketSource: market.source, marketUpdatedAt: market.updatedAt, mode: 'SANDBOX',
        request: auditRequestContext(request) };
      const batch = await env.DB.batch([
        env.DB.prepare("UPDATE wallets SET available_units=available_units-?,locked_units=locked_units+?,updated_at=? WHERE user_id=? AND asset='USDT' AND available_units>=? AND available_units>=? AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation='trade-open' AND idempotency_key=? AND status='PROCESSING')")
          .bind(marginUnits, marginUnits, now, user.id, marginUnits, 500000000, user.id, ticket.key),
        env.DB.prepare("INSERT INTO positions(id,user_id,symbol,side,margin_units,leverage,quantity_units,entry_price,fee_units,hands_units,multiplier_x,market_source,market_updated_at,balance_before_units) SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,(SELECT available_units+locked_units FROM wallets WHERE user_id=? AND asset='USDT') WHERE changes()=1")
          .bind(id, user.id, symbol, side, marginUnits, legacyLeverage, quantityUnits, market.price, feeUnits, handsUnits, multiplier, market.source, market.updatedAt, user.id),
        env.DB.prepare("INSERT OR IGNORE INTO user_notifications(id,user_id,title,body,type,reference_type,reference_id,dedupe_key) SELECT ?,?,'Trade Dibuka',?,'info','POSITION',?,? WHERE EXISTS(SELECT 1 FROM positions WHERE id=?)")
          .bind(uuid(), user.id, 'Posisi ' + side + ' ' + symbol + '/USDT dibuka: ' + formatUnits(handsUnits) + ' tangan, pengganda ' + multiplier + 'X, harga masuk ' + market.price + ' USDT, margin ' + formatUnits(marginUnits) + ' USDT. Menunggu penyelesaian Admin.', id, 'trade-open:' + id, id),
        env.DB.prepare("INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,'USDT','TRADE_MARGIN_LOCK',?,?,'POSITION',?,?,? WHERE EXISTS(SELECT 1 FROM positions WHERE id=?)")
          .bind(uuid(), user.id, -marginUnits, marginUnits, id, 'trade-margin-' + id, side + ' ' + symbol + ' margin locked', id),
        env.DB.prepare("INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,'USDT','TRADE_FEE',?,?,?,?,'Biaya pembukaan posisi' WHERE EXISTS(SELECT 1 FROM positions WHERE id=?)")
          .bind(uuid(), user.id, -feeUnits, 'POSITION', id, 'trade-fee-' + id, id),
        env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='trade-open' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM positions WHERE id=?)")
          .bind(JSON.stringify(result), now, user.id, ticket.key, id),
        env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'TRADE_OPENED','POSITION',?,? WHERE EXISTS(SELECT 1 FROM positions WHERE id=?)")
          .bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
      ]);
      if (!(batch[1]?.meta?.changes > 0) || !(batch[5]?.meta?.changes > 0)) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Saldo USDT tidak mencukupi untuk margin atau saldo minimum 5 USDT.', 409, 'INSUFFICIENT_FUNDS');
      }
      return json(result, 201);
    } catch (error) {
      await releaseIdempotency(env, user.id, ticket);
      throw error;
    }
  }
  const closeMatch = path.match(/^\/api\/trading\/positions\/([0-9a-f-]+)\/close$/i);
  if (closeMatch && method === 'POST') return fail('Trade menunggu penyelesaian admin.', 403, 'ADMIN_SETTLEMENT_REQUIRED');
  if (path === '/api/owner/bootstrap' && method === 'POST') {
    if (env.OWNER_USERNAME && env.OWNER_PASSWORD) return fail('Gunakan halaman login Owner terpisah.', 403, 'OWNER_LOGIN_SEPARATE');
    if (user.role === 'owner') return fail('Akun ini sudah menjadi owner.', 409, 'OWNER_ALREADY_INITIALIZED');
    if (user.role !== 'user') return fail('Hanya akun Member yang dapat diinisialisasi sebagai Owner utama.', 403, 'OWNER_BOOTSTRAP_ROLE_FORBIDDEN');
    const body = await readJson(request);
    const supplied = String(body.bootstrapKey || '');
    if (!env.BINER_BOOTSTRAP_KEY || supplied.length < 32 || supplied !== env.BINER_BOOTSTRAP_KEY) return fail('Kode bootstrap tidak valid.', 403, 'INVALID_BOOTSTRAP_KEY');
    const ownerTokenBytes = crypto.getRandomValues(new Uint8Array(32));
    const ownerToken = Array.from(ownerTokenBytes, byte => byte.toString(16).padStart(2, '0')).join('');
    const ownerTokenHash = await digest(ownerToken);
    const ownerExpiresAt = new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString();
    const updatedAt = new Date().toISOString();
    const auditDetails = JSON.stringify({ request: auditRequestContext(request) });
    const bootstrapResults = await env.DB.batch([
      env.DB.prepare(`INSERT INTO owner_guard(singleton_id,owner_user_id) VALUES(1,?) ON CONFLICT(singleton_id) DO NOTHING`).bind(user.id),
      env.DB.prepare(`UPDATE users SET role='owner',updated_at=? WHERE id=? AND role='user' AND status='ACTIVE'
        AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)`).bind(updatedAt, user.id, user.id),
      env.DB.prepare(`INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json)
        SELECT ?,?,'OWNER_BOOTSTRAPPED','USER',?,? WHERE changes()=1
        AND EXISTS (SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE')
        AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)`)
        .bind(uuid(), user.id, user.id, auditDetails, user.id, user.id),
      env.DB.prepare(`INSERT INTO sessions (token_hash,user_id,expires_at)
        SELECT ?,?,? WHERE changes()=1
        AND EXISTS (SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE')
        AND EXISTS (SELECT 1 FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?)`)
        .bind(ownerTokenHash, user.id, ownerExpiresAt, user.id, user.id),
      env.DB.prepare(`DELETE FROM owner_guard WHERE singleton_id=1 AND owner_user_id=?
        AND NOT EXISTS (SELECT 1 FROM users WHERE id=? AND role='owner' AND status='ACTIVE')`).bind(user.id, user.id)
    ]);
    if (!(bootstrapResults[1]?.meta?.changes > 0) ||
        !(bootstrapResults[2]?.meta?.changes > 0) ||
        !(bootstrapResults[3]?.meta?.changes > 0)) {
      const ownerGuard = await env.DB.prepare('SELECT owner_user_id FROM owner_guard WHERE singleton_id=1').first();
      if (ownerGuard?.owner_user_id && ownerGuard.owner_user_id !== user.id) {
        return fail('Owner utama sudah ditetapkan.', 409, 'OWNER_ALREADY_INITIALIZED');
      }
      return fail('Inisialisasi Owner tidak dapat diselesaikan. Periksa status akun dan coba kembali.', 409, 'OWNER_BOOTSTRAP_CONFLICT');
    }
    return json({ ok: true, role: 'owner', message: 'Owner Biner berhasil diinisialisasi.' }, 200, {
      'Set-Cookie': sessionCookie(ownerToken, 4 * 60 * 60, 'biner_owner_session', 'Strict')
    });
  }

  if (path.startsWith('/api/admin/') || path.startsWith('/api/owner/')) {
    requireRole(user, path.startsWith('/api/admin/') ? ['admin'] : ['owner']);
    if (path === '/api/owner/wallets' && method === 'GET') {
      const rows = await env.DB.prepare(`SELECT u.id AS user_id,u.display_name,u.phone,w.asset,w.available_units,w.locked_units,
        COALESCE(l.available_delta,0) AS ledger_available_units,COALESCE(l.locked_delta,0) AS ledger_locked_units,
        COALESCE(l.ledger_entries,0) AS ledger_entries
        FROM (SELECT user_id,asset FROM wallets UNION SELECT user_id,asset FROM ledger) k
        JOIN users u ON u.id=k.user_id
        LEFT JOIN wallets w ON w.user_id=k.user_id AND w.asset=k.asset
        LEFT JOIN (SELECT user_id,asset,SUM(available_delta) AS available_delta,SUM(locked_delta) AS locked_delta,COUNT(*) AS ledger_entries
          FROM ledger GROUP BY user_id,asset) l ON l.user_id=k.user_id AND l.asset=k.asset
        WHERE u.role='user' ORDER BY u.display_name,k.asset LIMIT 2000`).all();
      const wallets = (rows.results || []).map(row => {
        const available = Number(row.available_units || 0), locked = Number(row.locked_units || 0);
        const ledgerAvailable = Number(row.ledger_available_units || 0), ledgerLocked = Number(row.ledger_locked_units || 0);
        return {
          userId: row.user_id, displayName: row.display_name, phone: row.phone, asset: row.asset,
          available: formatAssetUnits(row.asset, available), locked: formatAssetUnits(row.asset, locked),
          ledgerAvailable: formatAssetUnits(row.asset, ledgerAvailable), ledgerLocked: formatAssetUnits(row.asset, ledgerLocked),
          availableDiff: formatAssetUnits(row.asset, available-ledgerAvailable),
          lockedDiff: formatAssetUnits(row.asset, locked-ledgerLocked),
          synchronized: available===ledgerAvailable && locked===ledgerLocked,
          ledgerEntries: Number(row.ledger_entries || 0)
        };
      });
      return json({ ok: true, wallets, summary: {
        users: new Set(wallets.map(row => row.userId)).size,
        walletRows: wallets.length,
        discrepancies: wallets.filter(row => !row.synchronized).length
      }});
    }
    if (path === '/api/owner/activity' && method === 'GET') {
      requireRole(user, ['owner']);
      const url = new URL(request.url);
      const requestedType = String(url.searchParams.get('type') || 'all');
      const type = ['all','deposit','withdraw'].includes(requestedType) ? requestedType : 'all';
      const rawLimit = Number(url.searchParams.get('limit') || 50);
      const rawOffset = Number(url.searchParams.get('offset') || 0);
      if (!Number.isSafeInteger(rawLimit) || rawLimit < 1 || rawLimit > 100) return fail('limit harus 1 sampai 100.', 400);
      if (!Number.isSafeInteger(rawOffset) || rawOffset < 0 || rawOffset > 100000) return fail('offset harus 0 sampai 100000.', 400);
      const dateFrom = String(url.searchParams.get('from') || '').trim();
      const dateTo = String(url.searchParams.get('to') || '').trim();
      const search = String(url.searchParams.get('search') || '').trim();
      const validDate = value => {
        if (!value) return true;
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
        const parsed = new Date(value + 'T00:00:00.000Z');
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0,10) === value;
      };
      if (!validDate(dateFrom) || !validDate(dateTo) || (dateFrom && dateTo && dateFrom > dateTo)) return fail('Rentang tanggal tidak valid.', 400);
      if (search.length > 100) return fail('Kata pencarian maksimal 100 karakter.', 400);
      const cte = `WITH completed AS (
        SELECT d.id,'deposit' AS type,d.asset,d.amount_units,d.status,d.created_at,d.reviewed_at,d.reviewed_by,d.review_note,
          CASE WHEN d.proof_data_url IS NOT NULL AND length(d.proof_data_url)>0 THEN 1 ELSE 0 END AS proof_available,
          u.display_name AS user_name,u.bank,u.account_number,u.account_name,u.phone AS user_phone,NULL AS destination,
          (SELECT l.id FROM ledger l WHERE l.reference_type='DEPOSIT' AND l.reference_id=d.id AND l.event_type='DEPOSIT_CREDIT' ORDER BY l.created_at DESC LIMIT 1) AS ledger_reference,
          (SELECT l.note FROM ledger l WHERE l.reference_type='DEPOSIT' AND l.reference_id=d.id AND l.event_type='DEPOSIT_CREDIT' ORDER BY l.created_at DESC LIMIT 1) AS ledger_note,
          (SELECT json_extract(a.metadata_json,'$.request.ip') FROM audit_logs a WHERE a.entity_id=d.id AND a.action='DEPOSIT_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_ip,
          (SELECT json_extract(a.metadata_json,'$.request.city') FROM audit_logs a WHERE a.entity_id=d.id AND a.action='DEPOSIT_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_city,
          (SELECT json_extract(a.metadata_json,'$.request.region') FROM audit_logs a WHERE a.entity_id=d.id AND a.action='DEPOSIT_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_region,
          (SELECT json_extract(a.metadata_json,'$.request.country') FROM audit_logs a WHERE a.entity_id=d.id AND a.action='DEPOSIT_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_country,
          (SELECT json_extract(a.metadata_json,'$.request.ip') FROM audit_logs a WHERE a.entity_id=d.id AND a.action IN ('DEPOSIT_APPROVED','DEPOSIT_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_ip,
          (SELECT json_extract(a.metadata_json,'$.request.city') FROM audit_logs a WHERE a.entity_id=d.id AND a.action IN ('DEPOSIT_APPROVED','DEPOSIT_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_city,
          (SELECT json_extract(a.metadata_json,'$.request.region') FROM audit_logs a WHERE a.entity_id=d.id AND a.action IN ('DEPOSIT_APPROVED','DEPOSIT_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_region,
          (SELECT json_extract(a.metadata_json,'$.request.country') FROM audit_logs a WHERE a.entity_id=d.id AND a.action IN ('DEPOSIT_APPROVED','DEPOSIT_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_country
        FROM deposit_requests d JOIN users u ON u.id=d.user_id
        UNION ALL
        SELECT w.id,'withdraw' AS type,w.asset,w.amount_units,w.status,w.created_at,w.reviewed_at,w.reviewed_by,w.review_note,
          CASE WHEN w.payout_proof_data_url IS NOT NULL AND length(w.payout_proof_data_url)>0 THEN 1 ELSE 0 END AS proof_available,
          u.display_name AS user_name,u.bank,u.account_number,u.account_name,u.phone AS user_phone,w.destination AS destination,
          (SELECT l.id FROM ledger l WHERE l.reference_type='WITHDRAWAL' AND l.reference_id=w.id AND l.event_type='WITHDRAWAL_SETTLED' ORDER BY l.created_at DESC LIMIT 1) AS ledger_reference,
          (SELECT l.note FROM ledger l WHERE l.reference_type='WITHDRAWAL' AND l.reference_id=w.id AND l.event_type='WITHDRAWAL_SETTLED' ORDER BY l.created_at DESC LIMIT 1) AS ledger_note,
          (SELECT json_extract(a.metadata_json,'$.request.ip') FROM audit_logs a WHERE a.entity_id=w.id AND a.action='WITHDRAWAL_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_ip,
          (SELECT json_extract(a.metadata_json,'$.request.city') FROM audit_logs a WHERE a.entity_id=w.id AND a.action='WITHDRAWAL_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_city,
          (SELECT json_extract(a.metadata_json,'$.request.region') FROM audit_logs a WHERE a.entity_id=w.id AND a.action='WITHDRAWAL_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_region,
          (SELECT json_extract(a.metadata_json,'$.request.country') FROM audit_logs a WHERE a.entity_id=w.id AND a.action='WITHDRAWAL_REQUESTED' ORDER BY a.created_at DESC LIMIT 1) AS user_country,
          (SELECT json_extract(a.metadata_json,'$.request.ip') FROM audit_logs a WHERE a.entity_id=w.id AND a.action IN ('WITHDRAWAL_APPROVED','WITHDRAWAL_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_ip,
          (SELECT json_extract(a.metadata_json,'$.request.city') FROM audit_logs a WHERE a.entity_id=w.id AND a.action IN ('WITHDRAWAL_APPROVED','WITHDRAWAL_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_city,
          (SELECT json_extract(a.metadata_json,'$.request.region') FROM audit_logs a WHERE a.entity_id=w.id AND a.action IN ('WITHDRAWAL_APPROVED','WITHDRAWAL_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_region,
          (SELECT json_extract(a.metadata_json,'$.request.country') FROM audit_logs a WHERE a.entity_id=w.id AND a.action IN ('WITHDRAWAL_APPROVED','WITHDRAWAL_REJECTED') ORDER BY a.created_at DESC LIMIT 1) AS reviewer_country
        FROM withdrawal_requests w JOIN users u ON u.id=w.user_id
      )`;
      const where = ` WHERE completed.status='APPROVED'
        AND (?='all' OR completed.type=?)
        AND (?='' OR substr(COALESCE(completed.reviewed_at,completed.created_at),1,10)>=?)
        AND (?='' OR substr(COALESCE(completed.reviewed_at,completed.created_at),1,10)<=?)
        AND (?='' OR instr(lower(completed.id),lower(?))>0 OR instr(lower(COALESCE(completed.user_phone,'')),lower(?))>0 OR instr(lower(COALESCE(completed.bank,'')),lower(?))>0 OR instr(lower(COALESCE(completed.account_number,'')),lower(?))>0 OR (?<>'' AND instr(CAST(completed.amount_units AS TEXT),?)>0))`;
      const searchAmount=search.replace(/[^0-9]/g,'');
      const binds = [type,type,dateFrom,dateFrom,dateTo,dateTo,search,search,search,search,search,searchAmount,searchAmount];
      const [countRow,pageRows,depositSummary,withdrawSummary] = await Promise.all([
        env.DB.prepare(cte + ' SELECT COUNT(*) AS total FROM completed' + where).bind(...binds).first(),
        env.DB.prepare(cte + ` SELECT completed.*,COALESCE(reviewer.display_name,completed.reviewed_by,'Admin') AS reviewer_name
          FROM completed LEFT JOIN users reviewer ON reviewer.id=completed.reviewed_by` + where + ' ORDER BY COALESCE(completed.reviewed_at,completed.created_at) DESC,completed.created_at DESC LIMIT ? OFFSET ?')
          .bind(...binds,rawLimit,rawOffset).all(),
        env.DB.prepare("SELECT COUNT(*) AS count,COALESCE(SUM(amount_units),0) AS amount FROM deposit_requests WHERE status='APPROVED'").first(),
        env.DB.prepare("SELECT asset,COUNT(*) AS count,COALESCE(SUM(amount_units),0) AS amount FROM withdrawal_requests WHERE status='APPROVED' GROUP BY asset ORDER BY asset").all()
      ]);
      const items = (pageRows.results || []).map(row => {
        const phone = String(row.user_phone || '');
        const account = String(row.account_number || '');
        return {
          id: row.id, type: row.type, amount: formatAssetUnits(row.asset,row.amount_units),
          status: row.status, asset: row.asset, bank: row.bank || null, accountName: row.account_name || null,
          destination: row.destination || null, proofAvailable:Number(row.proof_available)===1, userName: row.user_name || null,
          accountNumber: account || null,
          reviewedBy: row.reviewer_name || null, reviewedAt: row.reviewed_at || null, reviewNote: row.review_note || null,
          createdAt: row.created_at, ledgerReference: row.ledger_reference || null, ledgerNote: row.ledger_note || null,
          userPhone: phone ? (phone.length <= 4 ? '••••' : '••••••' + phone.slice(-4)) : null,
          userIp: row.user_ip || null, userCity: row.user_city || null, userRegion: row.user_region || null, userCountry: row.user_country || null,
          reviewerIp: row.reviewer_ip || null, reviewerCity: row.reviewer_city || null, reviewerRegion: row.reviewer_region || null, reviewerCountry: row.reviewer_country || null
        };
      });
      return json({
        ok: true,
        data: {
          items, total: Number(countRow?.total || 0), limit: rawLimit, offset: rawOffset,
          summary: {
            deposits: { count: Number(depositSummary?.count || 0), amount: Number(depositSummary?.amount || 0) },
            withdrawals: { count: (withdrawSummary.results || []).reduce((sum,row)=>sum+Number(row.count||0),0),
              byAsset: (withdrawSummary.results || []).map(row=>({ asset:row.asset,amount:formatAssetUnits(row.asset,row.amount),count:Number(row.count||0) })) }
          }
        }
      });
    }
    
    if (path === '/api/admin/trades' && method === 'GET') {
      requireRole(user, ['admin']);
      const rows = await env.DB.prepare("SELECT p.*,u.phone,u.display_name FROM positions p JOIN users u ON u.id=p.user_id WHERE p.status='OPEN' ORDER BY p.opened_at ASC LIMIT 300").all();
      return json({ ok: true, trades: (rows.results || []).map(function(p) { return { ...p, margin: formatUnits(p.margin_units), quantity: formatUnits(p.quantity_units) }; }) });
    }
    const tradeSettlement = path.match(/^\/api\/admin\/trades\/([0-9a-f-]+)\/settle$/i);
    if (tradeSettlement && method === 'POST') {
      requireRole(user, ['admin']);
      const id = tradeSettlement[1];
      const body = await readJson(request);
      const pnlText = String(body.profitLoss === undefined ? '' : body.profitLoss).trim().replace(',', '.');
      if (!/^-?(?:0|[1-9]\d{0,11})(?:\.\d{1,8})?$/.test(pnlText)) return fail('Nilai profit/loss tidak valid.');
      const negative = pnlText.startsWith('-');
      const magnitudeText = negative ? pnlText.slice(1) : pnlText;
      const pnlMagnitude = Number(magnitudeText) === 0 ? 0 : parseUnits(magnitudeText);
      const pnlUnits = negative ? -pnlMagnitude : pnlMagnitude;
      const note = String(body.note || '').trim().slice(0, 180);
      const ticket = await beginIdempotency(env, user.id, 'trade-settlement', request, { id: id, pnlUnits: pnlUnits, note: note });
      if (ticket.response) return ticket.response;
      let position, settlementWallet;
      try {
        position = await env.DB.prepare("SELECT * FROM positions WHERE id=? AND status='OPEN' LIMIT 1").bind(id).first();
        if (position) settlementWallet = await env.DB.prepare("SELECT available_units,locked_units FROM wallets WHERE user_id=? AND asset='USDT' LIMIT 1").bind(position.user_id).first();
      } catch (error) {
        await releaseIdempotency(env, user.id, ticket);
        throw error;
      }
      if (!position) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Trade tidak ditemukan atau sudah diselesaikan.', 404, 'TRADE_NOT_PENDING');
      }
      if (!settlementWallet || Number(settlementWallet.locked_units) < Number(position.margin_units)) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Saldo margin terkunci tidak valid.', 409, 'TRADE_MARGIN_MISMATCH');
      }
      const returnedUnits = Number(position.margin_units) + pnlUnits;
      if (Number(settlementWallet.available_units) + returnedUnits < 0) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Saldo USDT tersedia tidak mencukupi untuk menutup kerugian ini.', 400, 'INSUFFICIENT_SETTLEMENT_BALANCE');
      }
      const exitPrice = null;
      const now = new Date().toISOString();
      const result = { ok: true, id: id, status: 'CLOSED', margin: formatUnits(position.margin_units), profitLoss: formatUnits(pnlUnits), returnedBalance: formatUnits(returnedUnits) };
      const auditDetails = { userId: position.user_id, pnl: formatUnits(pnlUnits), returned: formatUnits(returnedUnits), note,
        request: auditRequestContext(request) };
      let batch;
      try {
        batch = await env.DB.batch([
        env.DB.prepare("UPDATE positions SET status='CLOSED',exit_price=?,pnl_units=?,closed_at=?,settlement_note=?,settled_by=?,settled_at=? WHERE id=? AND status='OPEN' AND EXISTS(SELECT 1 FROM wallets WHERE user_id=positions.user_id AND asset='USDT' AND locked_units>=positions.margin_units AND available_units + ? >= 0) AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation='trade-settlement' AND idempotency_key=? AND status='PROCESSING')").bind(exitPrice, pnlUnits, now, note, user.id, now, id, returnedUnits, user.id, ticket.key),
        env.DB.prepare("UPDATE wallets SET locked_units=locked_units-?,available_units=available_units+?,updated_at=? WHERE user_id=? AND asset='USDT' AND changes()=1").bind(position.margin_units, returnedUnits, now, position.user_id),
        env.DB.prepare("INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note) SELECT ?,?,'USDT','TRADE_SETTLEMENT',?,?,'POSITION',?,?,? WHERE changes()=1").bind(uuid(), position.user_id, returnedUnits, -position.margin_units, id, 'trade-settle-' + id, note || 'Trade diselesaikan oleh admin'),
        env.DB.prepare("INSERT OR IGNORE INTO user_notifications(id,user_id,title,body,type,reference_type,reference_id,dedupe_key) SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE idempotency_key=? AND event_type='TRADE_SETTLEMENT')")
          .bind(uuid(), position.user_id, pnlUnits > 0 ? 'Trade Profit' : pnlUnits < 0 ? 'Trade Loss' : 'Trade Impas',
            'Trade ' + position.side + ' ' + position.symbol + '/USDT selesai. Margin ' + formatUnits(position.margin_units) +
            ' USDT, P/L ' + (pnlUnits > 0 ? '+' : '') + formatUnits(pnlUnits) + ' USDT, saldo dikembalikan ' +
            formatUnits(returnedUnits) + ' USDT.' + (note ? ' Catatan Admin: ' + note : ''),
            pnlUnits > 0 ? 'success' : pnlUnits < 0 ? 'warning' : 'info', 'POSITION', id, 'trade-settled:' + id, 'trade-settle-' + id),
        env.DB.prepare("UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=? WHERE user_id=? AND operation='trade-settlement' AND idempotency_key=? AND status='PROCESSING' AND EXISTS(SELECT 1 FROM ledger WHERE idempotency_key=? AND event_type='TRADE_SETTLEMENT')")
          .bind(JSON.stringify(result), now, user.id, ticket.key, 'trade-settle-' + id),
        env.DB.prepare("INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'TRADE_SETTLED','POSITION',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE idempotency_key=? AND event_type='TRADE_SETTLEMENT')")
          .bind(uuid(), user.id, id, JSON.stringify(auditDetails), 'trade-settle-' + id)
        ]);
      } catch (error) {
        await releaseIdempotency(env, user.id, ticket);
        throw error;
      }
      if (!(batch[1]?.meta?.changes > 0) || !(batch[4]?.meta?.changes > 0)) { await releaseIdempotency(env, user.id, ticket); return fail('Trade sudah diproses atau saldo margin terkunci tidak konsisten.', 409); }
      return json(result);
    }
    if (path === '/api/admin/mous' && method === 'GET') {
      requireRole(user, ['admin']);
      const includeSignature = new URL(request.url).searchParams.get('includeSignature') === 'true';
      const signatureColumn = includeSignature ? 'm.signature_data_url,' : '';
      const rows = await env.DB.prepare(`SELECT m.id,m.user_id,m.title,m.document_number,m.effective_date,m.body_sha256,m.status,m.signature_name,${signatureColumn}m.signature_sha256,m.signature_hash,m.signed_at,m.created_at,m.sent_at,m.admin_acknowledged_at,
        m.investor_full_name,m.investor_phone,m.investor_address,m.investment_amount,m.tenor,u.display_name,u.phone
        FROM mou_documents m JOIN users u ON u.id=m.user_id ORDER BY m.created_at DESC LIMIT 100`).all();
      return json({ ok: true, documents: rows.results || [] });
    }
    const adminMouDetail = path.match(/^\/api\/admin\/mous\/([0-9a-f-]{36})$/i);
    if (adminMouDetail && method === 'GET') {
      requireRole(user, ['admin']);
      const document = await env.DB.prepare('SELECT m.*,u.display_name,u.phone FROM mou_documents m JOIN users u ON u.id=m.user_id WHERE m.id=? LIMIT 1').bind(adminMouDetail[1]).first();
      if (!document) return fail('Dokumen MOU tidak ditemukan.', 404, 'MOU_NOT_FOUND');
      return json({ ok: true, document });
    }
    if (path === '/api/admin/mous' && method === 'POST') {
      requireRole(user, ['admin']);
      const body = await readJson(request);
      const id = uuid(), now = new Date().toISOString();
      const requestedDocumentNumber = String(body.documentNumber || '').trim();
      const documentNumber = requestedDocumentNumber || ('NEX-MOU-' + now.slice(0,10).replace(/-/g,'') + '-' + id.slice(0,6).toUpperCase());
      if (!/^NEX-MOU-\d{8}-[A-F0-9]{6}$/.test(documentNumber)) return fail('Nomor dokumen MOU tidak valid.', 400, 'INVALID_MOU_NUMBER');
      const duplicateNumber = await env.DB.prepare('SELECT id FROM mou_documents WHERE document_number=? LIMIT 1').bind(documentNumber).first();
      if (duplicateNumber) return fail('Nomor dokumen sudah digunakan. Silakan buat pratinjau ulang.', 409, 'MOU_NUMBER_EXISTS');
      const templateValues = { DOCUMENT_NUMBER: documentNumber, CREATED_DATE: new Date(now).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' }).toUpperCase() };
      const documentBody = MOU_TEMPLATE_HTML.replace(/\{\{([A-Z_]+)\}\}/g, (all, key) => Object.prototype.hasOwnProperty.call(templateValues, key) ? mouEscapeHtml(templateValues[key]) : all);
      const bodyHash = await digest(documentBody);
      await env.DB.batch([
        env.DB.prepare("INSERT INTO mou_documents(id,user_id,created_by_admin_id,title,document_number,effective_date,body,body_sha256,status,created_at,sent_at,updated_at,investor_full_name,investor_phone,investor_address,investment_amount,tenor) VALUES(?,?,?,'Perjanjian Kerja Sama Investasi',?,NULL,?,?,'PENDING_SIGNATURE',?,?,?,?,?,?,?,?)")
          .bind(id, user.id, user.id, documentNumber, documentBody, bodyHash, now, now, now, '', '', '', '', ''),
        env.DB.prepare("INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) VALUES (?,?,?,?,?,?)")
          .bind(uuid(), user.id, 'MOU_SENT_FOR_SIGNATURE', 'MOU', id, JSON.stringify({ documentNumber, bodyHash, sharing: 'PUBLIC_BEARER_LINK', recipientCompletesFields: true, request: auditRequestContext(request) }))
      ]);
      return json({ ok: true, id, status: 'PENDING_SIGNATURE', documentNumber, bodyHash, shareUrl: new URL('/mou/' + id, request.url).toString() }, 201);
    }
    if (path.startsWith('/api/admin/mous/') && path.endsWith('/acknowledge') && method === 'POST') {
      requireRole(user, ['admin']);
      const id = path.split('/')[4];
      if (!/^[0-9a-f-]{36}$/i.test(id)) return fail('ID MOU tidak valid.', 400, 'INVALID_MOU_ID');
      const now = new Date().toISOString();
      const result = await env.DB.prepare("UPDATE mou_documents SET admin_acknowledged_at=?,updated_at=? WHERE id=? AND status='SIGNED' AND admin_acknowledged_at IS NULL").bind(now, now, id).run();
      if (!(result.meta?.changes > 0)) return fail('MOU belum ditandatangani atau sudah ditindaklanjuti.', 409, 'MOU_NOT_AWAITING_ADMIN');
      await audit(env, user, 'MOU_ADMIN_ACKNOWLEDGED', 'MOU', id, { adminAcknowledgedAt: now }, request);
      return json({ ok: true, id, status: 'SIGNED', adminAcknowledgedAt: now });
    }
    if (path === '/api/admin/overview' && method === 'GET') {
    const row = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM users WHERE is_verified=1) AS verified_users,
      (SELECT COUNT(*) FROM users WHERE is_verified=0) AS unverified_users,
      (SELECT COUNT(*) FROM users WHERE status='FROZEN') AS frozen_users,
      (SELECT COUNT(*) FROM positions WHERE status='OPEN') AS open_positions,
      (SELECT COUNT(*) FROM positions WHERE status='CLOSED') AS settled_trades,
      (SELECT COUNT(*) FROM deposit_requests WHERE status='PENDING') AS pending_deposits,
      (SELECT COUNT(*) FROM deposit_requests WHERE status='APPROVED') AS approved_deposits,
      (SELECT COALESCE(SUM(amount_units),0) FROM deposit_requests WHERE status='APPROVED' AND asset='IDR') AS approved_deposit_idr,
      (SELECT COUNT(*) FROM withdrawal_requests WHERE status='PENDING') AS pending_withdrawals,
      (SELECT COUNT(*) FROM withdrawal_requests WHERE status='APPROVED') AS approved_withdrawals,
      (SELECT COALESCE(SUM(amount_units),0) FROM withdrawal_requests WHERE status='APPROVED' AND asset='IDR') AS approved_withdrawal_idr,
      (SELECT COUNT(*) FROM ledger) AS ledger_entries,
      (SELECT COALESCE(SUM(available_units+locked_units),0) FROM wallets WHERE asset='USDT') AS wallet_usdt_units,
      (SELECT COALESCE(SUM(available_units+locked_units),0) FROM wallets WHERE asset='IDR') AS wallet_idr
    `).first();
    return json({ ok: true, stats: {
      users: Number(row?.users||0), verifiedUsers: Number(row?.verified_users||0), unverifiedUsers: Number(row?.unverified_users||0), frozenUsers: Number(row?.frozen_users||0),
      openPositions: Number(row?.open_positions||0), settledTrades: Number(row?.settled_trades||0),
      pendingDeposits: Number(row?.pending_deposits||0), approvedDeposits: Number(row?.approved_deposits||0), approvedDepositIdr: Number(row?.approved_deposit_idr||0),
      pendingWithdrawals: Number(row?.pending_withdrawals||0), approvedWithdrawals: Number(row?.approved_withdrawals||0), approvedWithdrawalIdr: Number(row?.approved_withdrawal_idr||0),
      ledgerEntries: Number(row?.ledger_entries||0), walletUsdt: Number(row?.wallet_usdt_units||0)/UNIT, walletIdr: Number(row?.wallet_idr||0)
    }});
  }
  if (path === '/api/admin/accounts' && method === 'GET') {
    const rows = await env.DB.prepare(`SELECT u.id,u.phone,u.display_name,u.bank,u.account_number,u.account_name,u.is_verified,
      COALESCE((SELECT SUM(w.available_units+w.locked_units) FROM wallets w WHERE w.user_id=u.id AND w.asset='USDT'),0) AS total_units_usdt,
      COALESCE((SELECT SUM(w.available_units+w.locked_units) FROM wallets w WHERE w.user_id=u.id AND w.asset='IDR'),0) AS total_units_idr,
      COALESCE((SELECT COUNT(*) FROM ledger l WHERE l.user_id=u.id),0) AS transaction_count
      FROM users u WHERE u.account_number IS NOT NULL AND u.account_number<>'' ORDER BY u.created_at DESC LIMIT 300`).all();
    return json({ ok: true, accounts: rows.results || [] });
  }
  if (path === '/api/admin/users' && method === 'GET') {
      const rows = await env.DB.prepare(`SELECT u.id,u.phone AS email,u.phone,u.display_name,u.role,u.status,u.created_at,u.is_verified,u.bank,u.account_number,u.account_name,
         COALESCE(SUM(w.available_units+w.locked_units),0) AS total_units_usdt,
         (SELECT json_extract(a.metadata_json,'$.request.ip') FROM audit_logs a WHERE a.actor_user_id=u.id AND json_valid(a.metadata_json) AND json_extract(a.metadata_json,'$.request.ip') IS NOT NULL ORDER BY a.created_at DESC LIMIT 1) AS last_ip,
         (SELECT json_extract(a.metadata_json,'$.request.city') FROM audit_logs a WHERE a.actor_user_id=u.id AND json_valid(a.metadata_json) AND json_extract(a.metadata_json,'$.request.ip') IS NOT NULL ORDER BY a.created_at DESC LIMIT 1) AS last_city,
         (SELECT json_extract(a.metadata_json,'$.request.region') FROM audit_logs a WHERE a.actor_user_id=u.id AND json_valid(a.metadata_json) AND json_extract(a.metadata_json,'$.request.ip') IS NOT NULL ORDER BY a.created_at DESC LIMIT 1) AS last_region,
         (SELECT json_extract(a.metadata_json,'$.request.country') FROM audit_logs a WHERE a.actor_user_id=u.id AND json_valid(a.metadata_json) AND json_extract(a.metadata_json,'$.request.ip') IS NOT NULL ORDER BY a.created_at DESC LIMIT 1) AS last_country,
         (SELECT a.created_at FROM audit_logs a WHERE a.actor_user_id=u.id AND json_valid(a.metadata_json) AND json_extract(a.metadata_json,'$.request.ip') IS NOT NULL ORDER BY a.created_at DESC LIMIT 1) AS last_seen_at
        FROM users u LEFT JOIN wallets w ON w.user_id=u.id AND w.asset='USDT'
        GROUP BY u.id ORDER BY u.created_at DESC LIMIT 200`).all();
      return json({ ok: true, users: rows.results || [] });
    }
    if (path === '/api/admin/deposits' && method === 'GET') {
      const rows = await env.DB.prepare(`SELECT d.id,d.user_id,d.asset,d.amount_units,d.reference_note,d.status,d.reviewed_by,d.reviewed_at,d.review_note,d.created_at,d.method,CASE WHEN d.proof_data_url IS NOT NULL AND length(d.proof_data_url)>0 THEN 1 ELSE 0 END AS proofAvailable,u.phone AS email,u.phone,u.display_name,u.bank,u.account_number,u.account_name,u.is_verified FROM deposit_requests d JOIN users u ON u.id=d.user_id ORDER BY CASE d.status WHEN 'PENDING' THEN 0 ELSE 1 END,d.created_at DESC LIMIT 200`).all();
      return json({ ok: true, deposits: (rows.results || []).map(r => ({ ...r, amount: formatAssetUnits(r.asset, r.amount_units), proofAvailable: Number(r.proofAvailable) === 1 })) });
    }
    const depositProofMatch = path.match(/^\/api\/admin\/deposits\/([0-9a-f-]+)\/proof$/i);
    if (depositProofMatch && method === 'GET') {
      const proof = await env.DB.prepare('SELECT proof_data_url FROM deposit_requests WHERE id=? LIMIT 1').bind(depositProofMatch[1]).first();
      if (!proof?.proof_data_url) return fail('Bukti transfer tidak ditemukan.', 404, 'PROOF_NOT_FOUND');
      await audit(env,user,'DEPOSIT_PROOF_VIEWED','DEPOSIT',depositProofMatch[1],{scope:'admin',status:'stored'},request);
      return json({ ok: true, proofDataUrl: proof.proof_data_url });
    }
    if (path === '/api/admin/withdrawals' && method === 'GET') {
      const rows = await env.DB.prepare(`SELECT w.id,w.user_id,w.asset,w.amount_units,w.destination,w.status,w.reviewed_by,w.reviewed_at,w.review_note,w.created_at,
        w.payout_proof_uploaded_by,w.payout_proof_uploaded_at,
        CASE WHEN w.payout_proof_data_url IS NOT NULL AND length(w.payout_proof_data_url)>0 THEN 1 ELSE 0 END AS proofAvailable,
        u.phone AS email,u.phone,u.display_name,proof_uploader.display_name AS proofUploadedBy
        FROM withdrawal_requests w JOIN users u ON u.id=w.user_id
        LEFT JOIN users proof_uploader ON proof_uploader.id=w.payout_proof_uploaded_by
        ORDER BY CASE w.status WHEN 'PENDING' THEN 0 ELSE 1 END,w.created_at DESC LIMIT 200`).all();
      return json({ ok: true, withdrawals: (rows.results || []).map(r => ({ ...r, proofAvailable:Number(r.proofAvailable)===1, amount: formatAssetUnits(r.asset, r.amount_units) })) });
    }
    const adminWithdrawalProof = path.match(/^\/api\/admin\/withdrawals\/([0-9a-f-]+)\/proof$/i);
    if (adminWithdrawalProof && method === 'POST') {
      const id = adminWithdrawalProof[1];
      const body = await readJson(request);
      const proofDataUrl = String(body.proofDataUrl || '');
      if (proofDataUrl.length > 1850000 || !isValidDepositProof(proofDataUrl)) return fail('Bukti pengiriman harus berupa gambar JPG, PNG, atau WEBP valid maksimal 1,35 MB setelah konversi agar sesuai batas penyimpanan database.', 400, 'INVALID_WITHDRAWAL_PROOF');
      const now = new Date().toISOString();
      const auditDetails = { proofAttached: true, request: auditRequestContext(request) };
      const batch = await env.DB.batch([
        env.DB.prepare(`UPDATE withdrawal_requests SET payout_proof_data_url=?,payout_proof_uploaded_by=?,payout_proof_uploaded_at=?
          WHERE id=? AND status='APPROVED'`).bind(proofDataUrl,user.id,now,id),
        env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
          SELECT ?,?,'WITHDRAWAL_PAYOUT_PROOF_ATTACHED','WITHDRAWAL',?,?
          WHERE EXISTS(SELECT 1 FROM withdrawal_requests WHERE id=? AND status='APPROVED' AND payout_proof_uploaded_by=? AND payout_proof_uploaded_at=?)`)
          .bind(uuid(),user.id,id,JSON.stringify(auditDetails),id,user.id,now)
      ]);
      if (!(batch[0]?.meta?.changes > 0) || !(batch[1]?.meta?.changes > 0)) return fail('Bukti hanya dapat dilampirkan pada withdrawal yang sudah disetujui.',409,'WITHDRAWAL_NOT_APPROVED');
      return json({ ok:true,id,proofAvailable:true,uploadedAt:now });
    }
    if (adminWithdrawalProof && method === 'GET') {
      const id = adminWithdrawalProof[1];
      const proof = await env.DB.prepare(`SELECT payout_proof_data_url,status FROM withdrawal_requests WHERE id=? AND status='APPROVED' LIMIT 1`).bind(id).first();
      if (!proof?.payout_proof_data_url) return fail('Bukti pengiriman belum diunggah.',404,'PROOF_NOT_FOUND');
      await audit(env,user,'WITHDRAWAL_PAYOUT_PROOF_VIEWED','WITHDRAWAL',id,{scope:'admin',status:proof.status},request);
      return json({ok:true,status:proof.status,proofDataUrl:proof.payout_proof_data_url});
    }
    const depositAction = path.match(/^\/api\/admin\/deposits\/([0-9a-f-]+)\/(approve|reject)$/i);
    if (depositAction && method === 'POST') {
      const [, id, action] = depositAction;
      const body = await readJson(request);
      const note = String(body.note || '').trim().slice(0, 180);
      const row = await env.DB.prepare(`SELECT user_id,asset,amount_units,method,provider_status FROM deposit_requests WHERE id=? AND status='PENDING'`).bind(id).first();
      if (!row) return fail('Deposit tidak ditemukan atau sudah diproses.', 404);
      if (row.method === 'DIPAY_QRIS') return fail('Tagihan QRIS Dipay diproses otomatis melalui verifikasi callback/status API dan tidak dapat disetujui manual.', 409, 'DIPAY_MANAGED_DEPOSIT');
      const status = action.toUpperCase() === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      const now = new Date().toISOString();
      const auditDetails = { userId: row.user_id, asset: row.asset, amount: formatAssetUnits(row.asset, row.amount_units), note, request: auditRequestContext(request) };
      if (status === 'APPROVED') {
        const batch = await env.DB.batch([
          env.DB.prepare(`UPDATE deposit_requests SET status='APPROVED',reviewed_by=?,reviewed_at=?,review_note=? WHERE id=? AND status='PENDING' AND EXISTS(SELECT 1 FROM wallets WHERE user_id=? AND asset=?)`).bind(user.id, now, note, id, row.user_id, row.asset),
          env.DB.prepare(`UPDATE wallets SET available_units=available_units+?,updated_at=? WHERE user_id=? AND asset=? AND changes()=1`).bind(row.amount_units, now, row.user_id, row.asset),
          env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note)
            SELECT ?,?,?,'DEPOSIT_CREDIT',?,'DEPOSIT',?,?,? WHERE changes()=1`)
            .bind(uuid(), row.user_id, row.asset, row.amount_units, id, `deposit-credit-${id}`, note || 'Deposit disetujui admin'),
          env.DB.prepare(`UPDATE users SET display_name=CASE WHEN trim(COALESCE(account_name,''))<>'' THEN account_name ELSE display_name END,is_verified=CASE WHEN trim(COALESCE(bank,''))<>'' AND trim(COALESCE(account_number,''))<>'' AND trim(COALESCE(account_name,''))<>'' THEN 1 ELSE is_verified END,updated_at=? WHERE id=? AND EXISTS(SELECT 1 FROM ledger WHERE reference_type='DEPOSIT' AND reference_id=? AND event_type='DEPOSIT_CREDIT')`)
            .bind(now, row.user_id, id),
          env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
            SELECT ?,?, 'DEPOSIT_APPROVED','DEPOSIT',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE reference_type='DEPOSIT' AND reference_id=? AND event_type='DEPOSIT_CREDIT')`)
            .bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
        ]);
        if (!(batch[0]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0) || !(batch[4]?.meta?.changes > 0)) return fail('Deposit sudah diproses atau jurnal saldo tidak lengkap.', 409);
      } else {
        const batch = await env.DB.batch([
          env.DB.prepare(`UPDATE deposit_requests SET status='REJECTED',reviewed_by=?,reviewed_at=?,review_note=? WHERE id=? AND status='PENDING'`).bind(user.id, now, note, id),
          env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
            SELECT ?,?,'DEPOSIT_REJECTED','DEPOSIT',?,? WHERE EXISTS(SELECT 1 FROM deposit_requests WHERE id=? AND status='REJECTED' AND reviewed_by=?)`)
            .bind(uuid(), user.id, id, JSON.stringify(auditDetails), id, user.id)
        ]);
        if (!(batch[0]?.meta?.changes > 0) || !(batch[1]?.meta?.changes > 0)) return fail('Deposit sudah diproses.', 409);
      }
      return json({ ok: true, status });
    }
    const withdrawalAction = path.match(/^\/api\/admin\/withdrawals\/([0-9a-f-]+)\/(approve|reject)$/i);
    if (withdrawalAction && method === 'POST') {
      const [, id, action] = withdrawalAction;
      const body = await readJson(request);
      const note = String(body.note || '').trim().slice(0, 180);
      const row = await env.DB.prepare(`SELECT user_id,asset,amount_units FROM withdrawal_requests WHERE id=? AND status='PENDING'`).bind(id).first();
      if (!row) return fail('Withdrawal tidak ditemukan atau sudah diproses.', 404);
      const now = new Date().toISOString();
      const auditDetails = { userId: row.user_id, asset: row.asset, amount: formatAssetUnits(row.asset, row.amount_units), note, request: auditRequestContext(request) };
      if (action.toUpperCase() === 'APPROVE') {
        const batch = await env.DB.batch([
          env.DB.prepare(`UPDATE withdrawal_requests SET status='APPROVED',reviewed_by=?,reviewed_at=?,review_note=?
            WHERE id=? AND status='PENDING' AND EXISTS(SELECT 1 FROM wallets WHERE user_id=? AND asset=? AND locked_units>=?)`)
            .bind(user.id, now, note, id, row.user_id, row.asset, row.amount_units),
          env.DB.prepare(`UPDATE wallets SET locked_units=locked_units-?,updated_at=? WHERE user_id=? AND asset=? AND changes()=1`)
            .bind(row.amount_units, now, row.user_id, row.asset),
          env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note)
            SELECT ?,?,?,'WITHDRAWAL_SETTLED',0,?,'WITHDRAWAL',?,?,? WHERE changes()=1`)
            .bind(uuid(), row.user_id, row.asset, -row.amount_units, id, `withdraw-settle-${id}`, note || 'Penarikan disetujui untuk diproses manual'),
          env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
            SELECT ?,?,'WITHDRAWAL_APPROVED','WITHDRAWAL',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE reference_type='WITHDRAWAL' AND reference_id=? AND event_type='WITHDRAWAL_SETTLED')`)
            .bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
        ]);
        if (!(batch[0]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0)) return fail('Withdrawal sudah diproses atau saldo terkunci tidak konsisten.', 409);
      } else {
        const batch = await env.DB.batch([
          env.DB.prepare(`UPDATE withdrawal_requests SET status='REJECTED',reviewed_by=?,reviewed_at=?,review_note=?
            WHERE id=? AND status='PENDING' AND EXISTS(SELECT 1 FROM wallets WHERE user_id=? AND asset=? AND locked_units>=?)`)
            .bind(user.id, now, note, id, row.user_id, row.asset, row.amount_units),
          env.DB.prepare(`UPDATE wallets SET available_units=available_units+?,locked_units=locked_units-?,updated_at=?
            WHERE user_id=? AND asset=? AND changes()=1`)
            .bind(row.amount_units, row.amount_units, now, row.user_id, row.asset),
          env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,locked_delta,reference_type,reference_id,idempotency_key,note)
            SELECT ?,?,?,'WITHDRAWAL_RELEASE',?,?,'WITHDRAWAL',?,?,? WHERE changes()=1`)
            .bind(uuid(), row.user_id, row.asset, row.amount_units, -row.amount_units, id, `withdraw-release-${id}`, note || 'Penarikan ditolak, dana dikembalikan'),
          env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
            SELECT ?,?,'WITHDRAWAL_REJECTED','WITHDRAWAL',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE reference_type='WITHDRAWAL' AND reference_id=? AND event_type='WITHDRAWAL_RELEASE')`)
            .bind(uuid(), user.id, id, JSON.stringify(auditDetails), id)
        ]);
        if (!(batch[0]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0)) return fail('Withdrawal sudah diproses atau saldo terkunci tidak konsisten.', 409);
      }
      return json({ ok: true, status: action.toUpperCase() === 'APPROVE' ? 'APPROVED' : 'REJECTED', note: 'Persetujuan hanya memperbarui ledger internal. Pengiriman dana eksternal tetap manual.' });
    }
    if (path === '/api/admin/positions' && method === 'GET') {
      const rows = await env.DB.prepare(`SELECT p.*,u.phone AS email,u.phone,u.display_name FROM positions p JOIN users u ON u.id=p.user_id ORDER BY p.opened_at DESC LIMIT 200`).all();
      return json({ ok: true, positions: rows.results || [] });
    }
    if (path === '/api/admin/wallet/adjust' && method === 'POST') {
      const body = await readJson(request);
      const targetId = String(body.userId || '');
      const asset = String(body.asset || 'USDT').toUpperCase();
      const magnitude = parseAssetUnits(body.amount, asset);
      const delta = String(body.direction || 'ADD').toUpperCase() === 'SUBTRACT' ? -magnitude : magnitude;
      const note = String(body.note || '').trim().slice(0, 180);
      if (!targetId || !ASSETS.includes(asset) || note.length < 5) return fail('User, aset, dan alasan wajib diisi.');
      const target = await env.DB.prepare('SELECT id,role FROM users WHERE id=? LIMIT 1').bind(targetId).first();
      if (!target) return fail('User tidak ditemukan.', 404, 'WALLET_TARGET_NOT_FOUND');
      if (target.role !== 'user') return fail('Penyesuaian hanya dapat diberikan kepada akun Member.', 403, 'WALLET_TARGET_ROLE_FORBIDDEN');
      const ticket = await beginIdempotency(env, user.id, 'admin-wallet-adjust', request, { targetId, asset, delta, note });
      if (ticket.response) return ticket.response;
      const now = new Date().toISOString();
      const result = { ok: true };
      const ledgerKey = 'admin-adjust-' + ticket.key;
      const auditDetails = { asset, delta: formatAssetUnits(asset, delta), note, request: auditRequestContext(request) };
      const batch = await runIdempotentBatch(env, user.id, ticket, [
        env.DB.prepare(`UPDATE wallets SET available_units=available_units+?,updated_at=? WHERE user_id=? AND asset=? AND available_units+?>=0 AND EXISTS(SELECT 1 FROM users WHERE id=? AND role='user') AND EXISTS(SELECT 1 FROM idempotency_requests WHERE user_id=? AND operation='admin-wallet-adjust' AND idempotency_key=? AND status='PROCESSING')`)
          .bind(delta, now, targetId, asset, delta, targetId, user.id, ticket.key),
        env.DB.prepare(`INSERT INTO ledger(id,user_id,asset,event_type,available_delta,reference_type,reference_id,idempotency_key,note)
          SELECT ?,?,?,'ADMIN_ADJUSTMENT',?,'ADMIN',?,?,? WHERE changes()=1`)
          .bind(uuid(), targetId, asset, delta, user.id, ledgerKey, note),
        env.DB.prepare(`UPDATE idempotency_requests SET status='COMPLETED',response_json=?,completed_at=?
          WHERE user_id=? AND operation='admin-wallet-adjust' AND idempotency_key=? AND status='PROCESSING'
          AND EXISTS(SELECT 1 FROM ledger WHERE user_id=? AND idempotency_key=? AND event_type='ADMIN_ADJUSTMENT')`)
          .bind(JSON.stringify(result), now, user.id, ticket.key, targetId, ledgerKey),
        env.DB.prepare(`INSERT INTO audit_logs(id,actor_user_id,action,entity_type,entity_id,metadata_json)
          SELECT ?,?,'WALLET_ADJUSTED','USER',?,? WHERE EXISTS(SELECT 1 FROM ledger WHERE user_id=? AND idempotency_key=? AND event_type='ADMIN_ADJUSTMENT')`)
          .bind(uuid(), user.id, targetId, JSON.stringify(auditDetails), targetId, ledgerKey)
      ]);
      if (!(batch[0]?.meta?.changes > 0) || !(batch[1]?.meta?.changes > 0) || !(batch[2]?.meta?.changes > 0) || !(batch[3]?.meta?.changes > 0)) {
        await releaseIdempotency(env, user.id, ticket);
        return fail('Penyesuaian gagal. User/aset tidak ditemukan, saldo tidak mencukupi, atau jurnal audit tidak lengkap.', 409);
      }
      return json(result);
    }
    if(path.startsWith('/api/owner/deposits/')&&path.endsWith('/proof')&&method==='GET'){requireRole(user,['owner']);const id=path.split('/')[4];if(!/^[0-9a-f-]{36}$/i.test(id))return fail('ID deposit tidak valid.',400);const p=await env.DB.prepare("SELECT proof_data_url,status FROM deposit_requests WHERE id=? AND status='APPROVED' LIMIT 1").bind(id).first();if(!p?.proof_data_url)return fail('Bukti transfer tidak ditemukan atau deposit belum disetujui.',404,'PROOF_NOT_FOUND');await audit(env,user,'DEPOSIT_PROOF_VIEWED','DEPOSIT',id,{scope:'owner',status:p.status},request);return json({ok:true,status:p.status,proofDataUrl:p.proof_data_url});}
    if(path.startsWith('/api/owner/withdrawals/')&&path.endsWith('/proof')&&method==='GET'){requireRole(user,['owner']);const id=path.split('/')[4];if(!/^[0-9a-f-]{36}$/i.test(id))return fail('ID withdrawal tidak valid.',400);const p=await env.DB.prepare("SELECT payout_proof_data_url,status,payout_proof_uploaded_at FROM withdrawal_requests WHERE id=? AND status='APPROVED' LIMIT 1").bind(id).first();if(!p?.payout_proof_data_url)return fail('Bukti pengiriman withdrawal belum diunggah.',404,'PROOF_NOT_FOUND');await audit(env,user,'WITHDRAWAL_PAYOUT_PROOF_VIEWED','WITHDRAWAL',id,{scope:'owner',status:p.status},request);return json({ok:true,status:p.status,uploadedAt:p.payout_proof_uploaded_at,proofDataUrl:p.payout_proof_data_url});}
    if(path.startsWith('/api/admin/users/')&&path.endsWith('/status')&&method==='POST'){
      requireRole(user,['admin']);
      const id=path.split('/')[4];
      const body=await readJson(request);
      const status=String(body.status||'').toUpperCase();
      if(!/^[0-9a-f-]{36}$/i.test(id)||!['ACTIVE','FROZEN'].includes(status))return fail('Status pengguna tidak valid.',400,'INVALID_USER_STATUS');
      const target=await env.DB.prepare('SELECT id,role,status FROM users WHERE id=? LIMIT 1').bind(id).first();
      if(!target)return fail('Pengguna tidak ditemukan.',404,'USER_NOT_FOUND');
      if(target.id===user.id||target.role!=='user')return fail('Admin hanya dapat mengubah status akun User.',403,'ROLE_CHANGE_FORBIDDEN');
      if(target.status!==status){
        const now=new Date().toISOString();
        const action=status==='FROZEN'?'USER_FROZEN':'USER_UNFROZEN';
        const auditDetails=JSON.stringify({previousStatus:target.status,status,request:auditRequestContext(request)});
        const batch=await env.DB.batch([
          env.DB.prepare("UPDATE users SET status=?,updated_at=? WHERE id=? AND role='user' AND status=?").bind(status,now,id,target.status),
          env.DB.prepare("INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,?, 'USER',?,? WHERE changes()=1")
            .bind(uuid(),user.id,action,id,auditDetails)
        ]);
        if(!(batch[0]?.meta?.changes>0))return fail('Status akun berubah sebelum pembaruan dapat diselesaikan. Muat ulang data pengguna.',409,'USER_STATUS_CONFLICT');
        if(!(batch[1]?.meta?.changes>0))return fail('Perubahan status tidak memiliki audit yang lengkap.',409,'USER_STATUS_AUDIT_CONFLICT');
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
      await env.DB.prepare("INSERT INTO users(id,email,display_name,password_hash,role,status,created_at,updated_at) VALUES(?,?,?,?,'admin','ACTIVE',?,?)").bind(id,email,username,passwordHash,now,now).run();
      await audit(env,user,'ADMIN_CREATED','CONTROL_ACCOUNT',id,{username},request);
      return json({ok:true,admin:{id,username,status:'ACTIVE',createdAt:now}},201);
    }
    const ownerAdminDelete=path.match(/^\/api\/owner\/admins\/([0-9a-f-]+)$/i);
    if(ownerAdminDelete&&method==='DELETE'){
      requireRole(user,['owner']);
      const target=await env.DB.prepare("SELECT id,display_name,status,role FROM users WHERE id=? LIMIT 1").bind(ownerAdminDelete[1]).first();
      if(!target||target.role!=='admin')return fail('Akun Admin tidak ditemukan.',404,'ADMIN_NOT_FOUND');
      if(target.status==='CLOSED')return fail('Akun Admin sudah dinonaktifkan.',409,'ADMIN_ALREADY_DISABLED');
      const active=await env.DB.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'").first();
      if(Number(active?.count||0)<=1)return fail('Minimal satu akun Admin aktif harus dipertahankan.',409,'LAST_ACTIVE_ADMIN');
      const now=new Date().toISOString();
      const auditId=uuid();
      const auditDetails=JSON.stringify({username:target.display_name,request:auditRequestContext(request)});
      const batch=await env.DB.batch([
        env.DB.prepare("UPDATE users SET status='CLOSED',updated_at=? WHERE id=? AND role='admin' AND status='ACTIVE' AND (SELECT COUNT(*) FROM users WHERE role='admin' AND status='ACTIVE')>1").bind(now,target.id),
        env.DB.prepare("INSERT INTO audit_logs (id,actor_user_id,action,entity_type,entity_id,metadata_json) SELECT ?,?,'ADMIN_DISABLED','CONTROL_ACCOUNT',?,? WHERE changes()=1")
          .bind(auditId,user.id,target.id,auditDetails),
        env.DB.prepare("DELETE FROM sessions WHERE user_id=? AND EXISTS(SELECT 1 FROM audit_logs WHERE id=? AND action='ADMIN_DISABLED' AND entity_id=?)")
          .bind(target.id,auditId,target.id)
      ]);
      if(!(batch[0]?.meta?.changes>0)){
        const current=await env.DB.prepare('SELECT role,status FROM users WHERE id=? LIMIT 1').bind(target.id).first();
        if(!current||current.role!=='admin')return fail('Akun Admin tidak ditemukan.',404,'ADMIN_NOT_FOUND');
        if(current.status==='CLOSED')return fail('Akun Admin sudah dinonaktifkan.',409,'ADMIN_ALREADY_DISABLED');
        const remaining=await env.DB.prepare("SELECT COUNT(*) AS count FROM users WHERE role='admin' AND status='ACTIVE'").first();
        if(Number(remaining?.count||0)<=1)return fail('Minimal satu akun Admin aktif harus dipertahankan.',409,'LAST_ACTIVE_ADMIN');
        return fail('Akun Admin berubah sebelum penghapusan dapat diselesaikan. Muat ulang data Admin.',409,'ADMIN_DELETE_CONFLICT');
      }
      if(!(batch[1]?.meta?.changes>0))return fail('Penghapusan Admin tidak memiliki audit yang lengkap.',409,'ADMIN_DELETE_AUDIT_CONFLICT');
      return json({ok:true,admin:{id:target.id,status:'CLOSED'}});
    }
    if(path==='/api/owner/system'&&method==='GET'){requireRole(user,['owner']);const x=await env.DB.prepare('SELECT is_paused,reason,updated_by,updated_at FROM system_control WHERE singleton_id=1').first();return json({ok:true,system:{paused:Number(x?.is_paused||0)===1,reason:x?.reason||'',updatedBy:x?.updated_by||null,updatedAt:x?.updated_at||null}});}
    if(path==='/api/owner/system'&&method==='POST'){requireRole(user,['owner']);const body=await readJson(request);const paused=body.paused===true||String(body.paused||'').toLowerCase()==='true';const reason=String(body.reason||'').trim().slice(0,180);if(paused&&reason.length<5)return fail('Alasan pause minimal 5 karakter.',400,'PAUSE_REASON_REQUIRED');const now=new Date().toISOString();const old=await env.DB.prepare('SELECT is_paused FROM system_control WHERE singleton_id=1').first();await env.DB.prepare('UPDATE system_control SET is_paused=?,reason=?,updated_by=?,updated_at=? WHERE singleton_id=1').bind(paused?1:0,paused?reason:'',user.id,now).run();await audit(env,user,paused?'SYSTEM_PAUSED':'SYSTEM_RESUMED','SYSTEM','1',{previousPaused:Number(old?.is_paused||0)===1,paused,reason:paused?reason:''},request);return json({ok:true,system:{paused,reason:paused?reason:'',updatedBy:user.id,updatedAt:now}});}
    if(path==='/api/admin/audit'&&method==='GET'){requireRole(user,['admin']);const logs=await env.DB.prepare("SELECT a.*,COALESCE(u.phone,u.display_name) AS actor_email FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_user_id WHERE a.actor_user_id=? OR a.actor_user_id IN (SELECT id FROM users WHERE role='admin') ORDER BY a.created_at DESC LIMIT 200").bind(user.id).all();return json({ok:true,logs:logs.results||[]});}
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
      if (mouPage) {
        const document = await env.DB.prepare('SELECT id,title,body,status,signature_data_url,signature_name,signed_at,document_number,investor_full_name,investor_phone,investor_address,investment_amount,tenor FROM mou_documents WHERE id=? LIMIT 1').bind(mouPage[1]).first();
        if (!document) return fail('Tautan MOU tidak ditemukan atau sudah tidak berlaku.', 404, 'MOU_NOT_FOUND');
        let documentHtml = String(document.body || '');
        if (document.status === 'SIGNED') {
          const signature = String(document.signature_data_url || '');
          if (!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(signature)) return fail('Bukti tanda tangan MOU tidak valid.', 500, 'MOU_SIGNATURE_INVALID');
          const signatureArea = '<div class="canvas-container" id="canvasWrapper"><img src="' + signature + '" alt="Tanda tangan elektronik ' + mouEscapeHtml(document.signature_name || '') + '" style="display:block;max-width:100%;max-height:180px;margin:auto;object-fit:contain"></div>';
          documentHtml = documentHtml.replace(/<div class="canvas-container" id="canvasWrapper">[\s\S]*?<button type="button" class="btn-clear-sig"[\s\S]*?<\/button>\s*<\/div>/, signatureArea);
          const signedAt = document.signed_at ? new Date(document.signed_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'long', timeStyle: 'short' }) : '';
          const signedStatus = '<div class="submit-section"><div class="status-banner success" style="display:block">Tanda tangan elektronik telah diterima' + (signedAt ? ' · ' + mouEscapeHtml(signedAt) : '') + '</div></div>';
          documentHtml = documentHtml.replace(/<div class="submit-section">[\s\S]*?<\/div>\s*<\/div>/, signedStatus);
        } else if (document.status === 'PENDING_SIGNATURE') {
          documentHtml = mouPrepareSigningBody(documentHtml, document);
          const signingScript = MOU_TEMPLATE_CLIENT_SCRIPT.replace('{{MOU_ID}}', mouEscapeHtml(document.id));
          if (/<\/body>/i.test(documentHtml)) {
            documentHtml = documentHtml.replace(/<\/body>/i, signingScript + '</body>');
          } else {
            documentHtml += signingScript;
          }
        } else {
          return fail('Tautan MOU tidak lagi aktif.', 410, 'MOU_LINK_INACTIVE');
        }
        if (!/<\/body>/i.test(documentHtml)) documentHtml += '</body>';
        if (!/<\/html>/i.test(documentHtml)) documentHtml += '</html>';
        return response(documentHtml, 200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Robots-Tag': 'noindex, nofollow',
          'Content-Security-Policy': "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
        });
      }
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
