import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const start = source.indexOf('/* BEGIN BINER MEMBER TERMINAL SKIN — 2026-12-14 */');
const end = source.indexOf('/* END BINER MEMBER TERMINAL SKIN — 2026-12-14 */');
const skin = start >= 0 && end > start
  ? source.slice(start, end + '/* END BINER MEMBER TERMINAL SKIN — 2026-12-14 */'.length)
  : '';

test('terminal visual skin exists and is scoped to authenticated Member', () => {
  assert.ok(skin, 'Member terminal skin markers must exist exactly in src/ui.js');
  assert.match(skin, /body\.user-portal-active\s*\{/);
  const unscopedSelectors = skin.split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => /^(?:html\b|body(?:\s|[.#:{])|:root\b|#app\b|\.biner-|\.nx-|\.owner-)/.test(line)
      && !line.startsWith('body.user-portal-active'));
  assert.deepEqual(unscopedSelectors, [], 'Every terminal selector must be scoped to body.user-portal-active');
});

test('Member terminal toolbar and drawer replace only Member navigation presentation', () => {
  assert.match(source, /function syncMemberTerminalToolbar\(active\)/);
  assert.match(source, /syncMemberTerminalToolbar\(userArea\)/);
  assert.match(skin, /body\.user-portal-active #bottom\{display:none!important\}/);
  assert.match(source, /function globalMenu\(\)/);
  assert.match(source, /nx-user-navigation-drawer/);
});

test('public authentication and control portals keep their separate render paths', () => {
  assert.match(source, /function authView\(\)/);
  assert.match(source, /function publicLandingView\(\)/);
  assert.match(source, /body\.owner-portal-active/);
  assert.match(source, /nx-admin-console/);
});

test('existing Member view and route functions remain available', () => {
  for (const name of [
    'memberKoinHomeView',
    'memberKoinArenaView',
    'memberKoinRoundsView',
    'memberKoinLogView',
    'memberKoinStatsView',
    'memberKoinBagView',
    'memberKoinProfileView',
    'memberKoinNotificationsView',
    'memberKoinHelpView'
  ]) {
    assert.match(source, new RegExp('function ' + name + '\\('), name + ' must remain');
  }
  assert.match(source, /data-global-nav=/);
  assert.match(source, /data-koin-stage-open/);
});
