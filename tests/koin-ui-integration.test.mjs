import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Member refresh reads account and ledger only through authenticated Koin endpoints', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', '\nfunction nav()');
  assert.match(refresh, /api\('\/api\/koin\/account'\)/);
  assert.match(refresh, /api\('\/api\/koin\/ledger\?limit=30'\)/);
  assert.match(refresh, /state\.koinAccount=results\[2\]\.value\.account\|\|null/);
  assert.match(refresh, /state\.koinLedger=Array\.isArray\(results\[3\]\.value\.entries\)/);
  assert.match(ui, /koinAccount:null,koinLedger:\[\],koinError:'',koinLedgerError:''/);
});

test('Member balance display derives exact totals with integer Koin subunits', () => {
  const helper = blockBetween(ui, 'function memberKoinSubunits(value){', 'function memberKoinEmptyState(');
  assert.match(helper, /BigInt\(parts\[0\]\)\*100n/);
  assert.match(helper, /function memberKoinFormatSubunits\(value\)/);
  assert.match(helper, /function memberKoinLedgerHtml\(limit=30\)/);
  assert.match(helper, /ROUND_WIN_PROFIT/);
  assert.match(helper, /ADMIN_CREDIT/);
  const home = blockBetween(ui, 'function memberKoinHomeView(){', 'function memberKoinArenaView(){');
  const bag = blockBetween(ui, 'function memberKoinBagView(){', 'function memberKoinProfileView(){');
  for (const view of [home, bag]) {
    assert.match(view, /state\.koinAccount/);
    assert.match(view, /memberKoinSubunits\(account\.availableKoin\)\+memberKoinSubunits\(account\.reservedKoin\)/);
    assert.match(view, /memberKoinLedgerHtml/);
    assert.doesNotMatch(view, /api\s*\(/);
  }
});

test('Admin manual-credit form lists active Members and requires amount and audit reason', () => {
  const admin = blockBetween(ui, 'async function adminView(){', 'async function ownerView(){');
  assert.match(admin, /creditTargets=users\.filter\(function\(user\)\{return user\.status==='ACTIVE';\}\)/);
  assert.match(admin, /id="admin-koin-credit-form"/);
  assert.match(admin, /name="memberId" required/);
  assert.match(admin, /name="amountKoin" type="text" inputmode="decimal"/);
  assert.match(admin, /name="reason" type="text" maxlength="240"/);
  assert.match(admin, /Alokasikan Koin/);
  assert.match(admin, /bukan pembayaran atau Top Up Member/);
});

test('Admin manual credit uses persistent idempotency key and the Koin ledger API', () => {
  const submit = blockBetween(ui, "document.addEventListener('submit',async e=>", 'boot();window.setInterval');
  assert.match(submit, /f\.id==='admin-koin-credit-form'/);
  assert.match(submit, /admin-koin-credit-form/);
  assert.match(submit, /idemOpt/);
  assert.ok(submit.includes("api('/api/admin/koin/credits'"));
  assert.match(submit, /clearIdem\(f\.id\)/);
});

test('Worker credit endpoint remains Admin-only and validates active Member targets', () => {
  const route = blockBetween(worker, "if (path === '/api/admin/koin/credits' && method === 'POST')", "if (path === '/api/admin/users' && method === 'GET')");
  assert.match(route, /requireRole\(user, \['admin'\]\)/);
  assert.match(route, /target\.role !== 'user'/);
  assert.match(route, /target\.status !== 'ACTIVE'/);
  assert.match(route, /Idempotency-Key/);
  assert.match(route, /env\.DB\.batch\(statements\)/);
  assert.match(route, /KOIN_CREDIT_NOT_APPLIED/);
});
