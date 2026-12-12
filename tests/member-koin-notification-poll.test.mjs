import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const start = source.indexOf('async function pollUserNotifications(){');
const end = source.indexOf("document.addEventListener('submit'", start);
assert.notEqual(start, -1, 'Member notification poller must exist');
assert.notEqual(end, -1, 'Member notification poller must end before form handlers');
const poller = source.slice(start, end);

test('notification polling is scoped to authenticated Member portal', () => {
  assert.match(poller, /if\(!state\.user\|\|state\.user\.role!=='user'\|\|state\.portal!=='user'\)return;/);
});

test('new Member notifications re-render the Koin page instead of the legacy messages view', () => {
  assert.match(poller, /if\(state\.page==='messages'&&newItems\.length\)render\(\);/);
  assert.doesNotMatch(poller, /messagesView\(\)/);
});

test('Member notification toasts use account-neutral wording', () => {
  assert.doesNotMatch(poller, /transaksi\/trading|notifikasi transaksi/);
  assert.match(poller, /pembaruan akun/);
});
