import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const tabs = ['dashboard','deposits','withdrawals','trading','wallet','users','accounts','invites','mou'];

test('Admin console has ShariaEarn-style section tabs and working panels', () => {
  for (const tab of tabs) {
    assert.ok(APP_HTML.includes("['" + tab + "'"), 'missing Admin tab definition: ' + tab);
    assert.ok(APP_HTML.includes('data-admin-panel="' + tab + '"'), 'missing Admin panel: ' + tab);
  }
  assert.ok(APP_HTML.includes("data-admin-tab=\"'+item[0]+'\""));
  assert.ok(APP_HTML.includes('function applyAdminTab()'));
  assert.ok(APP_HTML.includes('panel.style.display=panel.dataset.adminPanel===active'));
  assert.ok(APP_HTML.includes('state.adminTab=b.dataset.adminTab'));
});


test('all-element Admin and navigation selectors use querySelectorAll', () => {
  assert.ok(APP_HTML.includes("const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];"));
  assert.ok(APP_HTML.includes("$$('[data-admin-panel]').forEach("));
  assert.ok(APP_HTML.includes("$$('[data-admin-tab]').forEach("));
  assert.ok(APP_HTML.includes("$$('[data-nav]').forEach("));
});

test('Admin uses a vertical hamburger sidebar while retaining the compact bottom navigation', () => {
  assert.ok(APP_HTML.includes('class="nx-global-menu-close" data-global-menu-close'));
  assert.ok(APP_HTML.includes('.nx-global-menu-admin .nx-admin-hamburger-grid{display:flex!important;flex-direction:column!important'));
  assert.ok(APP_HTML.includes('class="nx-admin-bottom"'));
  assert.ok(APP_HTML.includes('data-admin-more-toggle'));
  const linksStart = APP_HTML.indexOf("const links=[['dashboard'");
  const linksEnd = APP_HTML.indexOf("nx-admin-hamburger-grid", linksStart);
  assert.ok(linksStart >= 0 && linksEnd > linksStart, 'Admin shared navigation array must exist');
  const links = APP_HTML.slice(linksStart, linksEnd);
  for (const tab of tabs) assert.ok(links.includes("['" + tab + "'"), 'missing Admin hamburger item: ' + tab);
  assert.ok(APP_HTML.includes("data-admin-tab=\"'+item[0]+'\""));
});

test('Trade settlement queue refreshes on tab entry and while Admin stays open', () => {
  assert.ok(APP_HTML.includes('function refreshAdminTrades(showError=false)'));
  assert.ok(APP_HTML.includes("if(state.adminTab==='trading')await refreshAdminTrades(true)"));
  assert.ok(APP_HTML.includes('function adminTradeQueueHasDirtyInput(queue)'));
  assert.ok(APP_HTML.includes('async function pollAdminTransactionNotifications()'));
  assert.ok(APP_HTML.includes('tradeQueue.innerHTML=adminTradeSettlementMarkup(tradeResponse.trades||[])'));
  assert.ok(APP_HTML.includes('},30000);'));
  assert.ok(!APP_HTML.includes('function startAdminTradeSync()'));
  assert.ok(APP_HTML.includes('id="admin-trade-settlement-queue"'));
  assert.ok(APP_HTML.includes("api('/api/admin/trades')"));
});

test('Admin notification bell and dashboard alert include pending Trade settlements', () => {
  assert.ok(APP_HTML.includes("kind:'Trade · perlu settlement Admin'"));
  assert.ok(APP_HTML.includes("tab:'trading'"));
  assert.ok(APP_HTML.includes('pendingTradeCount=(t.trades||[]).length'));
  assert.ok(APP_HTML.includes("adminTransactionNoticeMarkup(pendingDepositCount,pendingWithdrawalCount,pendingTradeCount)"));
  assert.ok(APP_HTML.includes("['pendingDeposits','Menunggu','◷',String(pendingDepositCount+pendingWithdrawalCount+pendingTradeCount),'Deposit · Withdrawal · Trade settlement']"));
});
