import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8');
const localVars = await readFile(new URL('../.dev.vars.example', import.meta.url), 'utf8');

test('Local setup documents the separate Admin and Owner login portals', () => {
  assert.match(readme, /\/admin\/login/);
  assert.match(readme, /\/owner\/login/);
  assert.doesNotMatch(readme, /Profile\s*→\s*Owner initialization/i);
});

test('Local environment template contains distinct Admin and Owner credentials', () => {
  for (const name of ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'OWNER_USERNAME', 'OWNER_PASSWORD']) {
    assert.match(localVars, new RegExp('^' + name + '=', 'm'));
  }
  assert.match(readme, /BINER_BOOTSTRAP_KEY.*legacy/i);
});
