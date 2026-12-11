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


test('User form refresh preserves entered data; Admin and Owner polling avoids full-page refresh', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.ok(refresh.includes('const hasUnsavedFormInput=form=>Boolean('));
  assert.ok(refresh.includes('const deferBackgroundRender=()=>Boolean(options.background'));
  assert.equal((refresh.match(/if\(!deferBackgroundRender\(\)\)render\(\);/g) || []).length, 2);
  assert.ok(refresh.includes("state.page==='deposit'&&hasUnsavedFormInput(document.querySelector('#dipay-form'))"));
  assert.ok(refresh.includes("state.page==='withdraw'&&hasUnsavedFormInput(document.querySelector('#withdraw-form'))"));
  const backgroundPoll = ui.slice(ui.indexOf('boot();window.setInterval'));
  assert.ok(backgroundPoll.includes('pollUserNotifications'));
  assert.ok(backgroundPoll.includes('pollAdminTransactionNotifications'));
  assert.ok(backgroundPoll.includes('pollOwnerTransactionNotifications'));
  assert.ok(backgroundPoll.includes('pollDipayInvoice'));
  assert.equal(backgroundPoll.includes('refresh('), false);
});


test('User refresh synchronizes latest account verification without requiring re-login', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  assert.match(refresh, /results[3].status==='fulfilled'&&results[3].value.user/);
});

test('Dipay invoice idempotency persists only a hashed payload fingerprint', () => {
  assert.ok(ui.includes('async function secureIdemFor(id,payload)'));
  assert.ok(ui.includes('return idemFor(id,{payloadFingerprint:fingerprint})'));
  const deposit = blockBetween(ui, "if(f.id==='dipay-form'){", "if(f.id==='withdraw-form'){");
  assert.ok(deposit.includes('await secureIdemFor(f.id,'));
  assert.ok(deposit.includes("await api('/api/dipay/invoices'"));
  assert.ok(deposit.includes('idem:true,idemKey:depositIdemKey'));
  assert.ok(deposit.includes("state.page='transactions';state.txTab='deposit';state.txFilter='deposit'"));
  assert.equal(deposit.includes('f.reset()'), false);
  assert.equal(deposit.includes('proofDataUrl'), false);
});


