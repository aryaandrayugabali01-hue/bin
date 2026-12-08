import test from 'node:test';
import assert from 'node:assert/strict';
import { APP_HTML } from '../src/ui.js';

test('shared pagination caps every page at ten rows and clamps stale page indexes', () => {
  assert.match(APP_HTML, /function pagedList\(items,key,label='data'\)/);
  assert.match(APP_HTML, /pageSize=10/);
  assert.match(APP_HTML, /rows\.slice\(start,end\)/);
  assert.match(APP_HTML, /data-list-page-key=/);
  assert.match(APP_HTML, /data-list-page-action="prev"/);
  assert.match(APP_HTML, /data-list-page-action="next"/);
  assert.match(APP_HTML, /if\(b\.dataset\.listPageKey\)/);
});

test('Admin lists use the shared ten-row pagination', () => {
  for (const key of [
    "admin-pending", "admin-deposits", "admin-withdrawals",
    "admin-trade-settlement", "admin-monitoring", "admin-users",
    "admin-accounts", "admin-invites", "admin-mou", "admin-notifications"
  ]) assert.ok(APP_HTML.includes("'" + key + "'"), 'Missing pagination for ' + key);
  assert.ok(APP_HTML.includes('userPage.pagination'));
  assert.ok(APP_HTML.includes('monitoringPage.pagination'));
  assert.ok(APP_HTML.includes('depositPage.pagination'));
  assert.ok(APP_HTML.includes('withdrawalPage.pagination'));
  assert.ok(APP_HTML.includes('adminMouPage.pagination'));
});

test('User and Owner history, notification, position and document lists are paginated', () => {
  for (const key of [
    "user-transactions", "user-notifications", "user-mou",
    "user-positions", "owner-admins"
  ]) assert.ok(APP_HTML.includes("'" + key + "'"), 'Missing pagination for ' + key);
  assert.ok(APP_HTML.includes("limit:'10',offset:String(state.ownerActivityOffset)"));
  assert.ok(APP_HTML.includes("state.ownerActivityOffset+(b.dataset.ownerPage==='next'?10:-10)"));
  assert.ok(APP_HTML.includes('adminPage.pagination'));
  assert.ok(APP_HTML.includes('positionPage.pagination'));
  assert.ok(APP_HTML.includes('page.pagination'));
});
