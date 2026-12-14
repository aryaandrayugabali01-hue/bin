import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';
import { PUBLIC_SHELL_CSS } from '../src/public-shell.js';
import BinerWorker from '../src/index.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const bootstrapGenerator = await readFile(new URL('../scripts/generate-owner-bootstrap-secret.mjs', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const schema = await readFile(new URL('../migrations/0001_initial.sql', import.meta.url), 'utf8');
const idemSchema = await readFile(new URL('../migrations/0002_idempotency.sql', import.meta.url), 'utf8');
const whatsappAuthSchema = await readFile(new URL('../migrations/0003_whatsapp_auth.sql', import.meta.url), 'utf8');
const idrSchema = await readFile(new URL('../migrations/0004_idr_deposit_proof_trade_settlement.sql', import.meta.url), 'utf8');
const accountSecuritySchema = await readFile(new URL('../migrations/0006_account_review_audit_immutability.sql', import.meta.url), 'utf8');
const inviteSchema = await readFile(new URL('../migrations/0007_invite_codes.sql', import.meta.url), 'utf8');
const marketModule = await readFile(new URL('../src/market-data.js', import.meta.url), 'utf8');
const auditTraceSchema = await readFile(new URL('../migrations/0009_audit_entity_lookup.sql', import.meta.url), 'utf8');
const notificationSchema = await readFile(new URL('../migrations/0011_user_notifications.sql', import.meta.url), 'utf8');
const tradeRateLimitSchema = await readFile(new URL('../migrations/0012_trade_open_rate_limit.sql', import.meta.url), 'utf8');
const withdrawalProofSchema = await readFile(new URL('../migrations/0013_withdrawal_payout_proof.sql', import.meta.url), 'utf8');
const invitationWhitelistSchema = await readFile(new URL('../migrations/0014_invitation_whitelist.sql', import.meta.url), 'utf8');
const currentInvitationSchema = await readFile(new URL('../migrations/0017_biner_invitation_whitelist.sql', import.meta.url), 'utf8');
const transactionNotificationSchema = await readFile(new URL('../migrations/0015_transaction_notifications.sql', import.meta.url), 'utf8');
const exchangeNotificationSchema = await readFile(new URL('../migrations/0016_exchange_notifications.sql', import.meta.url), 'utf8');

test('Biner identity and independent Worker/D1 configuration', async () => {
  const config = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  assert.match(config, /"name":\s*"biner"/);
  assert.match(config, /"database_name":\s*"biner-db"/);
  assert.doesNotMatch(config, /nexustrade\.web\.id|biner\.web\.id/);
  assert.doesNotMatch(config, /premiumdigital|shariaearn/i);
  assert.match(worker, /service:\s*'BINER'/);
  assert.match(APP_HTML, /BINER/);
});

test('auth, market, Member Admin, Owner and health APIs remain active', () => {
  for (const route of ['/api/health','/api/auth/register','/api/auth/login','/api/auth/logout','/api/auth/me','/api/market','/api/admin/users','/api/admin/audit','/api/admin/invites','/api/owner/admins','/api/owner/system','/api/owner/audit']) {
    assert.ok(worker.includes(route), 'missing ' + route);
  }
});

test('Owner bootstrap provisioning generator uses a cryptographic 256-bit source', () => {
  assert.ok(bootstrapGenerator.includes("randomBytes(32).toString('hex')"));
  assert.equal(bootstrapGenerator.includes('Math.random'), false);
  assert.ok(worker.includes('Math.max(...deltaCounts.values()) >= 23'));
});

test('User registration does not create an unrequested initial balance', () => {
  assert.doesNotMatch(APP_HTML, /10\.000 USDT/);
  assert.doesNotMatch(worker, /sandboxCredit:\s*10000/);
  assert.doesNotMatch(worker, /const demoSeed = 10000 \* UNIT/);
  assert.match(worker, /realExecution:\s*false/);
});

