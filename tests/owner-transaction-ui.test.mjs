import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('background transaction polling is limited to Admin and Owner notification endpoints', () => {
  assert.match(ui, /pollAdminTransactionNotifications\(\)/);
  assert.match(ui, /pollOwnerTransactionNotifications\(\)/);
  assert.match(ui, /api\('\/api\/admin\/overview'\)/);
  assert.match(ui, /api\('\/api\/owner\/activity\?type=all&limit=1&offset=0'\)/);
  assert.doesNotMatch(ui, /setInterval\(\(\)=>\{if\(state\.user\)refresh\(\{background:true\}\)/);
});

test('Owner proof actions open a modal image and do not inject images into transaction cards', () => {
  assert.match(ui, /showOwnerProofModal\(proofData\.proofDataUrl,'Bukti transfer deposit'\)/);
  assert.match(ui, /showOwnerProofModal\(proofData\.proofDataUrl,'Bukti pengiriman withdrawal'\)/);
  assert.match(ui, /owner-proof-modal-backdrop/);
  assert.match(ui, /aria-modal="true"/);
});

test('Owner IP address fields display only recorded IP values and omit missing-value prose', () => {
  assert.match(ui, /esc\(userIp\)/);
  assert.match(ui, /esc\(adminIp\)/);
  assert.match(ui, /owner-data-city/);
  assert.match(ui, /owner-data-ip/);
  assert.doesNotMatch(ui, /userIp\|\|'IP tidak tercatat'/);
  assert.doesNotMatch(ui, /adminIp\|\|'IP tidak tercatat'/);
});

test('Trade market polling updates market components without rerendering the full page', () => {
  assert.match(ui, /const backgroundUpdate=Boolean\(force&&sameMarket\)/);
  assert.match(ui, /if\(!backgroundUpdate\)render\(\)/);
  assert.match(ui, /if\(backgroundUpdate\)updateTradeMarketElements\(\);else render\(\)/);
});
