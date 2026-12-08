import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

const wordmark = await readFile(new URL('../public/biner-wordmark.svg', import.meta.url), 'utf8');
const darkWordmark = await readFile(new URL('../public/biner-wordmark-dark.svg', import.meta.url), 'utf8');
const mark = await readFile(new URL('../public/biner-mark.svg', import.meta.url), 'utf8');
const favicon = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8');

test('BINER wordmarks spell the current brand and use the expected standalone vector layout', () => {
  for (const asset of [wordmark, darkWordmark]) {
    assert.match(asset, /<svg[^>]+viewBox="0 0 1962 621"/);
    assert.match(asset, />BINER</);
    assert.match(asset, /CONNECTING MARKETS\. CREATING VALUE\./);
    assert.match(asset, /#23c4cb/i);
    assert.match(asset, /#1fa544/i);
    assert.match(asset, /#e40035/i);
  }
});

test('BINER application mark and favicon use the B monogram', () => {
  assert.match(mark, /viewBox="0 0 400 440"/);
  assert.match(mark, />B</);
  assert.match(favicon, />B</);
  assert.match(APP_HTML, /src="\/biner-mark\.svg"/);
  assert.match(APP_HTML, /src="\/biner-wordmark\.svg"/);
  assert.doesNotMatch(APP_HTML, /<symbol id="nx-logo-mark"|<symbol id="nx-logo-lockup"|<use href="#nx-logo-|nx-svg-definitions/);
});

test('Brand assets are used by loading, main header, authentication, Trade, Home and Profile', () => {
  for (const className of ['nx-boot-logo','nx-logo-lockup','nx-auth-brand','nx-trade-brandmark','nx-home-logo','nx-profile-logo']) {
    assert.ok(APP_HTML.includes(className), 'missing logo target: ' + className);
  }
  assert.match(APP_HTML, /biner-wordmark\.svg/);
  assert.match(APP_HTML, /biner-mark\.svg/);
});
