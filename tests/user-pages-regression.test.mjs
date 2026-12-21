import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Deposit preset resolves its amount input from the owning QRIS form', () => {
  assert.ok(ui.includes("b.closest('#dipay-form')?.querySelector('input[name=\"amount\"]')"));
  assert.equal(ui.includes("$('#txpanel')"), false);
  const deposit = blockBetween(ui, 'function txPanel(){', 'async function adminView(){');
  assert.ok(deposit.includes('<form id="dipay-form">'));
  assert.ok(deposit.includes('data-deposit-preset='));
  assert.ok(deposit.includes('min="2000000"'));
});


test('Member refresh avoids legacy finance forms and keeps session polling separate from page renders',()=>{
 const refresh=blockBetween(ui,'async function refresh(options={}){','function nav(){');
 assert.ok(refresh.includes("Promise.allSettled([api('/api/notifications'),api('/api/auth/me'),loadMemberKoinData({includeLedger:true})])"));
 assert.doesNotMatch(refresh,/dipay-form|withdraw-form|api\('\/api\/wallet|api\('\/api\/transactions/);
 const backgroundPoll=ui.slice(ui.indexOf('boot();window.setInterval'));
 assert.ok(backgroundPoll.includes('pollUserNotifications'));
 assert.equal(backgroundPoll.includes('pollAdminTransactionNotifications'),false);
 assert.equal(backgroundPoll.includes('pollOwnerTransactionNotifications'),false);
 assert.equal(backgroundPoll.includes('pollDipayInvoice'),false);
 assert.equal(backgroundPoll.includes('refresh('),false);
});
test('User refresh synchronizes latest account verification without requiring re-login', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  assert.ok(refresh.includes("results[1].status==='fulfilled'&&results[1].value.user"));
});

test('Dipay invoice submission and its payload-fingerprint helper are retired from the UI', () => {
  assert.equal(ui.includes('async function secureIdemFor('),false);
  assert.equal(ui.includes("if(f.id==='dipay-form')"),false);
  assert.equal(ui.includes("api('/api/dipay/invoices'"),false);
  assert.equal(ui.includes('pollDipayInvoice'),false);
});