test('backend deposit idempotency binds the first-deposit account fields and validates proof', () => {
  assert.match(worker, /beginIdempotency\(env, user\.id, 'deposit', request, \{ asset: asset, amount: amount, method: method, note: note, bank: bank, accountNumber: accountNumber, accountName: accountName, proofHash: await digest\(proofDataUrl\) \}\)/);
  assert.match(worker, /proofDataUrl\.length > 1850000 \|\| !isValidDepositProof\(proofDataUrl\)/);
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


test('Member navigation exposes Koin pages and remaps legacy cash destinations safely', () => {
  for (const page of ['home','arena','results','profile']) {
    assert.ok(ui.includes("['"+page+"'") || ui.includes('data-nav="'+page+'"'), 'missing active Member destination '+page);
  }
  for (const route of ['/api/koin/summary','/api/koin/rounds','/api/koin/policy','/api/notifications','/api/auth/me']) {
    assert.ok(ui.includes(route), 'missing active Member API integration '+route);
  }
  const navigation=blockBetween(ui,'function memberNavigate(page){','function memberBack(){');
  assert.match(navigation,/trade:'arena'/);
  assert.match(navigation,/transactions:'results'/);
  assert.match(navigation,/deposit:'profile'/);
  assert.match(navigation,/withdraw:'profile'/);
  assert.match(navigation,/exchange:'profile'/);
  const renderer=blockBetween(ui,'function render(){','async function pollDipayInvoice(){');
  assert.match(renderer,/legacyMap\[state\.page\]/);
});
test('legacy admin payout proof upload still enforces source-file MIME and size limits before compression', () => {
  const compressor = blockBetween(ui, 'async function compressDepositProof(file){', 'async function loadExchangeRate(){');
  for (const fragment of ["allowedExtensions=['jpg','jpeg','png','webp','gif','bmp','avif','heic','heif','tif','tiff','svg']","file.size>20*1024*1024","const maxBytes=1350000","output.size<=maxBytes","dataUrl.length>1850000"]) {
    assert.ok(compressor.includes(fragment), 'missing image compression safeguard: ' + fragment);
  }
  const deposit = blockBetween(ui, 'function txPanel(){', 'async function adminView(){');
  assert.ok(deposit.includes('<form id="dipay-form">'));
  assert.equal(deposit.includes('name="proof"'), false);
  assert.ok(ui.includes('name="proof" accept="image/*,.heic,.heif,.tif,.tiff,.avif,.bmp,.gif,.svg"'));
});


test('Dipay invoice failure keeps the entered form; navigation occurs only after API success', () => {
  const handler = blockBetween(ui, "if(f.id==='dipay-form'){", "if(f.id==='withdraw-form'){");
  const apiPosition = handler.indexOf("await api('/api/dipay/invoices'");
  const navigationPosition = handler.indexOf("state.page='transactions'");
  assert.ok(apiPosition >= 0 && navigationPosition > apiPosition);
  assert.equal(handler.includes('f.reset()'), false);
  const submit = blockBetween(ui, "document.addEventListener('submit',async e=>", '\nboot();window.setInterval');
  assert.ok(submit.includes('catch(err){toast(err.message)}finally{'));
  assert.ok(submit.includes('if(state.formSubmitBusy)return'));
});


test('Admin payout upload accepts browser-supported image formats and converts them to JPEG', () => {
  const compressor = blockBetween(ui, 'async function compressDepositProof(file){', 'async function loadExchangeRate(){');
  for (const fragment of ["allowedExtensions=['jpg','jpeg','png','webp','gif','bmp','avif','heic','heif','tif','tiff','svg']","canvas.toBlob(resolve,'image/jpeg',quality)","file.size>20*1024*1024","typeof createImageBitmap==='function'","new Image()"]) {
    assert.ok(compressor.includes(fragment), 'missing compression feature: ' + fragment);
  }
  const fileInputs=ui.match(/<input[^>]*type="file"[^>]*>/g)||[];
  assert.equal(fileInputs.length,1);
  assert.ok(fileInputs[0].includes('accept="image/*,.heic,.heif,.tif,.tiff,.avif,.bmp,.gif,.svg"'));
});


test('normalized image and its base64 data URL stay within the existing D1 row storage ceiling', () => {
  const compressor = blockBetween(ui, 'async function compressDepositProof(file){', 'async function loadExchangeRate(){');
  assert.match(compressor, /const maxBytes=1350000/);
  assert.match(compressor, /attempt<24/);
  assert.match(compressor, /dataUrl\.length>1850000/);
  assert.match(worker, /binary\.length > 1350000/);
  assert.equal((worker.match(/proofDataUrl\.length > 1850000/g)||[]).length,2);
  assert.ok(1350000*4/3+23<1850000);
  assert.ok(1850000<2000000);
});

test('payout upload label explains automatic JPEG conversion and the final 1.35 MB limit', () => {
  assert.ok(ui.includes('Bukti pengiriman (gambar; otomatis dikonversi ke JPEG, maksimal 1,35 MB)'));
  assert.ok(ui.includes('const maxBytes=1350000'));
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

test('Trade UI identifies the current Admin-settled simulation mode', () => {
  const trade = blockBetween(ui, 'function legacyTradeView(){', 'function assetPrice(');
  assert.ok(trade.includes('SIMULASI INTERNAL'));
  assert.ok(trade.includes('Margin didebit dari saldo USDT Wallet BINER'));
  assert.ok(trade.includes('profit/loss dicatat Admin saat settlement'));
  assert.match(worker, /mode: 'SANDBOX'/);
});

test('Trade P/L is Admin-entered and does not claim an automatically calculated exit price', () => {
  const settlement = worker.slice(worker.indexOf("const tradeSettlement = path.match"), worker.indexOf("if (path === '/api/admin/mous' && method === 'GET')"));
  assert.ok(settlement.includes("const pnlText = String(body.profitLoss"));
  assert.ok(settlement.includes('const exitPrice = null'));
  assert.ok(settlement.includes("asset='USDT'"));
  assert.ok(settlement.includes('const returnedUnits = Number(position.margin_units) + pnlUnits'));
  assert.ok(settlement.includes('INSUFFICIENT_SETTLEMENT_BALANCE'));
});
