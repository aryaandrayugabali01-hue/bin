import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('User bottom navigation follows the five destinations in the approved BINER visual order', () => {
  const match = APP_HTML.match(/<nav id="bottom" class="bottom" aria-label="Navigasi utama">[\s\S]*?<\/nav>/);
  assert.ok(match, 'User bottom navigation must exist');
  const entries = Array.from(match[0].matchAll(/data-nav="([^"]+)"[\s\S]*?<span>([^<]+)<\/span>/g), item => [item[1], item[2]]);
  assert.deepEqual(entries, [
    ['home', 'Beranda'],
    ['trade', 'Trading'],
    ['results', 'Riwayat'],
    ['sim-wallet', 'Dompet'],
    ['profile', 'Profil']
  ]);
  assert.equal((match[0].match(/class="navbtn/g) || []).length, 5);
});

test('Virtual IDR wallet has a dedicated tab and remains separate from the legacy wallet', () => {
  const helper = blockBetween(APP_HTML, 'function memberNavTarget(page){', 'function render(){');
  assert.match(helper, /route==='sim-wallet'\)return 'sim-wallet'/);
  assert.doesNotMatch(helper, /\['profile','account-settings','sim-wallet'/);
  assert.match(APP_HTML, /'sim-wallet':simWalletView/);
  assert.match(APP_HTML, /if\(b\.dataset\.nav\)\{state\.page=b\.dataset\.nav/);
});

test('User sidebar replaces Dokumen MOU with Pesan while Admin MOU navigation remains separate', () => {
  const userMenu = blockBetween(APP_HTML, 'function globalMenu(){', "if(state.portal==='admin'){");
  assert.match(userMenu, /\['messages','✉','Pesan'\]/);
  assert.doesNotMatch(userMenu, /Dokumen MOU|\['mou'/);
  assert.match(APP_HTML, /\['mou','▧','Dokumen MOU'\]/);
});

test('Pesan opens the existing paginated notification inbox and preserves read actions', () => {
  assert.match(APP_HTML, /function notificationListHtml\(inbox=false\)/);
  assert.match(APP_HTML, /function messagesView\(\)/);
  assert.match(APP_HTML, /messages:messagesView/);
  assert.match(APP_HTML, /nx-message-inbox/);
  assert.match(APP_HTML, /if\(state\.page==='messages'\)\{state\.notificationsOpen=false;await pollUserNotifications\(\);render\(\)\}/);
  assert.match(APP_HTML, /const fromMessages=state\.page==='messages'/);
  assert.match(APP_HTML, /data-notification-read=/);
  assert.match(APP_HTML, /data-notifications-read-all/);
});

test('User inbox is independent from MOU links and never renders MOU notification actions', () => {
  assert.doesNotMatch(APP_HTML, /data-notification-mou=/);
  assert.match(APP_HTML, /visibleNotifications=\(state\.notifications\|\|\[\]\)\.filter/);
  assert.doesNotMatch(APP_HTML, /nx-mou-notification-action/);
  assert.match(APP_HTML, /function messagesView\(\)/);
});
