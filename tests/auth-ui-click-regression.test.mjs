import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('empty data-action attributes use hasAttribute instead of empty dataset strings', () => {
  for (const action of ['register-back', 'refresh', 'reveal-phone', 'reveal-bank', 'owner-reset']) {
    assert.ok(
      ui.includes(`hasAttribute('data-${action}')`),
      `click handler for data-${action} must use hasAttribute()`
    );
    assert.ok(
      !ui.includes(`if(b.dataset.${action.replace(/-([a-z])/g, (_, c) => c.toUpperCase())})`),
      `empty data-${action} must not be checked as a truthy dataset value`
    );
  }
  assert.ok(!ui.includes('data-register-confirm'), 'the extra confirmation page must be removed');
});

test('phone confirmation submit normalizes and validates the number, then opens password form directly', () => {
  assert.ok(ui.includes("const digits=rawPhone.replace(/[^0-9]/g,'')"));
  assert.ok(ui.includes("const normalizedPhone=digits.startsWith('62')?'0'+digits.slice(2):digits"));
  assert.ok(ui.includes("if(!/^0[0-9]{9,15}$/.test(normalizedPhone))"));
  assert.ok(ui.includes("state.registerPhone=normalizedPhone"));
  assert.ok(ui.includes("state.registerStep='password'"));
});
