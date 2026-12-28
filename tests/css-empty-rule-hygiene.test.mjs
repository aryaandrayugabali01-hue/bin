import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const start = ui.indexOf('<style');
const open = ui.indexOf('>', start) + 1;
const end = ui.indexOf('</style>', open);
assert.ok(start >= 0 && open > 0 && end > open);
const css = ui.slice(open, end);

test('application stylesheet contains no empty CSS rules or empty media wrappers', () => {
  assert.doesNotMatch(css, /\{\s*\}/, 'empty CSS blocks have no effect and should not remain');
});
