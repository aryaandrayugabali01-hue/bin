
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

function blockBetween(source,start,end){
 const first=source.indexOf(start),last=source.indexOf(end,first+start.length);
 assert.ok(first>=0&&last>first,'missing source block '+start);
 return source.slice(first,last);
}

test('Member refresh uses session, inbox and Koin data only',()=>{
 const refresh=blockBetween(ui,'async function refresh(options={}){','function nav(){');
 assert.ok(refresh.includes("Promise.allSettled([api('/api/notifications'),api('/api/auth/me'),loadMemberKoinData({includeLedger:true})])"));
 for(const route of ['/api/wallet','/api/transactions','/api/trading/positions','/api/deposits','/api/withdrawals','/api/exchange','/api/dipay/invoices'])assert.equal(refresh.includes(route),false);
 assert.doesNotMatch(refresh,/state\.(?:wallet|transactions|positions)=/);
});

test('Koin data loader reads policy, account, rounds and ledger from authenticated APIs',()=>{
 const loader=blockBetween(ui,'async function loadMemberKoinData(options={}){','function updateMemberKoinPolling(');
 for(const route of ['/api/koin/policy','/api/koin/account','/api/koin/rounds?status=all','/api/koin/ledger?limit=100'])assert.ok(loader.includes(route));
 assert.ok(loader.includes('state.koinAccount'));
 assert.ok(loader.includes('state.koinRounds'));
});

test('Member account and password forms remain connected to existing profile APIs',()=>{
 const account=blockBetween(ui,'function memberKoinAccountView(){','function memberKoinPasswordView(){');
 const password=blockBetween(ui,'function memberKoinPasswordView(){','function memberKoinVerificationView(){');
 assert.ok(account.includes('<form id="profile-form"'));
 assert.ok(account.includes('name="name"'));
 assert.ok(password.includes('<form id="password-form"'));
 assert.ok(password.includes('name="currentPassword"'));
 assert.ok(password.includes('name="newPassword"'));
 assert.match(ui,/if\(f\.id==='profile-form'\)/);
 assert.match(ui,/if\(f\.id==='password-form'\)/);
 assert.match(worker,/path === '\/api\/profile' && method === 'PATCH'/);
 assert.match(worker,/path === '\/api\/profile\/password' && method === 'POST'/);
});

test('Member profile keeps identity, verification, notifications and preferences',()=>{
 const profile=blockBetween(ui,'function memberKoinProfileView(){','function memberKoinAccountView(){');
 for(const item of ['IDENTITAS MEMBER','Data Akun','Ubah Kata Sandi','Verifikasi Akun','Notifikasi','Pengaturan','Pusat Bantuan'])assert.ok(profile.includes(item),'missing profile item '+item);
 assert.ok(profile.includes('id="logout"'));
 assert.doesNotMatch(profile,/Rekening Wallet Akun Lama|Saldo IDR|Deposit|Withdraw|Exchange|USDT/);
});

test('Member Log keeps Top Up unavailable and does not expose a legacy payment form',()=>{
 const log=blockBetween(ui,'function memberKoinLogView(){','function memberKoinRoundDetailView(){');
 assert.ok(log.includes('Top Up Segera Hadir'));
 assert.match(log,/disabled aria-disabled="true"/);
 assert.doesNotMatch(log,/dipay-form|withdraw-form|exchange-form|api\s*\(/);
 assert.equal(ui.includes("api('/api/dipay/invoices'"),false);
});

test('Legacy financial and Dipay endpoints are centrally rejected by the Worker',()=>{
 const start=worker.indexOf('function isLegacyFinancialApiRoute('),end=worker.indexOf('async function routeApi(',start);
 assert.ok(start>=0&&end>start);
 const guard=worker.slice(start,end);
 for(const marker of ["path === '/api/dipay/callback'","path === '/api/dipay/invoices'","LEGACY_DISABLED_API_ROUTES.has(method + ' ' + path)",'/api/trading/positions/','/api/admin/withdrawals/','/api/public/mous/'])assert.ok(guard.includes(marker),'missing legacy guard '+marker);
 const routes=worker.slice(worker.indexOf('const LEGACY_DISABLED_API_ROUTES'),start);
 for(const marker of ['POST /api/deposits','POST /api/withdrawals','POST /api/exchange','GET /api/wallet','GET /api/transactions'])assert.ok(routes.includes(marker),'missing retired route '+marker);
 assert.match(worker,/LEGACY_FEATURE_DISABLED/);
});

test('Duplicate form submissions remain locked and unlock on failure',()=>{
 assert.match(ui,/formSubmitBusy:false/);
 const submit=blockBetween(ui,"document.addEventListener('submit',async e=>",'\nboot();window.setInterval');
 assert.ok(submit.includes('if(state.formSubmitBusy)return'));
 assert.ok(submit.includes('state.formSubmitBusy=true'));
 assert.ok(submit.includes('finally{state.formSubmitBusy=false'));
});

test('Admin and Owner panels do not render retired Member payment operations',()=>{
 const admin=blockBetween(ui,'async function adminView(){','async function ownerView(){');
 const owner=blockBetween(ui,'async function ownerView(){','function applyAdminTab()');
 assert.doesNotMatch(admin,/deposit-proof|withdrawal-proof|dipay-form|Data Deposit|Bukti Transfer/);
 assert.doesNotMatch(owner,/deposit-proof|withdrawal-proof|dipay-form|Data Deposit|Bukti Transfer/);
});
