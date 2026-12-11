import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const ui = APP_HTML;
const koinEngine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/0023_koin_closed_loop_engine.sql', import.meta.url), 'utf8');

function blockBetween(source,start,end) {
  const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
  assert.ok(first>=0&&last>first,'missing source block '+start);
  return source.slice(first,last);
}

test('User registration retains the single account identity and password flow', () => {
  for (const field of ['name="email"','name="password"','name="displayName"','name="phone"']) assert.ok(ui.includes(field));
  assert.ok(ui.includes("const email=String(data.email||'').trim().toLowerCase()"));
  assert.ok(ui.includes("const normalizedPhone=digits.startsWith('62')?'0'+digits.slice(2):digits"));
  assert.ok(ui.includes('body:{email,phone:normalizedPhone,displayName,password:data.password}'));
  const start=worker.indexOf("if (path === '/api/auth/register' && method === 'POST')");
  const end=worker.indexOf("if (path === '/api/auth/login' && method === 'POST')",start);
  const registration=worker.slice(start,end);
  assert.ok(start>=0&&end>start);
  assert.doesNotMatch(registration,/inviteCode|invite_codes|INVALID_INVITE_CODE/i);
  assert.ok(registration.includes('const passwordHash = await hashPassword(password)'));
});

test('Authenticated Member uses Koin closed-loop screens as the primary workspace', () => {
  assert.ok(ui.includes('home:memberKoinHomeView'));
  assert.ok(ui.includes('arena:memberKoinArenaView'));
  assert.ok(ui.includes('contracts:memberKoinRoundsView'));
  assert.ok(ui.includes('results:memberKoinLogView'));
  assert.ok(ui.includes('profile:memberKoinProfileView'));
  assert.ok(ui.includes('KOIN INTERNAL · CLOSED-LOOP NON-TUNAI'));
  assert.ok(ui.includes('Winrate efektif'));
  const navigation=blockBetween(ui,'function memberNavigate(page){','function memberBack(){');
  assert.match(navigation,/transactions:'results'/);
  assert.match(navigation,/deposit:'profile'/);
  assert.match(navigation,/withdraw:'profile'/);
  assert.match(navigation,/exchange:'profile'/);
});

test('Member refresh loads Koin summary, rounds and account state independently of market data', () => {
  const refresh=blockBetween(ui,'async function refresh(options={}){','function nav(){');
  assert.ok(refresh.includes("api('/api/market').then"));
  assert.ok(refresh.includes("Promise.allSettled([api('/api/koin/summary'),api('/api/koin/rounds'),api('/api/notifications'),api('/api/auth/me')])"));
  assert.ok(refresh.includes('state.koinSummary=results[0].value'));
  assert.ok(refresh.includes('results[3].status===\'fulfilled\'&&results[3].value.user'));
  assert.ok(refresh.includes('state.wallet=[];state.walletTotalIdr=null;state.transactions=[];state.positions=[];'));
});

test('Legacy deposit, withdrawal, exchange, wallet and trading endpoints fail closed for Members', () => {
  assert.match(worker,/LEGACY_MEMBER_API_RETIRED/);
  assert.match(worker,/LEGACY_PAYMENT_API_RETIRED/);
  for(const path of ['/api/wallet','/api/transactions','/api/deposits','/api/withdrawals','/api/exchange','/api/trading/open']) assert.ok(worker.includes("'"+path+"'"),'legacy route missing '+path);
  assert.match(worker,/path === '\/api\/dipay\/callback'.*410/);
  assert.match(ui,/legacyMap=\{trade:'arena','legacy-trade':'arena',transactions:'results',deposit:'profile',withdraw:'profile',exchange:'profile'\}/);
});

test('Koin API roles, owner controls and Admin policy routes remain independently scoped', () => {
  assert.match(koinEngine,/if\(admin\.role!=='admin'\)/);
  assert.match(koinEngine,/if\(owner\.role!=='owner'\)/);
  assert.match(koinEngine,/if\(user\.role!=='user'\)/);
  for (const route of ['/api/admin/koin/policies','/api/admin/koin/analytics','/api/admin/koin/audit','/api/admin/koin/reconciliation','/api/owner/koin/provision','/api/owner/koin/settings','/api/owner/koin/recovery']) {
    assert.ok(koinEngine.includes(route),'missing role-scoped Koin route '+route);
  }
});

test('New active Members receive an empty Koin wallet from the D1 provisioning trigger', () => {
  assert.match(migration,/INSERT OR IGNORE INTO koin_wallets\(user_id,available_units,reserved_units\)/);
  assert.match(migration,/koin_member_wallet_provision_insert/);
  assert.match(migration,/koin_member_wallet_provision_activate/);
  assert.match(migration,/VALUES\(NEW\.id,0,0\)/);
});

test('Koin policy snapshots, reservations and settlement are persisted by server code', () => {
  for (const marker of ['effective_winrate_bps','global_policy_version','user_policy_version','policy_effective_at','planned_outcome','ROUND_RESERVED','ROUND_WIN_SETTLEMENT','ROUND_LOSS_SETTLEMENT','RECONCILIATION_REQUIRED']) {
    assert.ok(koinEngine.includes(marker)||migration.includes(marker),'missing Koin invariant field/event '+marker);
  }
  assert.match(koinEngine,/GLOBAL_PAUSED/);
  assert.match(koinEngine,/BATCH_QUOTA/);
  assert.match(koinEngine,/KOIN_ROUND_RECONCILIATION_REQUIRED/);
});

test('MOU and public landing resources remain part of the authenticated and public application', () => {
  assert.ok(ui.includes('PUBLIC_HEADER_HTML'));
  assert.ok(ui.includes('PUBLIC_FOOTER_HTML'));
  assert.ok(worker.includes("pagePath === '/privacy'"));
  assert.ok(worker.includes("pagePath === '/terms'"));
  assert.ok(ui.includes('admin-mou-form'));
  assert.ok(worker.includes("path === '/api/admin/mous'"));
});