test('wallet schema uses fixed-point integer units and immutable ledger', () => {
  assert.match(schema, /available_units INTEGER/);
  assert.match(schema, /locked_units INTEGER/);
  assert.match(schema, /ledger_no_update/);
  assert.match(schema, /ledger_no_delete/);
  assert.match(schema, /CREATE TABLE IF NOT EXISTS ledger/);
});

test('Biner deployment stays isolated until Biner infrastructure is provisioned', async () => {
  const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.account_id, '67d2069a9ae076d3ce63a9aca629ea8b');
  assert.equal(config.workers_dev, true);
  assert.equal(config.preview_urls, false);
  assert.equal(config.routes, undefined);
  assert.equal(config.observability.enabled, true);
  assert.equal(config.observability.logs.enabled, true);
  assert.equal(config.observability.traces.enabled, true);
  assert.equal(config.d1_databases[0].database_name, 'biner-db');
  assert.equal(config.d1_databases[0].database_id, '25ca82bc-ff0a-48ef-8a53-71cfa9832485');
});

test('registration rate limit avoids cross-IP lockout of unverified identifiers and market UI avoids claiming a live OHLC chart', () => {
  assert.match(worker, /'register:ip:'/);
  assert.doesNotMatch(worker, /register:account:|register:email:/);
  assert.match(worker, /admitDualRateLimitAttempt/);
  assert.match(worker, /function isValidBootstrapKeyFormat/);
  assert.match(worker, /async function consumeLoginChallenge/);
  assert.match(worker, /admitDualRateLimitAttempt\(env, \[ipLimiterKey, accountLimiterKey\]\)/);
  assert.match(worker, /admitDualRateLimitAttempt\(env, \[loginIpLimiterKey, loginAccountLimiterKey\]\)/);
  assert.doesNotMatch(worker, /recordAccountPasswordFailure/);
  assert.doesNotMatch(worker, /owner-bootstrap:shared:v1/);
  assert.doesNotMatch(worker, /authBlocked\(/);
  assert.doesNotMatch(worker, /rateLimitAuth\(/);
  assert.match(worker, /registrationIp/);
  assert.match(worker, /Terlalu banyak percobaan registrasi/);
  assert.doesNotMatch(APP_HTML, /LIVE TICKER|nx-live-chip|id="live-status"/);
  assert.match(APP_HTML, /state\.marketLive=data\.isLive===true/);
  assert.match(APP_HTML, /state\.marketStale=Boolean\(data\.stale\)/);
  assert.match(APP_HTML, /state\.marketSource=String\(data\.source\|\|''\)/);
  assert.match(APP_HTML, /tradeCandleSvg\(m\?\.candles,price\)/);
  assert.match(APP_HTML, /data-open-trade-side="LONG"/);
  assert.match(APP_HTML, /data-trade-period/);
  assert.doesNotMatch(APP_HTML, /Chart OHLC belum terhubung|Ilustrasi kedalaman · bukan antrean bursa/);
});


test('Email and WhatsApp login plus separate Google signup and login actions', () => {
  assert.ok(worker.includes('function normalizePhone(value)'));
  assert.ok(worker.includes('WHERE phone=? LIMIT 1'));
  assert.match(worker, /invite_code_used/);
  assert.match(worker, /Password harus terdiri dari 6 sampai 128 karakter/);
  assert.match(APP_HTML, /Email atau Nomor WhatsApp/);
  assert.match(APP_HTML, /name="identifier"/);
  assert.match(APP_HTML, /name="phone"/);
  assert.match(APP_HTML, /name="email"/);
  assert.doesNotMatch(APP_HTML, /name="inviteCode"/);
  assert.match(APP_HTML, /name="password"/);
  assert.ok(APP_HTML.includes("(isLogin?'Masuk':'Daftar')"));
  assert.ok(APP_HTML.includes('href="/api/auth/google/start"'));
  assert.match(whatsappAuthSchema, /ADD COLUMN phone TEXT/);
  assert.match(whatsappAuthSchema, /ADD COLUMN invite_code_used TEXT/);
  assert.match(whatsappAuthSchema, /users_phone_unique/);
});

test('Legacy finance schemas are retained while active APIs are gated by the central decommission policy',()=>{
 for(const schema of [idrSchema,withdrawalProofSchema])assert.ok(schema.length>0);
 assert.ok(worker.includes('isLegacyFinancialApiRoute'));
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
 for(const marker of ["'GET /api/wallet'","'POST /api/deposits'","'POST /api/withdrawals'","'POST /api/exchange'","'POST /api/trading/open'","path === '/api/dipay/callback'"])assert.ok(worker.includes(marker));
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 assert.doesNotMatch(admin,/Deposit Wallet Lama|Trading Wallet Lama|Penyesuaian Saldo Lama/);
});
test('Separate Admin and Owner login portals use Cloudflare credentials and role sessions', () => {
  assert.ok(worker.includes("path === '/api/admin/login' && method === 'POST'"));
  assert.ok(worker.includes("path === '/api/owner/login' && method === 'POST'"));
  assert.ok(worker.includes('ADMIN_USERNAME'));
  assert.ok(worker.includes('OWNER_USERNAME'));
  // Portal paths are normalized before matching; aliases and trailing slashes are supported.
  assert.ok(worker.includes("const pagePath=url.pathname.replace(/\\/+$/,'')||'/';"));
  assert.ok(worker.includes("pagePath === '/admin'"));
  assert.ok(worker.includes("pagePath === '/owner'"));
  assert.ok(worker.includes("pagePath === '/admin/login'"));
  assert.ok(worker.includes("pagePath === '/owner/login'"));
  assert.ok(worker.includes('function ensureControlUser'));
  assert.ok(worker.includes("role: role"));
  assert.ok(APP_HTML.includes('Admin Login'));
  assert.ok(APP_HTML.includes('Owner Login'));
  assert.ok(APP_HTML.includes('name="username"'));
  assert.ok(APP_HTML.includes("const needsIdem="));
  assert.ok(APP_HTML.includes("needsIdem?idemFor"));
});


test('first bank binding verifies only after deposit approval and audit logs are immutable', () => {
  assert.ok(accountSecuritySchema.includes('AFTER INSERT ON deposit_requests'));
  assert.ok(accountSecuritySchema.includes('SET is_verified = 0'));
  assert.ok(accountSecuritySchema.includes("AFTER UPDATE OF status ON deposit_requests"));
  assert.ok(accountSecuritySchema.includes("OLD.status = 'PENDING' AND NEW.status = 'APPROVED'"));
  assert.ok(accountSecuritySchema.includes('SET is_verified = 1'));
  assert.ok(accountSecuritySchema.includes('BEFORE UPDATE ON audit_logs'));
  assert.ok(accountSecuritySchema.includes('BEFORE DELETE ON audit_logs'));
});


test('invitation migration history remains retained while registration no longer depends on invitation codes',()=>{
 for(const hash of ['MC9y6tbPkNH2u9DljbNaKrcB92a/lHQvmwLTei2p6DA=','WFwGEX3CBQ21jJZEhVAhCaw310IZs19D4ajYSRkNrMs=','VSj0a+to3cupkctBzcU55IpxpruJLf0wvdyZk0YuWU8=','Q0RKRjqVl2Q6DaUTUu45gtXBXbZt60HUanVAqByD1oQ=','+TxZSL6pzwcH2EVyueyaDlzw12C0sQ5wwYZC3K8hFFU='])assert.ok(inviteSchema.includes(hash));
 assert.match(inviteSchema,/code_hash TEXT NOT NULL UNIQUE/);
 assert.ok(invitationWhitelistSchema.includes('DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA='));
 assert.ok(invitationWhitelistSchema.includes('bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='));
 assert.match(invitationWhitelistSchema,/invite_codes_whitelist_insert/);
 assert.match(invitationWhitelistSchema,/invite_codes_whitelist_activate/);
 const start=worker.indexOf("if (path === '/api/auth/register' && method === 'POST')"),end=worker.indexOf("if (path === '/api/auth/login' && method === 'POST')",start);
 assert.doesNotMatch(worker.slice(start,end),/inviteCode|invite_codes|INVALID_INVITE_CODE/i);
 assert.doesNotMatch(ui,/Arsip Kode Undangan|admin-invite-form/);
});
test('Hero carousel uses the four optimized WebP assets with one matching frame', async () => {
  const files = [
    '../public/hero/1795070738028.webp',
    '../public/hero/02-alternative-transactions.webp',
    '../public/hero/03-expert-support.webp',
    '../public/hero/1795070629700.webp'
  ];
  for (const file of files) {
    const webp = await readFile(new URL(file, import.meta.url));
    assert.equal(webp.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(webp.subarray(8, 12).toString('ascii'), 'WEBP');
    assert.ok(webp.byteLength < 100_000, 'each optimized Hero image must remain below 100 KB');
  }
  assert.match(APP_HTML, /HERO_SLIDES=\[/);
  for (const image of [
    '/hero/1795070738028.webp',
    '/hero/02-alternative-transactions.webp',
    '/hero/03-expert-support.webp',
    '/hero/1795070629700.webp'
  ]) assert.ok(APP_HTML.includes("image:'" + image + "'"));
  const heroStart = APP_HTML.indexOf('function heroCarouselView(){');
  const heroEnd = APP_HTML.indexOf('\nfunction heroReducedMotion', heroStart);
  const heroView = APP_HTML.slice(heroStart, heroEnd);
  assert.ok(heroStart >= 0 && heroEnd > heroStart);
  assert.doesNotMatch(heroView, /nx-hero-copy|GESER UNTUK MELIHAT/);
  assert.match(heroView, /class="nx-hero-indicators"/);
  assert.match(heroView, /data-hero-go=/);
  assert.match(heroView, /decoding="async"/);
  assert.match(APP_HTML, /nx-hero-track/);
  assert.match(APP_HTML, /scroll-snap-type:x mandatory/);
  assert.match(APP_HTML, /window\.setInterval\(function\(\)\{heroGoTo/);
  assert.match(APP_HTML, /prefers-reduced-motion: reduce/);
  assert.match(APP_HTML, /id="nx-hero-carousel"/);
  assert.match(APP_HTML, /\.nx-hero-slide\{[^}]*aspect-ratio:1200\/896/);
  assert.match(APP_HTML, /\.nx-hero-art\{position:absolute/);
  assert.match(APP_HTML, /\.nx-hero-art:after\{display:none/);
  assert.match(APP_HTML, /\.nx-hero-art img\{[^}]*object-fit:cover;[^}]*opacity:1;[^}]*filter:none/);
  assert.match(APP_HTML, /\.nx-hero-controls\{position:absolute/);
  assert.match(APP_HTML, /\.nx-hero-controls>span\{display:none/);
  assert.match(APP_HTML, /\.nx-hero-controls\{padding:0\}/);
});

test('Owner transaction IP lookups have a supporting audit entity index', () => {
  assert.match(auditTraceSchema, /CREATE INDEX IF NOT EXISTS idx_audit_entity_action_created/);
  assert.match(auditTraceSchema, /audit_logs\(entity_id, action, created_at DESC\)/);
});


test('Admin invitation routes remain locked while legacy archive UI is retired',()=>{
 assert.ok(worker.includes("path === '/api/admin/invites' && method === 'GET'"));
 assert.ok(worker.includes("path === '/api/admin/invites' && method === 'POST'"));
 assert.ok(worker.includes("requireRole(user, ['admin'])"));
 assert.ok(worker.includes('INVITATION_WHITELIST_LOCKED'));
 assert.ok(worker.includes('invitationManagementLocked: true'));
 const admin=ui.slice(ui.indexOf('async function adminView(){'),ui.indexOf('function mouDocumentHtml('));
 assert.doesNotMatch(admin,/invites|Arsip Kode Undangan|admin-invite-form/);
});
test('Header uses the full Biner wordmark and a working notification bell without a live ticker label', () => {
  assert.ok(APP_HTML.includes('class="nx-brand-lockup nx-brand-lockup-dark" src="/brand/biner-logo-dark-wide.webp?v=20261209-06" alt="BINER, One Decision, Maximum Potential"'));
  assert.ok(PUBLIC_SHELL_CSS.includes('.nx-global-brand .nx-brand-lockup{width:clamp(132px,34vw,184px);height:62px}'));
  assert.ok(PUBLIC_SHELL_CSS.includes('object-fit:cover;object-position:center'));
  assert.ok(APP_HTML.includes('biner-logo-dark-wide.webp?v=20261209-06'));
  assert.ok(APP_HTML.includes('biner-logo-light-wide.webp?v=20261209-06'));
  assert.doesNotMatch(APP_HTML, /LIVE TICKER|nx-live-chip|id="live-status"/);
  assert.match(APP_HTML, /id="global-notification-slot"/);
  assert.match(APP_HTML, /aria-controls="global-notifications-root"/);
  assert.match(APP_HTML, /aria-expanded=/);
  assert.match(APP_HTML, /nx-trade-bell-dot/);
  assert.match(APP_HTML, /Tandai semua dibaca/);
  assert.match(APP_HTML, /const previousIds=new Set/);
  assert.match(APP_HTML, /const newItems=nextItems\.filter/);
  assert.match(APP_HTML, /toast\(message\)/);
});

test('ShariaEarn Trade reference: live refresh, mobile two-panel layout and persistent position notifications', () => {
  assert.match(APP_HTML, /nx-trade-market-grid/);
  assert.match(APP_HTML, /nx-trade-chart-panel/);
  assert.match(APP_HTML, /nx-trade-book-panel/);
  assert.match(APP_HTML, /nx-trade-action-footer/);
  assert.match(APP_HTML, /nx-trade-multipliers/);
  assert.match(APP_HTML, /nx-trade-quantity/);
  assert.match(APP_HTML, /tradeMarketTimer=window\.setInterval/);
  assert.match(APP_HTML, /15000/);
  assert.match(APP_HTML, /data-notifications-toggle/);
  assert.match(APP_HTML, /data-notification-read/);
  assert.match(APP_HTML, /data-notifications-read-all/);
});

test('Trade audit parity: Home asset selection, pending confirmation and 15-second market refresh', () => {
  assert.match(APP_HTML, /BINER SIMULATOR · MEMBER AREA/);
  assert.match(APP_HTML, /data-page="trade" data-symbol=/);
  assert.match(APP_HTML, /Pengajuan Trade Diterima/);
  assert.match(APP_HTML, /TRANSAKSI SEDANG DIPROSES/);
  assert.match(APP_HTML, /tradeMarketRequestId/);
  assert.match(APP_HTML, /15000/);
  assert.match(marketModule, /asks: validOrderRows\(depth\.asks, 'Binance'\)/);
  assert.match(marketModule, /asks: validOrderRows\(book\.asks, 'Kraken'\)/);
  assert.match(APP_HTML, /function tradeOrderQtyDigits\(symbol\)/);
});

test('Owner console exposes operational audit and access controls without finance details',()=>{
 const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 for(const marker of ["api('/api/owner/system')","api('/api/owner/admins')","api('/api/owner/audit')",'owner-admin-create-form','owner-system-form'])assert.ok(owner.includes(marker));
 for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(owner.includes(route),false);
});
test('Legacy withdrawal proof operations are blocked at the API boundary',()=>{
 assert.ok(withdrawalProofSchema.includes('payout_proof_data_url'));
 const guard=worker.slice(worker.indexOf('function isLegacyFinancialApiRoute'),worker.indexOf('async function routeApi'));
 assert.ok(guard.includes('withdrawals'));
 assert.ok(guard.includes('proof'));
 assert.ok(guard.includes('owner'));
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
});
test('User login and registration use the new email/WhatsApp and Google authentication screens', () => {
  const authStart = APP_HTML.indexOf('function authView(){');
  const authEnd = APP_HTML.indexOf('function coinLogo(', authStart);
  const auth = APP_HTML.slice(authStart, authEnd);
  assert.ok(authStart >= 0 && authEnd > authStart);
  assert.match(auth, /id="auth-form"/);
  assert.match(auth, /name="identifier"/);
  assert.match(auth, /name="email"/);
  assert.match(auth, /name="phone"/);
  assert.match(auth, /name="password"/);
  assert.ok(auth.includes("isLogin?'register':'login'"));
  assert.ok(auth.includes('href="/api/auth/google/start"'));
  assert.doesNotMatch(auth, /MODE SIMULASI|saldo simulasi|trading simulasi|sandbox/i);
  assert.doesNotMatch(APP_HTML, /MODE SIMULASI:\\s*transaksi hanya berjalan pada saldo simulasi/i);
});

test('Landing and boot splash show only the BINER logo and neutral spinner on a solid white canvas', () => {
  assert.ok(APP_HTML.includes('id="nx-boot-splash"'));
  assert.ok(APP_HTML.includes('class="nx-boot-logo" src="/brand/biner-favicon.webp" alt="BINER" width="96" height="96"'));
  assert.ok(APP_HTML.includes('class="nx-boot-loader"'));
  assert.ok(APP_HTML.includes('<g fill="#087fc9">'));
  assert.ok(PUBLIC_SHELL_CSS.includes('animation:nx-boot-spin 1.2s linear infinite!important'));
  assert.ok(PUBLIC_SHELL_CSS.includes('nx-boot-logo{position:absolute!important;inset:0!important;z-index:2'));
  assert.ok(PUBLIC_SHELL_CSS.includes('border-radius:50%;background:radial-gradient(circle at 35% 25%'));
  assert.ok(PUBLIC_SHELL_CSS.includes('nx-boot-loader{position:absolute!important;inset:0!important;z-index:1'));
  assert.ok(PUBLIC_SHELL_CSS.includes('width:132px!important;height:132px!important'));
  assert.ok(PUBLIC_SHELL_CSS.includes('box-shadow:0 5px 18px rgba(7,38,74,.22),inset 0 1px 3px rgba(255,255,255,.9)'));
  assert.ok(APP_HTML.includes('#nx-boot-splash{position:fixed!important;inset:0!important;z-index:10000!important'));
  assert.ok(APP_HTML.includes('body:has(> #nx-boot-splash:not(.is-hidden):not([hidden]))'));
  assert.ok(!APP_HTML.includes('class="nx-boot-caption"'));
  assert.ok(!APP_HTML.includes('class="nx-boot-progress"'));
  assert.ok(APP_HTML.includes('<meta name="theme-color" content="#ffffff">'));
  assert.ok(APP_HTML.includes("themeColor.content='#071629'"));
  assert.ok(APP_HTML.includes('is-hidden'));
});

test('Member pages follow the BINER Stage 1 deep navy and metallic design tokens', () => {
  assert.ok(!APP_HTML.includes('BINER USER PALETTE'));
  assert.ok(!APP_HTML.includes('user-auth-screen'));
  assert.ok(APP_HTML.includes('BINER Stage 1 Visual-First'));
  assert.ok(APP_HTML.includes('--bg:#071629'));
  assert.ok(APP_HTML.includes('--panel:#0d223a'));
  assert.ok(APP_HTML.includes('--panel2:#173a5c'));
  assert.ok(APP_HTML.includes('--blue:#00d5e8'));
  assert.ok(APP_HTML.includes('--gold:#ff6b2c'));
});
test('User portal applies subtle 3D motion and honors reduced-motion preferences', () => {
  assert.match(APP_HTML, /user-portal-active/);
  assert.match(APP_HTML, /nx-user-float/);
  assert.match(APP_HTML, /nx-user-glint/);
  assert.match(APP_HTML, /perspective\(1200px\)/);
  assert.match(APP_HTML, /prefers-reduced-motion:reduce/);
});

test('legacy transaction notes are normalized so historical mode labels do not appear in User history', () => {
  assert.match(APP_HTML, /cleanVisibleNote/);
  assert.match(APP_HTML, /settlementNote=cleanVisibleNote/);
  assert.doesNotMatch(worker, /Posisi trading simulasi|Biaya pembukaan posisi sandbox/);
});

test('BINER favicon, profile mark and PWA icon use the same optimized WebP artwork', async () => {
  const favicon = await readFile(new URL('../public/brand/biner-favicon.webp', import.meta.url));
  const brand = await import('../src/static-assets-brand.js');
  const entry = brand.STATIC_ASSETS_BRAND['/brand/biner-favicon.webp'];
  assert.equal(favicon.subarray(0, 4).toString('ascii'), 'RIFF');
  assert.equal(favicon.subarray(8, 12).toString('ascii'), 'WEBP');
  assert.deepEqual(favicon, Buffer.from(entry.data, 'base64'));
  assert.equal(entry.type, 'image/webp');
  assert.match(worker, /Response\.redirect\(new URL\('\/brand\/biner-favicon\.webp', url\), 301\)/);
  assert.match(worker, /src: '\/brand\/biner-favicon\.webp', sizes: '96x96', type: 'image\/webp'/);
  assert.match(APP_HTML, /class="nx-profile-logo"><img src="\/brand\/biner-favicon\.webp"/);
  assert.doesNotMatch(APP_HTML, /<symbol id="nx-logo-mark"|<symbol id="nx-logo-lockup"|<use href="#nx-logo-/);
});

test('Cloudflare Worker serves coin and BINER WebP assets from isolated source modules', async () => {
  const config = JSON.parse(await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
  assert.equal(config.assets, undefined);
  const core = await import('../src/static-assets-core.js');
  const extra = await import('../src/static-assets-extra.js');
  const brand = await import('../src/static-assets-brand.js');
  for (const symbol of ['bnb','btc','eth','paxg','sol','xrp','usdt']) {
    const asset = core.STATIC_ASSETS_CORE['/coins/' + symbol + '.svg'] || extra.STATIC_ASSETS_EXTRA['/coins/' + symbol + '.svg'];
    assert.equal(asset?.type, 'image/svg+xml', symbol + ' public logo exists');
    assert.ok(asset.data.length > 20, symbol + ' asset contains data');
  }
  const brandPaths = [
    '/brand/biner-favicon.webp',
    '/brand/biner-logo-dark.webp',
    '/brand/biner-logo-light.webp',
    '/brand/biner-logo-dark-wide.webp',
    '/brand/biner-logo-light-wide.webp'
  ];
  for (const path of brandPaths) {
    const asset = brand.STATIC_ASSETS_BRAND[path];
    assert.equal(asset?.type, 'image/webp', 'missing WebP brand asset ' + path);
    const stored = await readFile(new URL('../public' + path, import.meta.url));
    assert.deepEqual(stored, Buffer.from(asset.data, 'base64'), path + ' public bytes match Worker bundle');
  }
  for (const path of ['/hero/biner-landing-hero.svg','/hero/1795070629700.webp','/run-block/assets/list.svg']) {
    const asset = core.STATIC_ASSETS_CORE[path] || extra.STATIC_ASSETS_EXTRA[path];
    assert.ok(asset, 'missing bundled asset ' + path);
  }
  assert.match(worker, /STATIC_ASSETS_BRAND\[url\.pathname\] \|\| STATIC_ASSETS_CORE\[url\.pathname\] \|\| STATIC_ASSETS_EXTRA\[url\.pathname\]/);
});

test('Owner audit no longer exposes approval-time transaction spreadsheet or IP details',()=>{
 const owner=ui.slice(ui.indexOf('async function ownerView(){'),ui.indexOf('function maskPrivateValue('));
 assert.ok(owner.includes('Catatan Operasional'));
 for(const marker of ['x.reviewedAt','x.userCity','x.reviewerCity','x.userIp','x.reviewerIp','owner-data-ip','Lihat Bukti'])assert.equal(owner.includes(marker),false);
});
test('Retired MOU document rendering and template payload are absent from the UI bundle', () => {
  assert.doesNotMatch(ui, /function mouDocumentHtml|function mouView|MOU_TEMPLATE_HTML_B64|MOU_TEMPLATE_CLIENT_SCRIPT_B64/);
  assert.doesNotMatch(ui, /\/api\/admin\/mous|\/api\/public\/mous|data-mouAck/);
  assert.doesNotMatch(ui, /mou-template\.js/);
});

test('Dipay callback remains retired even for provider test events and every HTTP method', async () => {
  const guardedEnv = { BINER_LEGACY_FEATURES: 'enabled', DB: { prepare() { throw new Error('Retired callback must not access D1.'); } } };
  for (const method of ['GET','POST','PUT']) {
    const request = new Request('https://biner.my.id/api/dipay/callback', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify({ event: 'test' })
    });
    const response = await BinerWorker.fetch(request, guardedEnv, {});
    assert.equal(response.status, 410, 'Dipay callback must stay retired for ' + method);
    const payload = await response.json();
    assert.equal(payload.ok, false);
    assert.equal(payload.error.code, 'LEGACY_FEATURE_DISABLED');
  }
});


test('public browser chrome follows the BINER Stage 1 dark navy palette while boot starts neutral', () => {
  assert.ok(APP_HTML.includes('<meta name="theme-color" content="#ffffff">'));
  assert.ok(APP_HTML.includes("initialPublicLanding=isPublicLandingRoute()"));
  assert.ok(APP_HTML.includes("themeColor.content='#071629'"));
});

test('authentication layout uses the shared full-width page shell and mobile gutters', () => {
  assert.ok(PUBLIC_SHELL_CSS.includes('body.auth-screen:not(.landing-screen) #app{'));
  assert.ok(PUBLIC_SHELL_CSS.includes('display:block!important;width:100%!important;max-width:none!important'));
  assert.ok(PUBLIC_SHELL_CSS.includes('display:flex;flex-direction:column;width:100%;min-height:100svh'));
  assert.ok(PUBLIC_SHELL_CSS.includes('padding:24px 14px calc(28px + env(safe-area-inset-bottom))'));
  assert.ok(APP_HTML.includes('.auth-user .auth-form label:not(:first-child){margin-top:15px!important}'));
});


test('Member, Admin and Owner login clients classify proof-of-work as compute-only anti-automation friction', () => {
  assert.ok(ui.includes('async function solveAntiAutomationChallenge(challenge)'));
  assert.ok(ui.includes('async function loginWithComputeChallenge(path,body)'));
  assert.ok(ui.includes("error.challenge=data.challenge||null"));
  assert.ok(ui.includes("loginWithComputeChallenge(endpoint,data)"));
  assert.ok(ui.includes("loginWithComputeChallenge('/api/auth/login'"));
  assert.ok(ui.includes('bukan verifikasi identitas'));
  assert.equal(ui.includes('loginWithStepUp'), false);
  assert.equal(ui.includes('solveLoginChallenge'), false);
  assert.equal(ui.includes('Memverifikasi keamanan login'), false);
  assert.equal(worker.includes('Verifikasi keamanan tambahan diperlukan'), false);
  assert.ok(worker.includes('LOGIN_CHALLENGE_REQUIRED'));
  assert.ok(worker.includes('LOGIN_CHALLENGE_DIFFICULTY = 20'));
  assert.ok(worker.includes("purpose: 'anti_automation_compute_friction'"));
  assert.ok(worker.includes('identityVerified: false'));
});
