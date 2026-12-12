import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Member bottom navigation has four primary destinations in game mode order', () => {
  const match = APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/);
  assert.ok(match, 'Member bottom navigation must exist');
  const entries = Array.from(match[0].matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g), item => [item[1], item[2]]);
  assert.deepEqual(entries, [
    ['home', 'Beranda'],
    ['results', 'Log'],
    ['arena', 'Arena'],
    ['profile', 'Profil']
  ]);
  assert.equal((match[0].match(/class="navbtn/g) || []).length, 4);
  assert.ok(APP_HTML.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important'));
});

test('Tas Koin and other secondary pages do not occupy a primary bottom tab', () => {
  const helper = blockBetween(APP_HTML, 'function memberNavTarget(page){', 'function render(){');
  assert.ok(helper.includes("if(['home','results','arena','profile'].includes(route))return route;"));
  assert.ok(helper.includes("if(route==='trade')return 'arena';"));
  assert.ok(helper.includes("if(route==='account-settings')return 'profile';"));
  assert.ok(helper.includes("return '';"));
  const nav = APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0] || '';
  assert.doesNotMatch(nav, /data-nav="sim-wallet"/);
  assert.ok(APP_HTML.includes("'sim-wallet':simWalletView"));
});

test('Member drawer follows the nine game-mode destinations and hides legacy money routes', () => {
  const userMenu = blockBetween(APP_HTML, 'function globalMenu(){', "if(state.portal==='admin'){");
  for (const entry of [
    "['home','⌂','Beranda Gim']",
    "['results','⌁','Log Ronde']",
    "['arena','▥','Arena Tantangan']",
    "['contracts','◷','Ronde Berjalan']",
    "['profit','▤','Statistik & Performa']",
    "['sim-wallet','◈','Tas Koin']",
    "['profile','◉','Profil & Keamanan']",
    "['messages','✉','Notifikasi']",
    "['help','?','Pusat Bantuan']"
  ]) assert.ok(userMenu.includes(entry), 'missing Member destination ' + entry);
  assert.doesNotMatch(userMenu, /legacy-trade|transactions|deposit|withdraw|exchange/);
  assert.ok(APP_HTML.includes("'sim-wallet':simWalletView"));
  assert.ok(APP_HTML.includes("help:helpView"));
});

test('Notifikasi opens the existing paginated inbox and preserves read actions', () => {
  assert.ok(APP_HTML.includes('function notificationListHtml(inbox=false)'));
  assert.ok(APP_HTML.includes('function messagesView()'));
  assert.ok(APP_HTML.includes('messages:messagesView'));
  assert.ok(APP_HTML.includes('<h1>Notifikasi</h1>'));
  assert.ok(APP_HTML.includes('nx-message-inbox'));
  assert.ok(APP_HTML.includes("if(state.page==='messages'){state.notificationsOpen=false;await pollUserNotifications();render()}"));
  assert.ok(APP_HTML.includes("const fromMessages=state.page==='messages'"));
  assert.ok(APP_HTML.includes('data-notification-read='));
  assert.ok(APP_HTML.includes('data-notifications-read-all'));
});

test('Member secondary pages have a working back-stack control', () => {
  assert.ok(APP_HTML.includes('function memberNavigate(page)'));
  assert.ok(APP_HTML.includes('function memberBack()'));
  assert.ok(APP_HTML.includes('function memberBackControl()'));
  assert.ok(APP_HTML.includes('data-member-back'));
  assert.ok(APP_HTML.includes('state.memberBackStack=stack.slice(-12)'));
  assert.ok(APP_HTML.includes("if(b.hasAttribute('data-member-back')){memberBack();render();return}"));
});

test('Member inbox is independent from MOU links and never renders MOU notification actions', () => {
  assert.doesNotMatch(APP_HTML, /data-notification-mou=/);
  assert.ok(APP_HTML.includes('visibleNotifications=(state.notifications||[]).filter'));
  assert.doesNotMatch(APP_HTML, /nx-mou-notification-action/);
  assert.ok(APP_HTML.includes('function messagesView()'));
});

function extractFunction(source, name) {
  const start = source.indexOf('function ' + name + '(');
  const next = source.indexOf('\nfunction ', start + 1);
  assert.ok(start >= 0, 'missing function ' + name);
  return source.slice(start, next > start ? next : source.length);
}

test('Koin Member route guard blocks legacy cash/trading pages and keeps safe aliases', () => {
  const allowlistMatch = APP_HTML.match(/const KOIN_MEMBER_ALLOWED_ROUTES = Object.freeze\((\[[\s\S]*?\])\);/);
  assert.ok(allowlistMatch, 'Koin Member route allowlist must exist');
  const allowedRoutes = new Function('return ' + allowlistMatch[1])();
  assert.deepEqual(allowedRoutes, [
    'home','results','arena','contracts','profit','sim-wallet','profile','messages','help'
  ]);

  const state = { user: { role: 'user' }, portal: 'user', page: 'home', memberBackStack: [] };
  const navigation = new Function(
    'state',
    'KOIN_MEMBER_ALLOWED_ROUTES',
    extractFunction(APP_HTML, 'memberNavigate') + '\n' +
      extractFunction(APP_HTML, 'memberBack') + '\n' +
      'return { memberNavigate, memberBack };'
  )(state, allowedRoutes);

  for (const blocked of ['deposit','withdraw','exchange','transactions','legacy-trade','mou','admin','owner']) {
    const before = state.page;
    navigation.memberNavigate(blocked);
    assert.equal(state.page, before, blocked + ' must not be reachable from Koin Member navigation');
  }
  navigation.memberNavigate('trade');
  assert.equal(state.page, 'arena', 'legacy trade alias must resolve only to the Koin Arena');
  navigation.memberNavigate('account-settings');
  assert.equal(state.page, 'profile', 'legacy account settings must not open the cash/wallet page');
  navigation.memberNavigate('contracts');
  assert.equal(state.page, 'contracts');

  state.memberBackStack = ['deposit'];
  navigation.memberBack();
  assert.equal(state.page, 'profile', 'legacy route in a stale back stack must resolve to a safe Koin page');

  const render = blockBetween(APP_HTML, 'function render(){', 'async function pollDipayInvoice()');
  assert.ok(render.includes("if(userArea&&!KOIN_MEMBER_ALLOWED_ROUTES.includes(state.page))state.page='profile';"));
});
