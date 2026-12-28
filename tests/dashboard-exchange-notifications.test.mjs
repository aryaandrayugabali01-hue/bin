import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Member Home prioritizes the isolated virtual IDR simulator dashboard', () => {
  const home = ui.slice(ui.indexOf('function homeView()'), ui.indexOf('function transactionsView()'));
  assert.match(home, /biner-sim-home-balance/);
  assert.match(home, /Saldo Simulasi Virtual/);
  assert.match(home, /Ringkasan Simulasi/);
  assert.doesNotMatch(home, /nx-home-balance-summary|TOTAL ESTIMASI ASET|data-page="deposit"|data-page="withdraw"|data-page="exchange"/);
  assert.doesNotMatch(home, /<section class="nx-home-portfolio">/);
});

test('User notification bell is in the global header and polls the notification API', () => {
  assert.match(ui, /id="global-notification-slot"/);
  assert.match(ui, /id="global-notifications-root"/);
  assert.match(ui, /bellSlot\.innerHTML=userArea\?notificationBell\(\):''/);
  assert.match(ui, /async function pollUserNotifications\(\)/);
  assert.match(ui, /api\('\/api\/notifications'\)/);
  assert.match(ui, /state\.notificationsUnread>previous/);
  assert.doesNotMatch(ui.slice(ui.indexOf('function homeView()'), ui.indexOf('function transactionsView()')), /data-notifications-toggle/);
});

test('Exchange amount input is correctly named and the all-balance button fills the selected source asset', () => {
  assert.match(ui, /<input id="exchange-amount" name="amount" type="number"/);
  assert.match(ui, /data-exchange-all/);
  assert.match(ui, /Tukar Semua Saldo/);
  assert.match(ui, /if\(b\.hasAttribute\('data-exchange-all'\)\)/);
  assert.match(ui, /const from=state\.exchangeFrom\|\|'IDR'/);
  assert.match(ui, /state\.exchangeAmount=from==='IDR'\?String\(Math\.floor\(available\)\):available\.toFixed\(8\)/);
  assert.match(ui, /step="'\+\(from==='IDR'\?'1':'any'\)\+'/);
  assert.match(ui, /if\(e\.target\.id==='exchange-amount'\)\{state\.exchangeAmount=e\.target\.value/);
});

test('Exchange confirmation validates the amount and submits named form data to the exchange API', () => {
  assert.match(ui, /if\(f\.id==='exchange-form'\)\{const amount=Number\(String\(data\.amount\|\|''\)/);
  assert.match(ui, /Masukkan nominal penukaran yang valid/);
  assert.match(ui, /Nominal melebihi saldo tersedia/);
  assert.match(ui, /api\('\/api\/exchange',\{method:'POST',body:data/);
});

test('User transaction history keeps payment and settlement detail inside the accordion', () => {
  assert.doesNotMatch(ui, /Status Trade Saya/);
  assert.match(ui, /function transactionHistoryRows\(\)/);
  assert.match(ui, /nx-history-accordion-body/);
  assert.match(ui, /Catatan settlement/);
  assert.match(ui, /Catatan Admin/);
  assert.match(ui, /Profit \/ Loss/);
});
