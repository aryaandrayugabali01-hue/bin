import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('Admin and Owner login await their own dashboard data before showing success', () => {
  assert.ok(ui.includes("state.user=res.user;state.page=state.portal==='owner'?'owner':'admin';"));
  assert.ok(ui.includes("const dashboard=state.portal==='owner'?await ownerView():await adminView();"));
  assert.ok(ui.includes("if(state.page==='admin'){app.innerHTML=dashboard;applyAdminTab();}"));
  assert.ok(ui.includes("else app.innerHTML=dashboard;"));
  assert.ok(!ui.includes("state.page=state.portal==='owner'?'owner':'admin';\n  render();toast('Login '"));
});

test('Session cookies are explicitly included on same-site API requests', () => {
  assert.ok(ui.includes("credentials:'include'"));
});

test('Admin and Owner dashboard loading failures show a visible retry action', () => {
  assert.ok(ui.includes("Dashboard '+(state.portal==='owner'?'Owner':'Admin')+' belum dapat dimuat"));
  assert.ok(ui.includes('Dashboard Admin belum dapat dimuat')) || assert.ok(ui.includes('Dashboard Owner belum dapat dimuat'));
  assert.ok(ui.includes('Ulangi memuat dashboard'));
  assert.ok(ui.includes("if(state.page==='admin'||state.page==='owner')render();else{await refresh();if(state.page==='trade'||state.page==='legacy-trade')await loadTradeMarket(true)}}"));
});
