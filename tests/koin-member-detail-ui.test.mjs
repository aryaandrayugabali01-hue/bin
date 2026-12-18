import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Tas Koin exposes each backend ledger entry as a detail action', () => {
  assert.match(ui,/data-koin-ledger-open=/);
  assert.match(ui,/function openMemberKoinLedgerItem\(ledgerId\)/);
  assert.match(ui,/\.find\(row=>String\(row\.id\)===id\)/);
  assert.match(ui,/state\.koinSelectedLedgerItem=item/);
  assert.match(ui,/memberNavigate\('koin-ledger-detail'\)/);
});

test('Ledger detail renders the authoritative event, deltas, resulting balances and reference', () => {
  assert.match(ui,/function memberKoinLedgerDetailView\(\)/);
  for (const value of [
    'ID Mutasi','Jenis mutasi','Perubahan Koin tersedia',
    'Perubahan Koin dicadangkan','Saldo tersedia setelah mutasi',
    'Saldo dicadangkan setelah mutasi','Jenis referensi','ID referensi','Catatan'
  ]) assert.ok(ui.includes(value),'Missing ledger detail field: '+value);
  assert.match(ui,/state\.koinSelectedLedgerItem/);
});

test('Member inbox items open notification detail while the notification bell keeps its read action', () => {
  assert.match(ui,/inbox&&state\.portal==='user'\?'data-koin-notification-open':'data-notification-read'/);
  assert.ok(ui.includes('async function openMemberKoinNotification(notificationId)'));
  assert.doesNotMatch(ui,/async async function openMemberKoinNotification/);
  assert.match(ui,/await api\('\/api\/notifications'/);
  assert.match(ui,/String\(row\.id\)===id&&String\(row\.reference_type\|\|''\)\.toUpperCase\(\)!=='MOU'/);
  assert.match(ui,/api\('\/api\/notifications',\{method:'POST',body:\{notificationId:id\}\}\)/);
  assert.match(ui,/memberNavigate\('koin-notification-detail'\)/);
  assert.match(ui,/if\(b\.dataset\.notificationRead\)/);
});

test('Notification detail exposes message metadata from the authenticated inbox result', () => {
  assert.match(ui,/function memberKoinNotificationDetailView\(\)/);
  for (const value of ['Jenis referensi','ID referensi','Waktu dibaca','Pesan']) {
    assert.ok(ui.includes(value),'Missing notification detail field: '+value);
  }
  assert.match(ui,/state\.koinSelectedNotification/);
});

test('Both secondary detail states are registered for Member render and back navigation', () => {
  assert.match(ui,/koin-ledger-detail/);
  assert.match(ui,/koin-notification-detail/);
  assert.match(ui,/memberKoinLedgerDetailView/);
  assert.match(ui,/memberKoinNotificationDetailView/);
});
