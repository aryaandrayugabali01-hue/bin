import assert from 'node:assert/strict';
import vm from 'node:vm';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';

test('generated browser application script parses before deployment', () => {
  const scriptStart = APP_HTML.indexOf('<script');
  assert.notEqual(scriptStart, -1, 'application script tag must exist');
  const contentStart = APP_HTML.indexOf('>', scriptStart) + 1;
  const contentEnd = APP_HTML.indexOf('</script>', contentStart);
  assert.ok(contentStart > scriptStart && contentEnd > contentStart, 'application script must be closed');
  assert.equal(APP_HTML.indexOf('<script', scriptStart + 1), -1, 'expected a single application script');
  try {
    new vm.Script(APP_HTML.slice(contentStart, contentEnd), { filename: 'biner-browser.js' });
  } catch (error) {
    console.error(error.stack);
    throw error;
  }
});

test('Owner console retains finance summary and transaction activity panels', () => {
  assert.match(APP_HTML, /TOTAL TRANSAKSI/);
  assert.match(APP_HTML, /DEPOSIT/);
  assert.match(APP_HTML, /WITHDRAWAL/);
  assert.match(APP_HTML, /owner-data-table/);
  assert.match(APP_HTML, /owner-system-form/);
});