test('User form submissions are locked against duplicate submit and unlock on failure', () => {
  assert.match(ui, /formSubmitBusy:false/);
  const handler = blockBetween(ui, "document.addEventListener('submit',async e=>", "\nboot();window.setInterval");
  assert.match(handler, /if\(state\.formSubmitBusy\)return/);
  assert.match(handler, /state\.formSubmitBusy=true/);
  assert.match(handler, /finally\{state\.formSubmitBusy=false/);
});

test('bound bank account and Admin verification remain distinct', async () => {
  assert.match(ui, /Number\(state\.user\.is_verified\)===1\?'Terverifikasi':'Menunggu Pemeriksaan Admin'/);
  assert.match(ui, /<strong class="nx-status settled">TERKAIT<\/strong>/);
  assert.match(ui, /isVerified\?'◈ TERVERIFIKASI':'◈ BELUM TERVERIFIKASI'/);
  assert.match(ui, /const verified=Number\(state\.user\.is_verified\)===1&&Boolean\(state\.user\.account_number\)/);
  const security = await readFile(new URL('../migrations/0006_account_review_audit_immutability.sql', import.meta.url), 'utf8');
  assert.match(security, /OLD\.status = 'PENDING' AND NEW\.status = 'APPROVED'/);
  assert.match(security, /SET is_verified = 1/);
});

test('active Member destinations use Koin pages and do not invoke retired money APIs',()=>{
 for(const page of ['home','results','arena','contracts','profit','sim-wallet','help','profile','account-settings','messages'])assert.ok(ui.includes("'"+page+"'"),'missing Koin page '+page);
 const refresh=blockBetween(ui,'async function refresh(options={}){','function nav(){');
 for(const route of ['/api/wallet','/api/transactions','/api/trading/positions','/api/deposits','/api/withdrawals','/api/exchange','/api/dipay/invoices'])assert.equal(refresh.includes(route),false);
 assert.ok(refresh.includes("api('/api/notifications')"));
 assert.ok(refresh.includes("api('/api/auth/me')"));
});
test('Member UI exposes no legacy deposit, withdrawal or payment proof form',()=>{
 const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
 const owner=blockBetween(ui,'async function ownerView(){','function maskPrivateValue(');
 assert.doesNotMatch(admin,/deposit-proof|withdrawal-proof|type="file"|dipay-form/);
 assert.doesNotMatch(owner,/<input[^>]+type="file"|dipay-form|data-review=/i);
 assert.match(owner,/data-owner-proof=/);
 assert.match(owner,/data-owner-withdrawal-proof=/);
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
});
test('Dipay submission path is absent while active form submissions remain locked', () => {
  assert.equal(ui.includes("if(f.id==='dipay-form')"),false);
  assert.equal(ui.includes("api('/api/dipay/invoices'"),false);
  const submit = blockBetween(ui, "document.addEventListener('submit',async e=>", '\nboot();window.setInterval');
  assert.ok(submit.includes('catch(err){toast(err.message)}finally{'));
  assert.ok(submit.includes('if(state.formSubmitBusy)return'));
});


test('legacy Admin payout proof APIs remain blocked while Owner proof access is read-only and approved-only',()=>{
 assert.ok(worker.includes('isLegacyFinancialApiRoute'));
 const guard=worker.slice(worker.indexOf('function isLegacyFinancialApiRoute'),worker.indexOf('async function routeApi'));
 assert.ok(guard.includes("['GET','POST'].includes(method)"));
 assert.ok(worker.includes('const ownerProofMatch=path.match('));
 assert.ok(worker.includes("WHERE id=? AND status='APPROVED' LIMIT 1"));
 assert.ok(worker.includes('OWNER_TRANSACTION_PROOF_VIEWED'));
 assert.ok(worker.includes('LEGACY_FEATURE_DISABLED'));
 const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
 assert.doesNotMatch(admin,/Unggah bukti payout|admin-withdrawal-proof/);
});
test('Koin Admin dashboard has no legacy payout form and Owner transaction monitor is read-only',()=>{
 const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
 const owner=blockBetween(ui,'async function ownerView(){','function maskPrivateValue(');
 assert.doesNotMatch(admin,/Deposit|Penarikan|Bukti Transfer|Bukti payout|type="file"/);
 assert.match(owner,/Transaksi Deposit/);
 assert.match(owner,/Transaksi Withdrawal/);
 assert.match(owner,/READ ONLY/);
 assert.ok(owner.includes("api('/api/owner/transactions?limit=200')"));
 assert.doesNotMatch(owner,/<input[^>]+type="file"|data-review=/i);
 assert.match(owner,/data-owner-proof=/);
 assert.match(owner,/data-owner-withdrawal-proof=/);
});
test('Transaction history filters use a collection query and search input stays aligned on mobile', () => {
  const transactionView = blockBetween(ui, 'function transactionsView(){', 'function readProofDataUrl(');
  assert.match(transactionView, /id="transaction-search" type="search"/);
  assert.match(transactionView, /class="nx-search"/);
  const clickHandler = blockBetween(ui, "document.addEventListener('click',async e=>", "document.addEventListener('input',e=>");
  assert.match(clickHandler, /\$\$\('\[data-tx-filter\]'\)\.forEach/);
  assert.doesNotMatch(clickHandler, /(?<!\$)\$\('\[data-tx-filter\]'\)\.forEach/);
  assert.match(ui, /\.nx-search\{[\s\S]*?min-width:0;height:54px/);
  assert.match(ui, /\.nx-search input,\.nx-search input\[type="search"\]\{[\s\S]*?flex:1 1 auto;width:100%;min-width:0/);
  assert.match(ui, /\.nx-search input::placeholder\{color:#829bb5/);
});



test('Account settings are available from User Profile without changing the profile identity panel contract', () => {
  const profile = blockBetween(ui, 'function profileView(){', 'function showOwnerProofModal(');
  const settings = blockBetween(ui, 'function accountSettingsView(){', 'function profileView(){');
  assert.ok(profile.includes('data-page="account-settings"'));
  assert.doesNotMatch(profile, /id="password-form"/);
  assert.ok(settings.includes('<form id="profile-form"'));
  assert.ok(settings.includes('name="name"'));
  assert.ok(settings.includes('<form id="password-form"'));
  assert.ok(settings.includes('name="currentPassword"'));
  assert.ok(settings.includes('name="newPassword"'));
  assert.match(ui, /if\(f\.id==='profile-form'\)/);
  assert.match(ui, /if\(f\.id==='password-form'\)/);
  assert.match(worker, /path === '\/api\/profile' && method === 'PATCH'/);
  assert.match(worker, /path === '\/api\/profile\/password' && method === 'POST'/);
});

test('Member Home prioritizes simulator data and keeps market reference on the Trading workspace', () => {
  const home = blockBetween(ui, 'function homeView(){', 'function transactionsView(){');
  const trade = blockBetween(ui, 'function tradeView(){', 'function legacyTradeView(){');
  assert.ok(home.includes('Saldo Simulasi Virtual'));
  assert.ok(home.includes('Ringkasan Simulasi'));
  assert.doesNotMatch(home, /volumeLabel|Vol 24j|Market Live|Pasar Populer/);
  assert.ok(trade.includes('MARKET REFERENCE'));
  assert.ok(trade.includes('tradeCandleSvg'));
});

test('Unknown transaction statuses are never presented as completed', () => {
  const history = blockBetween(ui, 'function transactionHistoryRows(){', 'function depositView(){');
  assert.ok(history.includes("'Status tidak dikenal'"));
  assert.ok(history.includes("const statusFailed=['rejected','failed','expired','cancelled','canceled'].includes(status)"));
  assert.ok(history.includes("const statusSettled=['approved','paid','sandbox_paid','settled','completed'].includes(status)"));
});

