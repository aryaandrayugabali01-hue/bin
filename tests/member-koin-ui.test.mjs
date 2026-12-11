import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Authenticated Member retains all nine v1.1 Koin screen modules', () => {
  assert.match(ui, /const primary=\['home','results','arena','profile'\]/);
  for (const fn of [
    'memberKoinHomeView','memberKoinArenaView','memberKoinRoundsView',
    'memberKoinLogView','memberKoinStatsView','memberKoinBagView',
    'memberKoinProfileView','memberKoinNotificationsView','memberKoinHelpView'
  ]) assert.ok(ui.includes('function '+fn+'()'), 'missing Member screen '+fn);
});

test('Member copy remains closed-loop and contains no legacy cash or trading labels', () => {
  const start = ui.indexOf('function memberKoinHeader(');
  const end = ui.indexOf('function render(){', start);
  assert.ok(start >= 0 && end > start);
  const memberShell = ui.slice(start, end);
  assert.match(memberShell, /KOIN INTERNAL · CLOSED-LOOP NON-TUNAI/);
  assert.match(memberShell, /Data Koin untuk akun ini belum tersedia/);
  assert.doesNotMatch(memberShell, /DATA CONTOH|\bIDR\b|\bdeposit\b|\bwithdrawal\b|LONG\/SHORT/i);
});

test('Member navigation keeps four primary destinations', () => {
  assert.match(ui, /const primary=\['home','results','arena','profile'\]/);
  assert.match(ui, /data-nav="arena"/);
});

test('Member startup no longer calls legacy wallet, transaction or trading APIs', () => {
  const start = ui.indexOf('async function refresh(){');
  const end = ui.indexOf('\nfunction nav(){', start);
  assert.ok(start >= 0 && end > start);
  const refresh = ui.slice(start, end);
  assert.match(refresh, /api\('\/api\/notifications'\)/);
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  assert.doesNotMatch(refresh, /api\('\/api\/(?:wallet|transactions|trading\/positions)'\)/);
  assert.doesNotMatch(refresh, /dipay-form|withdraw-form/);
});
