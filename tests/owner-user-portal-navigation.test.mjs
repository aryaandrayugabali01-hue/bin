import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('Owner console is split into Home, Transaksi, Kelola Admin and Kontrol Sistem', () => {
  const tabs = ['home','transactions','koin','admins','system'];
  assert.ok(APP_HTML.includes("ownerNav=[['home','⌂','Home'],['transactions','⇄','Transaksi'],['koin','◈','Koin Game'],['admins','♙','Kelola Admin'],['system','⚙','Kontrol Sistem']]"));
  const quote = String.fromCharCode(39);
  assert.ok(APP_HTML.includes('data-owner-tab="' + quote + '+item[0]+' + quote + '"'), 'Owner nav data binding is missing');
  assert.ok(APP_HTML.includes('data-owner-panel="' + quote + '+name+' + quote + '"'), 'Owner panel data binding is missing');
  for (const tab of tabs) assert.ok(APP_HTML.includes("'"+tab+"'"), 'missing Owner tab state: '+tab);
  assert.match(APP_HTML, /class="owner-bottom-nav"/);
  assert.match(APP_HTML, /owner-home-cards/);
  assert.match(APP_HTML, /TOTAL TRANSAKSI/);
  assert.match(APP_HTML, /TOTAL DEPOSIT/);
  assert.match(APP_HTML, /TOTAL WITHDRAWAL/);
  assert.match(APP_HTML, /owner-data-table/);
  assert.match(APP_HTML, /owner-admin-create-form/);
  assert.match(APP_HTML, /owner-koin-provision-form/);
  assert.match(APP_HTML, /owner-koin-settings-form/);
  assert.match(APP_HTML, /owner-koin-recovery-form/);
  assert.match(APP_HTML, /owner-system-form/);
  assert.match(APP_HTML, /if\(b\.dataset\.ownerTab\)/);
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
