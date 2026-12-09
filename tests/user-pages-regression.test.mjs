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
  assert.match(ui, /b\\.closest\\('#dipay-form'\\)\\?\\.querySelector\\('input\\[name="amount"\\]'\\)/);
  assert.doesNotMatch(ui, /\\$\\('#txpanel'\\)/);
  const deposit = blockBetween(ui, 'function txPanel(){', 'async function adminView(){');
  assert.match(deposit, /<form id="dipay-form">/);
  assert.match(deposit, /data-deposit-preset=/);
  assert.match(deposit, /type="number" inputmode="numeric" pattern="\\[0-9\\]\\+" min="2000000"/);
});


test('User form refresh preserves entered data; Admin and Owner polling avoids full-page refresh', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /const hasUnsavedFormInput=form=>Boolean\\(form&&Array\\.from\\(form\\.querySelectorAll/);
  assert.match(refresh, /const deferBackgroundRender=\\(\\)=>Boolean\\(options\\.background/);
  assert.equal((refresh.match(/if\\(!deferBackgroundRender\\(\\)\\)render\\(\\);/g) || []).length, 2);
  const backgroundPoll = ui.slice(ui.indexOf('boot();window.setInterval'));
  assert.ok(backgroundPoll.length > 0, 'role notification polling must be installed');
  assert.match(backgroundPoll, /pollAdminTransactionNotifications/);
  assert.match(backgroundPoll, /pollOwnerTransactionNotifications/);
  assert.match(backgroundPoll, /pollDipayInvoice/);
  assert.doesNotMatch(backgroundPoll, /refresh\\(/, 'background polling must not reload account views');
  assert.match(refresh, /state\\.page==='deposit'&&hasUnsavedFormInput\\(document\\.querySelector\\('#dipay-form'\\)\\)/);
  assert.match(refresh, /state\\.page==='withdraw'&&hasUnsavedFormInput\\(document\\.querySelector\\('#withdraw-form'\\)\\)/);
});


test('User refresh synchronizes latest account verification without requiring re-login', () => {
  const refresh = blockBetween(ui, 'async function refresh(options={}){', 'function nav(){');
  assert.match(refresh, /api\('\/api\/auth\/me'\)/);
  assert.match(refresh, /results\[4\]\.status==='fulfilled'&&results\[4\]\.value\.user/);
});

test('Dipay invoice idempotency persists only a hashed payload fingerprint', () => {
  assert.match(ui, /async function secureIdemFor\\(id,payload\\)/);
  assert.match(ui, /return idemFor\\(id,\\{payloadFingerprint:fingerprint\\}\\)/);
  const deposit = blockBetween(ui, "if(f.id==='dipay-form'){", "if(f.id==='withdraw-form'){");
  assert.match(deposit, /await secureIdemFor\\(f\\.id,/);
  assert.match(deposit, /await api\\('\\/api\\/dipay\\/invoices'/);
  assert.match(deposit, /idem:true,idemKey:depositIdemKey/);
  assert.match(deposit, /state\\.page='transactions';state\\.txTab='deposit';state\\.txFilter='deposit'/);
  assert.doesNotMatch(deposit, /f\\.reset\\(\\)/);
  assert.doesNotMatch(deposit, /proofDataUrl/);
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

test('User destinations and existing User API paths remain present', () => {
  for (const page of ['deposit','exchange','withdraw','transactions','trade','profile']) {
    assert.ok(ui.includes('data-page="' + page + '"') || ui.includes('data-nav="' + page + '"'), 'missing User destination ' + page);
  }
  for (const route of ['/api/wallet','/api/transactions','/api/notifications','/api/exchange','/api/withdrawals','/api/trade/open','/api/profile/password']) {
    assert.ok(ui.includes(route), 'missing User API integration ' + route);
  }
});


test('legacy admin payout proof upload still enforces source-file MIME and size limits before compression', () => {
  const compressor = blockBetween(ui, 'async function compressDepositProof(file){', 'async function loadExchangeRate(){');
  assert.match(compressor, /allowedExtensions=\\['jpg','jpeg','png','webp','gif','bmp','avif','heic','heif','tif','tiff','svg'\\]/);
  assert.match(compressor, /file\\.size>20\\*1024\\*1024/);
  assert.match(compressor, /const maxBytes=1350000/);
  assert.match(compressor, /output\\.size<=maxBytes/);
  assert.match(compressor, /dataUrl\\.length>1850000/);
  const deposit = blockBetween(ui, 'function txPanel(){', 'async function adminView(){');
  assert.match(deposit, /<form id="dipay-form">/);
  assert.doesNotMatch(deposit, /name="proof"/);
  assert.match(ui, /name="proof" accept="image\\/\\*,\\.heic,\\.heif,\\.tif,\\.tiff,\\.avif,\\.bmp,\\.gif,\\.svg"/);
});


test('Dipay invoice failure keeps the entered form; navigation occurs only after API success', () => {
  const handler = blockBetween(ui, "if(f.id==='dipay-form'){", "if(f.id==='withdraw-form'){");
  assert.ok(handler.indexOf("await api('/api/dipay/invoices'") > handler.indexOf('const payload='));
  assert.ok(handler.indexOf("await api('/api/dipay/invoices'") < handler.indexOf("state.page='transactions'"));
  assert.doesNotMatch(handler, /f\\.reset\\(\\)/);
  const submit = blockBetween(ui, "document.addEventListener('submit',async e=>", '\\nboot();window.setInterval');
  assert.match(submit, /catch\\(err\\)\\{toast\\(err\\.message\\)\\}finally\\{/);
  assert.match(submit, /if\\(state\\.formSubmitBusy\\)return/);
});


test('Admin payout upload accepts browser-supported image formats and converts them to JPEG', () => {
  const compressor = blockBetween(ui, 'async function compressDepositProof(file){', 'async function loadExchangeRate(){');
  assert.match(compressor, /allowedExtensions=\\['jpg','jpeg','png','webp','gif','bmp','avif','heic','heif','tif','tiff','svg'\\]/);
  assert.match(compressor, /canvas\\.toBlob\\(resolve,'image\\/jpeg',quality\\)/);
  assert.match(compressor, /file\\.size>20\\*1024\\*1024/);
  assert.match(compressor, /typeof createImageBitmap==='function'/);
  assert.match(compressor, /new Image\\(\\)/);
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
  assert.match(ui, /Bukti pengiriman \\(gambar; otomatis dikonversi ke JPEG, maksimal 1,35 MB\\)/);
  assert.match(ui, /const maxBytes=1350000/);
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
