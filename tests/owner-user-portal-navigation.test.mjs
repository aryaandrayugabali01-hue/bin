import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Owner console follows the four Revisi 6 menus', () => {
  const owner=APP_HTML.slice(APP_HTML.indexOf('async function ownerView(){'),APP_HTML.indexOf('function maskPrivateValue('));
  const tabs=['home','transactions','admins','system'];
  assert.ok(owner.includes("nav=[['home','⌂','Home'],['transactions','⇄','Transaksi'],['admins','♙','Kelola Admin'],['system','⚙','Kontrol Sistem']]"));
  assert.ok(owner.includes("api('/api/owner/transactions?limit=200')"));
  assert.match(owner,/READ ONLY/);
  assert.match(owner,/Transaksi Deposit/);
  assert.match(owner,/Transaksi Withdrawal/);
  const quote=String.fromCharCode(39);
  assert.ok(owner.includes('data-owner-tab="'+quote+'+item[0]+'+quote+'"'));
  assert.ok(owner.includes('data-owner-panel="'+quote+'+name+'+quote+'"'));
  for(const tab of tabs)assert.ok(owner.includes("'"+tab+"'"),'missing Owner tab: '+tab);
  assert.match(owner,/owner-admin-create-form/);
  assert.match(owner,/owner-system-form/);
  assert.ok(owner.includes("api('/api/owner/audit')"));
  for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(owner.includes(route),false);
  assert.ok(APP_HTML.includes("if(['home','transactions','admins','system'].includes(selected))"));
});

test('User menu is a fixed vertical navigation drawer with close and backdrop behavior', () => {
  assert.match(APP_HTML, /class="nx-user-navigation-drawer"/);
  assert.match(APP_HTML, /data-global-menu-close/);
  assert.match(APP_HTML, /nx-user-navigation-links/);
  assert.match(APP_HTML, /body\.nx-user-drawer-open #global-menu-panel/);
  assert.match(APP_HTML, /body\.nx-user-drawer-open:before/);
  assert.match(APP_HTML, /body\.nx-user-drawer-open\{overflow:hidden!important;overscroll-behavior:none!important\}/, 'background scroll must be locked while drawer is open');
  assert.match(APP_HTML, /body\.nx-user-drawer-open \.nx-global-header\{z-index:131!important\}/, 'header stacking context must sit above the drawer backdrop');
  assert.match(APP_HTML, /body\.nx-user-drawer-open #global-menu-panel\{z-index:132!important;pointer-events:auto!important;touch-action:pan-y\}/, 'drawer must remain interactive above backdrop');
  assert.match(APP_HTML, /document\.addEventListener\('keydown'/);
  assert.match(APP_HTML, /\$\('#bottom'\)\.style\.display='none'/);
});

test('Trade confirmation is a stable slide-up sheet that covers direction controls until a choice', () => {
  assert.match(APP_HTML, /nx-trade-sheet-backdrop/);
  assert.match(APP_HTML, /nx-trade-sheet-handle/);
  assert.match(APP_HTML, /nx-trade-sheet-enter/);
  assert.match(APP_HTML, /body\.trade-sheet-open \.nx-trade-action-footer\{visibility:hidden!important;pointer-events:none!important/);
  assert.match(APP_HTML, /data-trade-confirm/);
  assert.match(APP_HTML, /data-trade-cancel/);
  assert.match(APP_HTML, /state\.tradeConfirm=null;state\.tradeBusy=false;render\(\)/);
});

test('User transaction history retains the collapsible transaction accordion', () => {
  const start = APP_HTML.indexOf('function transactionHistoryRows()');
  const end = APP_HTML.indexOf('function depositView()', start);
  assert.ok(start >= 0 && end > start);
  const history = APP_HTML.slice(start, end);
  assert.match(history, /<details class="nx-history-card">/);
  assert.match(history, /<summary class="nx-history-summary">/);
  assert.match(history, /nx-history-accordion-body/);
});
