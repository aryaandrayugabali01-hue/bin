import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import app from '../src/index.js';

const index = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const publicShell = await readFile(new URL('../src/public-shell.js', import.meta.url), 'utf8');
const legal = await readFile(new URL('../src/legal-pages.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

function publicEnv() {
  return {
    DB: {
      prepare(sql) {
        if (sql.includes('SELECT is_paused FROM system_control')) {
          return { first: async () => ({ is_paused: 0 }) };
        }
        throw new Error('Unexpected database access in public-route smoke test: ' + sql);
      }
    }
  };
}

async function get(path) {
  return app.fetch(new Request('https://biner.my.id' + path), publicEnv(), {});
}

test('public landing, legal pages, aliases, favicon and manifest have stable Worker route responses', async () => {
  for (const path of ['/', '/index.html', '/admin', '/admin/login', '/owner', '/owner/login']) {
    const response = await get(path);
    assert.equal(response.status, 200, path + ' must return the shared SPA shell');
    assert.match(response.headers.get('content-type') || '', /text\/html/i);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    const html = await response.text();
    assert.match(html, /id="app"/);
    assert.match(html, /nx-public-hero/);
  }

  for (const path of ['/privacy', '/privacy-policy', '/terms', '/terms-of-service']) {
    const response = await get(path);
    assert.equal(response.status, 200, path + ' must resolve to a legal page');
    assert.match(response.headers.get('content-type') || '', /text\/html/i);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('content-security-policy') || '', /script-src 'none'/);
    assert.ok((await response.text()).length > 1000);
  }

  const favicon = await get('/favicon.svg');
  assert.equal(favicon.status, 301);
  assert.match(favicon.headers.get('location') || '', /\/brand\/biner-favicon\.webp$/);

  const manifest = await get('/manifest.webmanifest');
  assert.equal(manifest.status, 200);
  assert.match(manifest.headers.get('content-type') || '', /application\/manifest\+json/i);
});

test('public landing and legal pages depend on the recorded shared source modules', () => {
  assert.ok(index.includes("pagePath === '/' || pagePath === '/index.html'"));
  assert.ok(index.includes("pagePath === '/privacy' || pagePath === '/privacy-policy'"));
  assert.ok(index.includes("pagePath === '/terms' || pagePath === '/terms-of-service'"));
  assert.ok(index.includes('renderLegalPage(legalKind)'));
  assert.ok(ui.includes('function publicLandingView()'));
  assert.ok(ui.includes('function publicLandingMarketCard(symbol)'));
  assert.ok(ui.includes('api(\'/api/market\')'));
  assert.ok(publicShell.includes('PUBLIC_HEADER_HTML'));
  assert.ok(publicShell.includes('PUBLIC_FOOTER_HTML'));
  assert.ok(legal.includes('PUBLIC_HEADER_HTML'));
  assert.ok(legal.includes('PUBLIC_FOOTER_HTML'));
});

test('authenticated User portal maps all nine Koin screens and preserves four primary navigation keys', () => {
  const render = blockBetween(ui, 'function render(){', 'document.addEventListener');
  assert.ok(render.includes('Object.assign(views,{home:memberKoinHomeView'));
  for (const [page, fn] of [
    ['home', 'memberKoinHomeView'],
    ['arena', 'memberKoinArenaView'],
    ['contracts', 'memberKoinRoundsView'],
    ['results', 'memberKoinLogView'],
    ['profit', 'memberKoinStatsView'],
    ['sim-wallet', 'memberKoinBagView'],
    ['profile', 'memberKoinProfileView'],
    ['messages', 'memberKoinNotificationsView'],
    ['help', 'memberKoinHelpView']
  ]) {
    assert.ok(render.includes(page + ':' + fn) || render.includes("'" + page + "':" + fn), 'missing page mapping ' + page);
    assert.ok(ui.includes('function ' + fn + '()'), 'missing view function ' + fn);
  }
  assert.ok(ui.includes("const primary=['home','results','arena','profile']"));
  assert.ok(ui.includes("return '';"));
});

test('Koin Member views remain local-only and do not create or mutate rounds through API calls', () => {
  const views = [
    ['home', 'function memberKoinHomeView(){', 'function memberKoinArenaView(){'],
    ['arena', 'function memberKoinArenaView(){', 'function memberKoinModalHtml(kind){'],
    ['rounds', 'function memberKoinRoundsView(){', 'function memberKoinLogView(){'],
    ['log', 'function memberKoinLogView(){', 'function memberKoinStatsView(){'],
    ['stats', 'function memberKoinStatsView(){', 'function memberKoinBagView(){'],
    ['bag', 'function memberKoinBagView(){', 'function memberKoinProfileView(){'],
    ['profile', 'function memberKoinProfileView(){', 'function memberKoinNotificationsView(){'],
    ['notifications', 'function memberKoinNotificationsView(){', 'function memberKoinHelpView(){'],
    ['help', 'function memberKoinHelpView(){', 'function render(){']
  ];
  for (const [name, start, end] of views) {
    const source = blockBetween(ui, start, end);
    assert.doesNotMatch(source, /\bapi\s*\(/, name + ' Koin view must remain local-only until backend contract is proven');
  }
  const modal = blockBetween(ui, 'function memberKoinModalHtml(kind){', 'function memberKoinRoundsView(){');
  assert.match(modal, /disabled aria-disabled="true"/);
  assert.match(modal, /tidak membuat ronde/);
});

test('User startup refresh still depends on legacy wallet, transaction, position and notification APIs', () => {
  const start = ui.indexOf('async function refresh(options={})');
  assert.ok(start >= 0);
  const refresh = ui.slice(start, start + 5000);
  for (const path of [
    "api('/api/market')",
    "api('/api/wallet')",
    "api('/api/transactions')",
    "api('/api/trading/positions')",
    "api('/api/notifications')",
    "api('/api/auth/me')"
  ]) assert.ok(refresh.includes(path), 'missing current startup dependency ' + path);
  assert.match(refresh, /Promise\.allSettled/);
});

test('portal sessions are distinct and server-side authorization is role-gated', () => {
  assert.ok(ui.includes("if(path==='/admin'||path==='/admin/login'||params.has('admin'))return 'admin'"));
  assert.ok(ui.includes("if(path==='/owner'||path==='/owner/login'||params.has('owner'))return 'owner'"));
  assert.ok(index.includes("path.startsWith('/api/admin/') ? 'biner_admin_session'"));
  assert.ok(index.includes("path.startsWith('/api/owner/') ? 'biner_owner_session'"));
  assert.ok(index.includes("path.startsWith('/api/admin/') || path.startsWith('/api/owner/')"));
  assert.ok(index.includes("requireRole(user, path.startsWith('/api/admin/') ? ['admin'] : ['owner'])"));
  assert.ok(index.includes("u.status='ACTIVE'"));
  assert.ok(index.includes("WHERE s.token_hash=? AND s.expires_at > ?"));
});

test('current backend still exposes legacy financial/trading routes and has no Koin or Winrate API routes', () => {
  for (const path of [
    '/api/dipay/invoices',
    '/api/deposits',
    '/api/withdrawals',
    '/api/exchange',
    '/api/trading/positions',
    '/api/trading/open',
    '/api/admin/trades',
    '/api/admin/wallet/adjust',
    '/api/owner/system'
  ]) assert.ok(index.includes("'" + path + "'"), 'missing legacy route ' + path);

  for (const path of ['/api/koin', '/api/rounds', '/api/admin/winrate', '/api/winrate']) {
    assert.equal(index.includes("'" + path + "'"), false, 'unexpected Koin/Winrate route ' + path);
  }

  assert.ok(index.includes("path === '/api/admin/trades/'") || index.includes("path.match(/^\\/api\\/admin\\/trades"));
  assert.ok(index.includes("path === '/api/owner/bootstrap'"));
  assert.ok(index.includes('const publicMouSign = path.match'));
});

test('Owner login/bootstrap dependencies are explicit in source', () => {
  const start = index.indexOf('async function controlLogin(request, env, role)');
  const end = index.indexOf('async function rateLimitAuth', start);
  const controlLogin = index.slice(start, end);
  assert.match(controlLogin, /role === 'owner'\s*\? \[\{ username: env\.OWNER_USERNAME, password: env\.OWNER_PASSWORD \}\]/);
  assert.match(controlLogin, /CONTROL_LOGIN_NOT_CONFIGURED/);
  const bootstrapStart = index.indexOf("if (path === '/api/owner/bootstrap' && method === 'POST')");
  const bootstrapEnd = index.indexOf("if (path.startsWith('/api/admin/')", bootstrapStart);
  const bootstrap = index.slice(bootstrapStart, bootstrapEnd);
  assert.match(bootstrap, /env\.BINER_BOOTSTRAP_KEY/);
  assert.match(bootstrap, /owner_guard/);
});
