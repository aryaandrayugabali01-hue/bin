import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const worker=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const config=readFileSync(new URL('../wrangler.jsonc',import.meta.url),'utf8');

test('Worker explicitly decommissions legacy financial and trading APIs in production',()=>{
  assert.doesNotMatch(config,/BINER_LEGACY_FEATURES/);
  assert.match(worker,/if \(isLegacyFinancialApiRoute\(path, method, url\)\)/);
  assert.doesNotMatch(worker,/env\.BINER_LEGACY_FEATURES/);
  for(const route of ["'GET /api/wallet'","'GET /api/transactions'","'POST /api/deposits'","'POST /api/withdrawals'","'POST /api/exchange'","'POST /api/trading/open'","'POST /api/admin/wallet/adjust'","'GET /api/owner/activity'"])assert.ok(worker.includes(route),'legacy route missing guard: '+route);
  assert.match(worker,/LEGACY_FEATURE_DISABLED/);
  assert.match(worker,/\/api\/dipay\/callback/);
});

test('Auth and account controls remain separate from disabled financial APIs',()=>{
  for(const route of ["path === '/api/auth/register'","path === '/api/auth/login'","path === '/api/auth/me'","path === '/api/profile'","path === '/api/admin/users'","path==='/api/owner/admins'","path==='/api/owner/system'","path === '/api/owner/audit'"])assert.ok(worker.includes(route),'required account route missing: '+route);
  assert.match(ui,/owner-system-form/);
  assert.match(ui,/owner-admin-create-form/);
  assert.match(ui,/data-user-status=/);
});

test('Member refresh and route whitelist no longer invoke legacy wallet or trading APIs',()=>{
  const start=ui.indexOf('async function refresh(options={}){'),end=ui.indexOf('function nav(){',start);
  const refresh=ui.slice(start,end);
  assert.ok(start>=0&&end>start);
  for(const route of ['/api/wallet','/api/transactions','/api/trading/positions'])assert.equal(refresh.includes(route),false);
  assert.match(refresh,/api\('\/api\/notifications'\)/);
  assert.match(ui,/if\(userArea&&!\['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages','koin-round-detail','koin-ledger-detail','koin-notification-detail','koin-password','koin-verification','koin-settings','all-symbols'\]\.includes\(state\.page\)\)state\.page='home'/);
});

test('Admin and Owner dashboards no longer surface legacy finance operations',()=>{
  const adminStart=ui.indexOf('async function adminView(){'),ownerStart=ui.indexOf('async function ownerView(){'),ownerEnd=ui.indexOf('function maskPrivateValue(',ownerStart);
  const admin=ui.slice(adminStart,ui.indexOf('async function ownerView(){',adminStart));
  const owner=ui.slice(ownerStart,ownerEnd);
  assert.ok(adminStart>=0&&ownerStart>adminStart&&ownerEnd>ownerStart);
  for(const route of ['/api/admin/overview','/api/admin/deposits','/api/admin/withdrawals','/api/admin/trades','/api/admin/wallet/adjust'])assert.equal(admin.includes(route),false);
  for(const route of ['/api/owner/activity','/api/owner/wallets','/api/owner/deposits','/api/owner/withdrawals'])assert.equal(owner.includes(route),false);
  assert.ok(admin.includes("panel('winrate',"));
  assert.ok(admin.includes("panel('audit-log',"));
  assert.ok(owner.includes("api('/api/owner/audit')"));
  assert.ok(owner.includes("api('/api/owner/transactions?limit=200')"));
  assert.ok(owner.includes("(auditResponse.logs||[]).slice(0,300)"));
  assert.match(owner,/owner-system-form/);
  assert.match(owner,/Transaksi Deposit/);
  assert.match(owner,/Transaksi Withdrawal/);
  assert.match(owner,/READ ONLY/);
});

test('Registration does not provision legacy wallets or grant nonzero Koin',()=>{
  const start=worker.indexOf("if (path === '/api/auth/register' && method === 'POST')"),end=worker.indexOf("if (path === '/api/auth/login' && method === 'POST')",start);
  const reg=worker.slice(start,end);
  assert.doesNotMatch(reg,/INSERT INTO wallets/);
  assert.doesNotMatch(reg,/INSERT INTO ledger/);
});

test('Owner overview and HOME do not expose Member assignment, UNASSIGNED or round metadata',()=>{
  const overviewStart=worker.indexOf("if(path==='/api/owner/overview'&&method==='GET'){");
  const overviewEnd=worker.indexOf("if(path==='/api/owner/transactions'&&method==='GET'){",overviewStart);
  const overview=worker.slice(overviewStart,overviewEnd);
  assert.ok(overviewStart>=0&&overviewEnd>overviewStart);
  assert.doesNotMatch(overview,/admin_user_assignments|unassignedMembers|rounds|policies/);
  assert.match(overview,/admins:\{active:/);
  assert.match(overview,/mismatchCount/);
  assert.doesNotMatch(overview,/releasedAssignments/);
  const ownerStart=ui.indexOf('async function ownerView(){');
  const ownerEnd=ui.indexOf('function maskPrivateValue(',ownerStart);
  const owner=ui.slice(ownerStart,ownerEnd);
  assert.doesNotMatch(owner,/MEMBER DITUGASKAN|overview\.assignments|overview\.rounds|Ronde berjalan/);
  for(const metric of ['TRANSAKSI DISETUJUI','DEPOSIT DISETUJUI','WITHDRAWAL DISETUJUI','approvedAmountSummary'])assert.ok(owner.includes(metric),metric);
});


test('Owner Admin disable response does not disclose the Member assignment queue or release counts',()=>{
  const routeStart=worker.indexOf("const ownerAdminDelete=path.match");
  const routeEnd=worker.indexOf("if(path==='/api/owner/overview'",routeStart);
  const route=worker.slice(routeStart,routeEnd);
  assert.ok(routeStart>=0&&routeEnd>routeStart);
  assert.match(route,/ADMIN_ASSIGNMENTS_RELEASED/);
  assert.doesNotMatch(route,/releasedAssignments/);
  const response=route.match(/return json\(\{ok:true,admin:\{id:target\.id,status:'CLOSED'\}\}\);/);
  assert.ok(response,'Owner disable response must return only the Admin state');
  assert.doesNotMatch(response[0],/releasedAssignments|user_id|unassigned/);
});
