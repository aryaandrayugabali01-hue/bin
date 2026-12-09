import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';
import { PUBLIC_SHELL_CSS } from '../src/public-shell.js';
import BinerWorker from '../src/index.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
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
  assert.match(worker, /service:\s*'Biner'/);
  assert.match(APP_HTML, /BINER/);
});

test('auth, wallet, market, exchange, trade and admin APIs exist', () => {
  for (const route of ['/api/health','/api/auth/register','/api/auth/login','/api/auth/logout','/api/wallet','/api/transactions','/api/deposits','/api/withdrawals','/api/exchange','/api/trading/open','/api/admin/overview','/api/admin/invites','/api/owner/audit']) {
    assert.ok(worker.includes(route), 'missing ' + route);
  }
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

test('decimal parsing, hands quantity and multiplier validation', () => {
  assert.ok(worker.includes("replace(',', '.')"));
  assert.match(worker, /handsUnits <= 0/);
  assert.ok(worker.includes('const LEVERAGE_OPTIONS = Object.freeze([5, 10, 20, 40, 80, 160]);'));
  assert.ok(worker.includes('const fixedMultipliers = LEVERAGE_OPTIONS;'));
  assert.ok(worker.includes('fixedMultipliers.includes(multiplier)'));
  assert.match(worker, /getLiveTradeMarketData\(symbol, '1m'\)/);
});

test('mobile Trade follows ShariaEarn two-panel market and amount controls', () => {
  assert.match(APP_HTML, /id="trade-symbol"/);
  assert.match(APP_HTML, /id="trade-quantity"/);
  assert.match(APP_HTML, /data-trade-multiplier/);
  assert.match(APP_HTML, /data-trade-qty-step/);
  assert.match(APP_HTML, /nx-trade-market-grid/);
  assert.match(APP_HTML, /nx-trade-chart-panel/);
  assert.match(APP_HTML, /nx-trade-book-panel/);
  assert.match(APP_HTML, /nx-trade-action-footer/);
  assert.match(APP_HTML, /data-trade-confirm/);
  assert.match(APP_HTML, /Pengajuan Trade Diterima/);
  assert.match(APP_HTML, /TRANSAKSI SEDANG DIPROSES/);
  assert.equal((APP_HTML.match(/function tradeView\(/g)||[]).length,1);
  assert.doesNotMatch(APP_HTML,/id="margin-input"/);
  assert.match(APP_HTML, /Home/);
  assert.match(APP_HTML, /Transaksi/);
  assert.match(APP_HTML, /Trade/);
  assert.match(APP_HTML, /Profile/);
});

test('financial mutations require payload-bound idempotency keys', () => {
  for (const operation of ['deposit','withdrawal','exchange','trade-open','trade-settlement','admin-wallet-adjust']) {
    assert.ok(worker.includes("'" + operation + "'"), 'missing ' + operation);
  }
  assert.match(worker, /MISSING_IDEMPOTENCY_KEY/);
  assert.match(worker, /IDEMPOTENCY_KEY_REUSED/);
  assert.match(ui, /Idempotency-Key/);
  assert.match(idemSchema, /PRIMARY KEY \(user_id, operation, idempotency_key\)/);
});

test('Biner Admin retains wallet controls and Owner is limited to monitoring and system control', () => {
  assert.match(worker, /\/api\/admin\/wallet\/adjust/);
  assert.match(worker, /\/api\/owner\/activity/);
  assert.match(worker, /\/api\/owner\/system/);
  assert.match(APP_HTML, /admin-adjust-form/);
  assert.doesNotMatch(worker, /\/api\/owner\/roles/);
  assert.doesNotMatch(APP_HTML, /owner-role-form/);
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

test('real-money integrations are explicitly not configured and API responses are not cacheable', () => {
  for (const integration of ['brokerExecution', 'depositProvider', 'payoutProvider', 'custody']) {
    assert.match(worker, new RegExp(integration + ": 'NOT_CONFIGURED'"));
  }
  assert.match(worker, /realExecution:\s*false/);
  assert.match(worker, /'Cache-Control': 'no-store'/);
});

test('registration rate limit and market UI avoid claiming a live OHLC chart', () => {
  assert.match(worker, /'register:'/);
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

test('IDR deposit proof, bank binding, withdrawal hold and admin trade settlement', () => {
  assert.ok(worker.includes('function parseAssetUnits(value, asset)'));
  assert.ok(worker.includes('Nominal minimum deposit Rp2.000.000.'));
  assert.ok(worker.includes('proof_data_url'));
  assert.ok(worker.includes('BANK_ACCOUNT_NOT_BOUND'));
  assert.ok(worker.includes("path === '/api/admin/trades'"));
  assert.ok(worker.includes('ADMIN_SETTLEMENT_REQUIRED'));
  assert.ok(worker.includes('TRADE_SETTLEMENT'));
  assert.ok(worker.includes('formatAssetUnits(row.asset, row.available_units)'));
  assert.ok(APP_HTML.includes('compressDepositProof'));
  assert.ok(APP_HTML.includes('minimum Rp 2.000.000'));
  assert.ok(APP_HTML.includes('Trade Menunggu Settlement'));
  assert.ok(APP_HTML.includes('Bukti Transfer'));
  assert.ok(idrSchema.includes('ALTER TABLE users ADD COLUMN bank TEXT'));
  assert.ok(idrSchema.includes('ALTER TABLE deposit_requests ADD COLUMN proof_data_url TEXT'));
  assert.ok(idrSchema.includes('ALTER TABLE positions ADD COLUMN settled_by TEXT'));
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


test('retired invitation data remains auditable but is no longer part of registration', () => {
  for (const hash of [
    'MC9y6tbPkNH2u9DljbNaKrcB92a/lHQvmwLTei2p6DA=',
    'WFwGEX3CBQ21jJZEhVAhCaw310IZs19D4ajYSRkNrMs=',
    'VSj0a+to3cupkctBzcU55IpxpruJLf0wvdyZk0YuWU8=',
    'Q0RKRjqVl2Q6DaUTUu45gtXBXbZt60HUanVAqByD1oQ=',
    '+TxZSL6pzwcH2EVyueyaDlzw12C0sQ5wwYZC3K8hFFU='
  ]) assert.ok(inviteSchema.includes(hash));
  assert.match(inviteSchema, /code_hash TEXT NOT NULL UNIQUE/);
  assert.ok(invitationWhitelistSchema.includes('DMC+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA='));
  assert.ok(invitationWhitelistSchema.includes('bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='));
  assert.match(invitationWhitelistSchema, /invite_codes_whitelist_insert/);
  assert.match(invitationWhitelistSchema, /invite_codes_whitelist_activate/);
  assert.ok(worker.includes("const INVITE_CODE_WHITELIST = Object.freeze(['ibiner', 'binerlive'])"));
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'GET'"));
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'POST'"));
  const start = worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end = worker.indexOf("if (path === '/api/auth/login' && method === 'POST')", start);
  const registration = worker.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.doesNotMatch(registration, /inviteCode|invite_codes|INVALID_INVITE_CODE/i);
  assert.doesNotMatch(invitationWhitelistSchema, /binerline|ibiner/i);
  assert.doesNotMatch(currentInvitationSchema, /DMC\\+hpKCHALAQ33QYMji7CNldpwHnRpx4GOzMz8U5rA=/);
  assert.ok(currentInvitationSchema.includes('bWkQlh9Orf4UB1nrDylu5iYvhK/2lrtvrNEbq4BiGhM='));
  assert.ok(currentInvitationSchema.includes('+pZuOf5C/WqJygYBpYDO4joUy4PcnSJ5hIPv5RWStDI='));
  assert.match(currentInvitationSchema, /invite_codes_whitelist_insert/);
  assert.match(currentInvitationSchema, /invite_codes_whitelist_activate/);
  assert.ok(ui.includes('Arsip Kode Undangan'));
  assert.ok(ui.includes('ARSIP · TIDAK DIPAKAI'));
  assert.doesNotMatch(ui, /name="inviteCode"/);
  assert.doesNotMatch(ui, /admin-invite-form/);
});

test('deposit evidence validates actual JPEG, PNG and WEBP file signatures', () => {
  assert.match(worker, /function isValidDepositProof\(value\)/);
  assert.ok(worker.includes('bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff'));
  assert.ok(worker.includes('bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47'));
  assert.ok(worker.includes('bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50'));
  assert.ok(worker.includes('binary.length > 1350000'));
  assert.ok(worker.includes('is_verified=0'));
});


test('read-only trade market endpoint supports Binance candles, depth, ticker and Kraken fallback', () => {
  assert.ok(worker.includes("import { getLiveMarketSnapshot, getLiveTradeMarketData } from './market-data.js'"));
  assert.ok(worker.includes("url.searchParams.get('symbol')"));
  assert.ok(worker.includes("url.searchParams.get('interval')"));
  assert.ok(worker.includes("await getLiveTradeMarketData(requestedSymbol, interval)"));
  assert.ok(marketModule.includes("source: symbol === 'GOLD' ? 'Binance Spot · PAXG proxy' : 'Binance Spot'"));
  assert.ok(marketModule.includes("source: symbol === 'GOLD' ? 'Kraken · PAXG proxy' : 'Kraken'"));
  assert.ok(marketModule.includes('/klines?'));
  assert.ok(marketModule.includes('/depth?'));
  assert.ok(marketModule.includes('/ticker/24hr?'));
  assert.ok(marketModule.includes('stale: true'));
  assert.doesNotMatch(marketModule, /DEMO|SAMPLE|Math\.random/);
});

test('trade opening follows ShariaEarn hands, multiplier and live market contract', () => {
  assert.match(worker, /tanganSizes/);
  assert.match(worker, /getLiveTradeMarketData\(symbol, '1m'\)/);
  assert.match(worker, /hands_units,multiplier_x,market_source,market_updated_at/);
  assert.match(worker, /saldo minimum 5 USDT/i);
  assert.match(worker, /STALE_MARKET_DATA/);
  assert.match(worker, /TRADE_MARGIN_LOCK/);
  assert.match(worker, /marketUpdatedAt/);
  assert.match(worker, /const handsUnits = parseUnits\(quantityText\)/);
  const positionsStart = worker.indexOf("if (path === '/api/trading/positions' && method === 'GET') {");
  const positionsEnd = worker.indexOf("if (path === '/api/trading/open' && method === 'POST') {", positionsStart);
  assert.ok(positionsStart >= 0 && positionsEnd > positionsStart);
  assert.doesNotMatch(worker.slice(positionsStart, positionsEnd), /getLiveTradeMarketData|markPrice|pnlPercent/);
  assert.doesNotMatch(APP_HTML, /P\/L berjalan/);
  assert.match(APP_HTML, /Jumlah Tangan/);
  assert.match(APP_HTML, /data-open-trade-side/);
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


test('Admin invitation archive preserves history and disables code creation', () => {
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'GET'"));
  assert.ok(worker.includes("path === '/api/admin/invites' && method === 'POST'"));
  assert.ok(worker.includes("requireRole(user, ['admin'])"));
  assert.ok(worker.includes('INVITATION_WHITELIST_LOCKED'));
  assert.ok(worker.includes('invitationManagementLocked: true'));
  assert.ok(ui.includes('data-admin-panel="invites"'));
  assert.ok(ui.includes('Arsip Kode Undangan'));
  assert.ok(ui.includes('ibiner') && ui.includes('binerlive'));
  assert.doesNotMatch(ui, /admin-invite-form/);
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

test('Transaction and trade lifecycle events create deduplicated persistent User notifications', () => {
  assert.match(notificationSchema, /CREATE TABLE IF NOT EXISTS user_notifications/);
  assert.match(notificationSchema, /dedupe_key TEXT NOT NULL UNIQUE/);
  assert.match(notificationSchema, /is_read INTEGER NOT NULL DEFAULT 0/);
  assert.match(worker, /path === '\/api\/notifications' && method === 'GET'/);
  assert.match(worker, /path === '\/api\/notifications' && method === 'POST'/);
  assert.match(worker, /trade-open:/);
  assert.match(worker, /trade-settled:/);
  assert.match(worker, /Trade Dibuka/);
  assert.match(worker, /Trade Profit/);
  assert.match(worker, /TRADE_SETTLEMENT/);
  assert.match(transactionNotificationSchema, /deposit_notification_created/);
  assert.match(transactionNotificationSchema, /deposit_notification_approved/);
  assert.match(transactionNotificationSchema, /deposit_notification_rejected/);
  assert.match(transactionNotificationSchema, /withdrawal_notification_created/);
  assert.match(transactionNotificationSchema, /withdrawal_notification_approved/);
  assert.match(transactionNotificationSchema, /withdrawal_notification_rejected/);
  assert.match(transactionNotificationSchema, /INSERT OR IGNORE INTO user_notifications/);
  assert.match(exchangeNotificationSchema, /exchange_notification_created/);
  assert.match(exchangeNotificationSchema, /Penukaran Aset Berhasil/);
  assert.match(exchangeNotificationSchema, /exchange-created:/);
});


test('Trade audit parity: Home asset selection, pending confirmation and 15-second market refresh', () => {
  assert.match(APP_HTML, /const canTrade=\['PAXG','BTC','ETH','BNB','SOL','XRP'\]\.includes\(symbol\)/);
  assert.match(APP_HTML, /data-page="trade" data-symbol=/);
  assert.match(APP_HTML, /Pengajuan Trade Diterima/);
  assert.match(APP_HTML, /TRANSAKSI SEDANG DIPROSES/);
  assert.match(APP_HTML, /tradeMarketRequestId/);
  assert.match(APP_HTML, /15000/);
  assert.match(marketModule, /asks: validOrderRows\(depth\.asks, 'Binance'\)/);
  assert.match(marketModule, /asks: validOrderRows\(book\.asks, 'Kraken'\)/);
  assert.match(APP_HTML, /function tradeOrderQtyDigits\(symbol\)/);
});

test('Trade API enforces 30 opening requests per User within 60 seconds', () => {
  assert.match(tradeRateLimitSchema, /CREATE TABLE IF NOT EXISTS trade_open_rate_limits/);
  assert.match(worker, /async function consumeTradeOpenRateLimit/);
  assert.match(worker, /hits <= 30/);
  assert.match(worker, />= 60000/);
  assert.match(worker, /TRADE_RATE_LIMITED/);
  assert.match(worker, /consumeTradeOpenRateLimit\(env, user\.id\)/);
});

test('Trade settlement remains Admin-only and transaction history returns 50 latest rows', () => {
  assert.match(worker, /if \(path === '\/api\/admin\/trades' && method === 'GET'\) \{\s*requireRole\(user, \['admin'\]\)/);
  assert.match(worker, /if \(tradeSettlement && method === 'POST'\) \{\s*requireRole\(user, \['admin'\]\)/);
  assert.match(worker, /transactions\.slice\(0, 50\)/);
});


test('Trade server enforces fixed leverage and bounded live quote drift', () => {
  assert.match(worker, /multiplierText/);
  assert.ok(worker.includes('const LEVERAGE_OPTIONS = Object.freeze([5, 10, 20, 40, 80, 160]);'));
  assert.ok(worker.includes("test(multiplierText)"));
  assert.ok(worker.includes("const hasExpectedQuote = body.expectedPrice !== undefined || body.expectedMargin !== undefined;"));
  assert.ok(worker.includes("isTradeQuoteWithinTolerance(expectedPrice, expectedMargin, market.price, margin)"));
  assert.ok(worker.includes("TRADE_QUOTE_CHANGED"));
  assert.ok(APP_HTML.includes("payload.expectedPrice=price;payload.expectedMargin=estimate"));
});

test('Trade opening and settlement commit wallet, ledger, notification, audit and idempotency together', () => {
  const openStart = worker.indexOf("if (path === '/api/trading/open' && method === 'POST')");
  const settleStart = worker.indexOf("const tradeSettlement = path.match");
  const adminEnd = worker.indexOf("if (path === '/api/admin/overview'", settleStart);
  const openRoute = worker.slice(openStart, settleStart);
  const settleRoute = worker.slice(settleStart, adminEnd);
  assert.ok(openRoute.includes("await env.DB.batch(["));
  assert.match(openRoute, /TRADE_MARGIN_LOCK/);
  assert.ok(openRoute.includes("operation='trade-open' AND idempotency_key=? AND status='PROCESSING'"));
  assert.match(openRoute, /UPDATE idempotency_requests SET status='COMPLETED'/);
  assert.match(openRoute, /TRADE_OPENED/);
  assert.doesNotMatch(openRoute, /await completeIdempotency/);
  assert.ok(settleRoute.includes("await env.DB.batch(["));
  assert.match(settleRoute, /TRADE_SETTLEMENT/);
  assert.ok(settleRoute.includes("operation='trade-settlement' AND idempotency_key=? AND status='PROCESSING'"));
  assert.ok(settleRoute.includes("await releaseIdempotency(env, user.id, ticket)"));
  assert.match(settleRoute, /UPDATE idempotency_requests SET status='COMPLETED'/);
  assert.match(settleRoute, /TRADE_SETTLED/);
  assert.doesNotMatch(settleRoute, /await completeIdempotency/);
  assert.ok(!settleRoute.includes("await marketData()"));
});


test('Admin wallet adjustment uses the exact backend asset set and atomically updates wallet, ledger, idempotency and Owner audit', () => {
  const adjustStart = worker.indexOf("if (path === '/api/admin/wallet/adjust' && method === 'POST')");
  const adjustEnd = worker.indexOf("if(path.startsWith('/api/owner/deposits/')", adjustStart);
  const adjustRoute = worker.slice(adjustStart, adjustEnd);
  assert.ok(adjustRoute.includes("UPDATE idempotency_requests SET status='COMPLETED'"));
  assert.ok(adjustRoute.includes("event_type='ADMIN_ADJUSTMENT'"));
  assert.ok(adjustRoute.includes("'WALLET_ADJUSTED'"));
  assert.ok(adjustRoute.includes("operation='admin-wallet-adjust'"));
  assert.doesNotMatch(adjustRoute, /await completeIdempotency|await audit\(/);
  assert.ok(APP_HTML.includes("['IDR','USDT','BTC','ETH','HT','TEST']"));
  assert.doesNotMatch(APP_HTML, /\['IDR','USDT','BTC','ETH','BNB','SOL','XRP','DOGE'\]/);
});

test('Owner has read-only per-User wallet versus ledger reconciliation while Admin alone retains wallet mutation', () => {
  assert.ok(worker.includes("path === '/api/owner/wallets' && method === 'GET'"));
  assert.match(worker, /requireRole\(user, path\.startsWith\('\/api\/admin\/'\) \? \['admin'\] : \['owner'\]\)/);
  assert.ok(worker.includes("WHERE u.role='user'"));
  assert.ok(worker.includes('ledgerAvailable'));
  assert.ok(worker.includes('availableDiff'));
  assert.ok(worker.includes('lockedDiff'));
  assert.ok(worker.includes('SELECT user_id,asset FROM wallets UNION SELECT user_id,asset FROM ledger'));
  assert.doesNotMatch(APP_HTML, /api\('\/api\/owner\/wallets'\)/);
  assert.doesNotMatch(APP_HTML, /Rekonsiliasi saldo User|Riwayat audit Owner\/Admin/);
  const ownerStart = APP_HTML.indexOf('async function ownerView(){');
  const ownerEnd = APP_HTML.indexOf('function maskPrivateValue', ownerStart);
  const owner = APP_HTML.slice(ownerStart, ownerEnd);
  assert.ok(owner.includes('owner-system-form'), 'Owner Pause/Resume controls remain available');
  assert.ok(owner.includes('Pause aplikasi') && owner.includes('Resume aplikasi'));
  assert.match(worker, /if \(path === '\/api\/admin\/wallet\/adjust' && method === 'POST'\)/);
});

test('Deposit, withdrawal and exchange journal, idempotency response and audit record commit in the same D1 batch', () => {
  const depositStart = worker.indexOf("if (path === '/api/deposits' && method === 'POST')");
  const withdrawalStart = worker.indexOf("if (path === '/api/withdrawals' && method === 'POST')");
  const exchangeStart = worker.indexOf("if (path === '/api/exchange' && method === 'POST')");
  const positionsStart = worker.indexOf("if (path === '/api/trading/positions' && method === 'GET')");
  const depositRoute = worker.slice(depositStart, withdrawalStart);
  const withdrawalRoute = worker.slice(withdrawalStart, exchangeStart);
  const exchangeRoute = worker.slice(exchangeStart, positionsStart);
  for (const [name, route] of [['deposit',depositRoute],['withdrawal',withdrawalRoute],['exchange',exchangeRoute]]) {
    assert.ok(
      route.includes('await env.DB.batch(statements)') ||
      route.includes('await env.DB.batch([') ||
      route.includes('await runIdempotentBatch(env, user.id, ticket, ['),
      name + ' uses an atomic D1 batch with failure cleanup'
    );
    assert.ok(route.includes("UPDATE idempotency_requests SET status='COMPLETED'"), name + ' completes idempotency in batch');
    assert.ok(route.includes('INSERT INTO audit_logs'), name + ' logs audit in batch');
    assert.doesNotMatch(route, /await completeIdempotency|await audit\(/, name + ' has no post-commit completion/audit');
  }
});

test('Admin deposit and withdrawal decisions write their Owner-visible audit records in the same journal batch', () => {
  const adminStart = worker.indexOf("if (path === '/api/admin/deposits' && method === 'GET')");
  const positionsStart = worker.indexOf("if (path === '/api/admin/positions' && method === 'GET')", adminStart);
  const reviewRoutes = worker.slice(adminStart, positionsStart);
  assert.ok(reviewRoutes.includes("'DEPOSIT_APPROVED'"));
  assert.ok(reviewRoutes.includes("'DEPOSIT_REJECTED'"));
  assert.ok(reviewRoutes.includes("'WITHDRAWAL_APPROVED'"));
  assert.ok(reviewRoutes.includes("'WITHDRAWAL_REJECTED'"));
  assert.ok(reviewRoutes.includes("INSERT INTO audit_logs"));
  assert.doesNotMatch(reviewRoutes, /await audit\(env, user, `DEPOSIT_|await audit\(env, user, `WITHDRAWAL_/);
});


test('Owner approved transaction view returns audit IPs, reviewer identity, bank details and ledger evidence', () => {
  const start = worker.indexOf("if (path === '/api/owner/activity' && method === 'GET')");
  const end = worker.indexOf("if (path === '/api/admin/trades' && method === 'GET')", start);
  const route = worker.slice(start, end);
  assert.ok(route.includes("completed.status='APPROVED'"));
  assert.match(route, /\/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$\//);
  assert.ok(route.includes("DEPOSIT_REQUESTED"));
  assert.ok(route.includes("WITHDRAWAL_REQUESTED"));
  assert.ok(route.includes("DEPOSIT_APPROVED"));
  assert.ok(route.includes("WITHDRAWAL_APPROVED"));
  assert.ok(route.includes("AS ledger_reference"));
  assert.ok(route.includes("AS ledger_note"));
  assert.ok(route.includes("userName: row.user_name"));
  assert.ok(route.includes("reviewNote: row.review_note"));
  assert.ok(route.includes("reviewerIp: row.reviewer_ip"));
  assert.ok(route.includes("proofAvailable:Number(row.proof_available)===1"));
  assert.match(worker, /path\.startsWith\('\/api\/owner\/deposits\/'\).*proof/);
});

test('Owner transaction activity uses a responsive table with five columns and proof actions', () => {
  const start = ui.indexOf('async function ownerView(){');
  const end = ui.indexOf('function maskPrivateValue', start);
  const owner = ui.slice(start, end);
  assert.ok(owner.includes('owner-data-table'));
  assert.ok(owner.includes('Waktu Transaksi'));
  assert.ok(owner.includes('Alamat User'));
  assert.ok(owner.includes('Alamat Admin'));
  assert.ok(owner.includes('Lihat Bukti'));
  assert.ok(owner.includes('data-owner-proof'));
  assert.ok(owner.includes('data-owner-withdrawal-proof'));
  assert.ok(ui.includes('owner-data-ip'));
});

test('Owner activity screen shows approved requests only while Admin review UI and approval endpoints remain present', () => {
  assert.ok(worker.includes("completed.status='APPROVED'"));
  assert.ok(worker.includes("path === '/api/admin/deposits' && method === 'GET'"));
  assert.ok(worker.includes("path === '/api/admin/withdrawals' && method === 'GET'"));
  assert.ok(worker.includes("const depositAction = path.match"));
  assert.ok(worker.includes("const withdrawalAction = path.match"));
  assert.ok(APP_HTML.includes("function adminView()"));
  assert.ok(APP_HTML.includes("data-review"));
});


test('Approved withdrawal payout proof is attachable by Admin and viewable by Owner without changing approval operations', () => {
  assert.match(withdrawalProofSchema, /ALTER TABLE withdrawal_requests ADD COLUMN payout_proof_data_url TEXT/);
  assert.match(withdrawalProofSchema, /payout_proof_uploaded_by TEXT/);
  assert.match(worker, /const adminWithdrawalProof = path\.match/);
  assert.ok(worker.includes("WITHDRAWAL_PAYOUT_PROOF_ATTACHED"));
  assert.ok(worker.includes("WITHDRAWAL_PAYOUT_PROOF_VIEWED"));
  assert.ok(worker.includes("payout_proof_data_url"));
  assert.match(worker, /if \(path === '\/api\/admin\/withdrawals' && method === 'GET'\)/);
  assert.match(worker, /const withdrawalAction = path\.match/);
  assert.ok(APP_HTML.includes('admin-withdrawal-proof-'));
  assert.ok(APP_HTML.includes('Unggah bukti payout'));
  assert.ok(APP_HTML.includes('data-withdrawal-proof'));
  assert.ok(APP_HTML.includes("data-owner-withdrawal-proof"));
  assert.ok(worker.includes("path.startsWith('/api/owner/withdrawals/')"));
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
  assert.ok(APP_HTML.includes('--bg:#071629!important'));
  assert.ok(APP_HTML.includes('--panel:#0d223a!important'));
  assert.ok(APP_HTML.includes('--panel2:#173a5c!important'));
  assert.ok(APP_HTML.includes('--blue:#00d5e8!important'));
  assert.ok(APP_HTML.includes('--gold:#ff6b2c!important'));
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

test('Owner transaction activity renders an approved-time spreadsheet with city and IP columns', () => {
  const start = ui.indexOf('async function ownerView(){');
  const end = ui.indexOf('function maskPrivateValue', start);
  const owner = ui.slice(start, end);
  assert.ok(owner.includes('owner-data-table'));
  assert.ok(owner.includes('x.reviewedAt'), 'transaction time must use Admin approval time');
  assert.ok(owner.includes('x.userCity') && owner.includes('x.reviewerCity'));
  assert.ok(owner.includes('x.userIp') && owner.includes('x.reviewerIp'));
  assert.ok(owner.includes('owner-data-ip'));
  assert.doesNotMatch(owner, /owner-transaction-details|Detail transaksi/);
  assert.match(ui, /\.owner-data-city\{[^}]*font-size:14px/);
  assert.match(ui, /\.owner-data-ip\{[^}]*font-size:7px/);
  assert.match(owner, /limit:'10'/);
  assert.ok(owner.includes('Lihat Bukti'));
});

test('Owner transaction search also matches numeric transaction amounts', () => {
  assert.match(worker, /searchAmount=search\.replace\(\/\[\^0-9\]\/g,''\)/);
  assert.match(worker, /CAST\(completed\.amount_units AS TEXT\)/);
  assert.match(worker, /searchAmount=search\.replace/);
});


test('User MOU is full-width and viewport-fitted on mobile while preserving desktop document layout', () => {
  assert.match(ui, /function mouDocumentHtml\(doc,mobileUserView=false\)/);
  assert.ok(ui.includes("if(mobileUserView){html=html.replace('</head>'"));
  assert.match(ui, /mouDocumentHtml\(x,true\)/);
  assert.match(ui, /\.document-wrapper\{width:100%!important;max-width:none!important/);
  assert.match(ui, /\.nx-user-mou-fullscreen \.nx-mou-frame\{height:calc\(100dvh - 160px/);
  assert.match(ui, /\.nx-admin-stat-grid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
});

test('Dipay invoice backend is wired to merchant GET API, HMAC callback and sandbox-safe settlement', async () => {
  assert.ok(worker.includes("const DIPAY_BASE_URL = 'https://www.dipayuk.com/api'"));
  assert.ok(worker.includes("url.searchParams.set('apikey', key)"));
  assert.ok(worker.includes("dipayGet(env, '/create'"));
  assert.ok(worker.includes("dipayGet(env, '/status'"));
  assert.ok(worker.includes("request.headers.get('X-Dipay-Signature')"));
  assert.ok(worker.includes("await dipaySignature(rawBody, key)"));
  assert.ok(worker.includes("DIPAY_SIGNATURE_INVALID"));
  assert.ok(worker.includes("if (path === '/api/dipay/invoices' && method === 'POST')"));
  assert.ok(worker.includes("const dipayStatusMatch = path.match"));
  assert.ok(worker.includes("DIPAY_QRIS_SANDBOX_READY"));
  assert.ok(worker.includes("DIPAY_QRIS_LIVE_READY"));
  assert.ok(worker.includes("DIPAY_SANDBOX_FLAG_MISSING"));
  assert.ok(worker.includes("DIPAY_DEPOSIT_CREDITED"));
  assert.ok(worker.includes("provider_sandbox=1"));
  assert.ok(worker.includes("provider_sandbox=0"));
  assert.ok(worker.includes("dipay-credit-"));
  assert.ok(worker.includes("DIPAY_LEDGER_RECONCILIATION_REQUIRED"));
  assert.ok(worker.includes("DIPAY_MANAGED_DEPOSIT"));
  assert.ok(ui.includes('id="dipay-form"'));
  assert.ok(ui.includes("api('/api/dipay/invoices'"));
  assert.ok(ui.includes("data-dipay-check"));
  assert.ok(ui.includes("MODE SANDBOX"));
  assert.match(await readFile(new URL('../migrations/0022_dipay_qris_invoices.sql', import.meta.url), 'utf8'), /provider_credit_token/);
});

test('Dipay callback acknowledges the dashboard test event without database access and rejects missing live credentials', async () => {
  const guardedEnv = { DB: { prepare() { throw new Error('Database should not be accessed without a valid Dipay signature.'); } } };
  const testResponse = await BinerWorker.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'test' })
  }), guardedEnv, {});
  assert.equal(testResponse.status, 200);
  assert.deepEqual(await testResponse.json(), { ok: true, received: true, event: 'test' });

  const paidResponse = await BinerWorker.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'invoice.paid', id: 'INV-TEST', ref: 'BNR-TEST', amount: 2000000, total: 2000123, status: 'paid', sandbox: false })
  }), guardedEnv, {});
  assert.equal(paidResponse.status, 503);
  const payload = await paidResponse.json();
  assert.equal(payload.ok, false);
  assert.equal(payload.error.code, 'DIPAY_CREDENTIALS_MISSING');

  const get = await BinerWorker.fetch(new Request('https://biner.premiumdigital-id.workers.dev/api/dipay/callback', { method: 'GET' }), guardedEnv, {});
  assert.equal(get.status, 405);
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
