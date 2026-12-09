import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');

test('auth delegated actions preserve explicit data-action handling', () => {
  for (const action of ['register-back', 'refresh', 'reveal-phone', 'reveal-bank', 'owner-reset']) {
    assert.ok(ui.includes("hasAttribute('data-" + action + "')"));
  }
});

test('signup uses a single reference-style form with email, name, WhatsApp and password', () => {
  const start=ui.indexOf('function authView(){'), end=ui.indexOf('function coinLogo',start+1);
  assert.ok(start>=0&&end>start);
  const view=ui.slice(start,end);
  for(const field of ['name="email"','name="displayName"','name="phone"','name="password"'])assert.ok(view.includes(field));
  assert.ok(view.includes("isLogin?'Masuk':'Daftar'"));
  assert.ok(view.includes('dengan Google</span>'));
  assert.ok(view.includes('data-auth-password-toggle'));
  assert.ok(view.includes('href="/api/auth/google/start"'));
  assert.ok(view.includes('data-tab="'+(isLogin'));
});

test('registration normalizes and validates Indonesia WhatsApp numbers before submitting',()=>{
  assert.ok(ui.includes("const digits=String(data.phone||'').replace(/[^0-9]/g,'')"));
  assert.ok(ui.includes("const normalizedPhone=digits.startsWith('62')?'0'+digits.slice(2):digits"));
  assert.ok(ui.includes("if(!/^0[0-9]{9,15}$/.test(normalizedPhone))"));
  assert.ok(ui.includes("body:{email,phone:normalizedPhone,displayName,password:data.password}"));
});
