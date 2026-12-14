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
    ['home', 'Home'],
    ['arena', 'Arena'],
    ['results', 'Log'],
    ['profile', 'Profil']
  ]);
  assert.equal((match[0].match(/class="navbtn/g) || []).length, 4);
  assert.ok(APP_HTML.includes('grid-template-columns:repeat(4,minmax(0,1fr))!important'));
});

test('Tas Koin and other secondary pages do not occupy a primary bottom tab', () => {
  const helper = blockBetween(APP_HTML, 'function memberNavTarget(page){', 'function render(){');
  assert.ok(helper.includes("if(['home','arena','results','profile'].includes(route))return route;"));
  assert.ok(helper.includes("if(route==='trade')return 'arena';"));
  assert.ok(helper.includes("if(route==='account-settings')return 'profile';"));
  assert.ok(helper.includes("return '';"));
  const nav = APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/)?.[0] || '';
  assert.doesNotMatch(nav, /data-nav="sim-wallet"/);
  assert.ok(APP_HTML.includes("'sim-wallet':simWalletView"));
});

test('Member drawer follows the final 20-screen destinations and hides legacy money routes', () => {
  const userMenu = blockBetween(APP_HTML, 'function globalMenu(){', "if(state.portal==='admin'){");
  for (const entry of [
    "['home','⌂','Home']",
    "['arena','▥','Arena']",
    "['results','⇄','Log Permainan','games']",
    "['results','◈','Log Top Up','topup']",
    "['all-symbols','◎','Semua Simbol']",
    "['profile','♙','Profil & Akun']",
    "['koin-settings','⚙','Pengaturan']",
    "['help','?','Pusat Bantuan']"
  ]) assert.ok(userMenu.includes(entry), 'missing Member destination ' + entry);
  assert.match(userMenu,/Syarat &amp; Ketentuan/);
  assert.match(userMenu,/Kebijakan Privasi/);
  assert.ok(userMenu.includes('id="logout"'));
  assert.doesNotMatch(userMenu, /legacy-trade|transactions|deposit|withdraw|exchange/);
  assert.ok(APP_HTML.includes("if(b.dataset.logTab&&['games','topup'].includes(b.dataset.logTab))state.koinLogTab=b.dataset.logTab;"));
  assert.ok(APP_HTML.includes("'all-symbols':memberKoinAllSymbolsView"));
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
