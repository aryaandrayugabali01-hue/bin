import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
function blockBetween(source, start, end) {
  const first = source.indexOf(start), last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}
function memberRoutes() {
  const match = ui.match(/const KOIN_MEMBER_ALLOWED_ROUTES = Object\.freeze\(\[([\s\S]*?)\]\);/);
  assert.ok(match, 'Koin Member route allowlist missing');
  return match[1].match(/'[^']+'/g).map(value => value.slice(1, -1));
}

test('Koin Member route allowlist excludes legacy cash and asset pages', () => {
  const routes = memberRoutes();
  for (const route of ['home','results','arena','contracts','profit','sim-wallet','profile','messages','help']) assert.ok(routes.includes(route));
  assert.ok(!routes.includes('account-settings'), 'legacy wallet account settings must not be a Member route');
  for (const route of ['transactions','deposit','withdraw','exchange','trade','legacy-trade','mou']) assert.ok(!routes.includes(route));
  const nav = blockBetween(ui, 'function memberNavigate(page){', 'function memberBack(){');
  assert.match(nav, /KOIN_MEMBER_ALLOWED_ROUTES\.includes\(route\)/);
  assert.match(ui, /if\(userArea&&!KOIN_MEMBER_ALLOWED_ROUTES\.includes\(state\.page\)\)state\.page='profile'/);
});

test('Koin Member refresh loads identity and notifications only', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /api\('\/api\/notifications'\)/);
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  for (const path of ['/api/wallet','/api/transactions','/api/trading/positions']) assert.ok(!refresh.includes("api('" + path + "')"));
  assert.match(refresh, /const marketTask=isKoinMember\?Promise\.resolve\(\):api\('\/api\/market'\)/);
});

test('Koin Member account verification refresh reads the server auth snapshot', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /results\[1\]\.status==='fulfilled'&&results\[1\]\.value\.user/);
});

test('Koin Member API guard blocks wallet, payment, exchange and asset trading routes', () => {
  assert.match(worker, /koinMemberLegacyRead/);
  assert.match(worker, /koinMemberLegacyWrite/);
  assert.match(worker, /KOIN_NON_CASH_SCOPE/);
  assert.match(worker, /user\.role === 'user'/);
});

test('Koin Home and Arena disclose non-cash points and use visual-only market references', () => {
  const home = blockBetween(ui, 'function memberKoinHomeView(){', 'function memberKoinArenaView(){');
  const arena = blockBetween(ui, 'function memberKoinArenaView(){', 'function memberKoinModalHtml(kind){');
  assert.ok(home.includes('TOTAL KOIN GAME'));
  assert.ok(home.includes('memberKoinNotice()'));
  assert.ok(arena.includes('Grafik hanya referensi visual'));
  for (const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD']) assert.ok(ui.includes(symbol));
  for (const frame of ['1m','5m','15m','30m','1H']) assert.ok(arena.includes('<span>'+frame+'</span>'));
  assert.doesNotMatch(arena, /api\(/);
});

test('Koin preview is a single non-mutating modal with disabled confirmation', () => {
  const modal = blockBetween(ui, 'function memberKoinModalHtml(kind){', 'function memberKoinLogoutConfirmHtml(){');
  assert.ok(modal.includes('Pratinjau ini tidak membuat ronde'));
  assert.ok(modal.includes('tidak mengunci atau mengubah Koin'));
  assert.ok(modal.includes('Konfirmasi &amp; Mulai Ronde'));
  assert.ok(modal.includes('disabled aria-disabled="true"'));
  assert.ok(modal.includes('data-koin-modal-close>Batal</button>'));
});

test('Koin Log and Profile use game-round and account-security destinations, not legacy wallet pages', () => {
  const log = blockBetween(ui, 'function memberKoinLogView(){', 'function memberKoinStatsView(){');
  const profile = blockBetween(ui, 'function memberKoinProfileView(){', 'function memberKoinNotificationsView(){');
  assert.ok(log.includes('Riwayat Ronde'));
  assert.ok(profile.includes('Identitas &amp; Keamanan'));
  assert.ok(profile.includes('Data Akun &amp; Kata Sandi'));
  assert.ok(profile.includes('data-page="account-settings"'));
  assert.doesNotMatch(profile, /Rekening Wallet Akun Lama|Saldo IDR/);
});

test('Approved public and authentication renderers remain present in the candidate', () => {
  assert.ok(ui.includes('function publicLandingView()'));
  assert.ok(ui.includes('function authView()'));
  assert.ok(ui.includes('const authBrandHtml'));
});
