
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=APP_HTML;

test('Registration uses the single approved email, WhatsApp and password form',()=>{
 for(const field of ['name="email"','name="password"','name="displayName"','name="phone"'])assert.ok(ui.includes(field));
 assert.ok(ui.includes("const email=String(data.email||'').trim().toLowerCase()"));
 assert.ok(ui.includes("const displayName=String(data.displayName||'').trim()"));
 assert.ok(ui.includes("body:{email,phone:normalizedPhone,displayName,password:data.password}"));
 assert.ok(ui.includes('href="/api/auth/google/start"'));
 assert.ok(!ui.includes('name="inviteCode"'));
});

test('Authenticated Member navigation resolves exclusively to Koin v1.1 screens',()=>{
 const renderStart=ui.indexOf('function render(){'),renderEnd=ui.indexOf('async function boot(){',renderStart);
 const render=ui.slice(renderStart,renderEnd);
 for(const page of ['home','arena','results','contracts','profit','sim-wallet','help','profile','account-settings','messages','koin-password','koin-verification','koin-settings','all-symbols'])assert.ok(render.includes(page),'missing Member page '+page);
 for(const view of ['home:memberKoinHomeView','arena:memberKoinArenaView','results:memberKoinLogView','profile:memberKoinProfileView',"'sim-wallet':memberKoinBagView"])assert.ok(render.includes(view));
 assert.doesNotMatch(render,/homeView|legacyTradeView|depositView|transactionsView|profileView/);
});

test('Member refresh reads notifications, current identity and Koin backend state only',()=>{
 const start=ui.indexOf('async function refresh(options={}){'),end=ui.indexOf('function nav(){',start),refresh=ui.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.ok(refresh.includes("api('/api/notifications')"));
 assert.ok(refresh.includes("api('/api/auth/me')"));
 assert.ok(refresh.includes('loadMemberKoinData({includeLedger:true})'));
 for(const route of ['/api/wallet','/api/transactions','/api/trading/positions','/api/deposits','/api/withdrawals','/api/exchange'])assert.equal(refresh.includes(route),false);
 assert.doesNotMatch(refresh,/state\.(?:wallet|transactions|positions)=/);
});

test('Dipay, legacy money movement and MOU endpoints remain blocked in the Worker',()=>{
 const start=worker.indexOf('const LEGACY_DISABLED_API_ROUTES'),end=worker.indexOf('async function routeApi',start),guard=worker.slice(start,end);
 assert.ok(start>=0&&end>start);
 for(const route of ['POST /api/deposits','POST /api/withdrawals','POST /api/exchange','GET /api/wallet','GET /api/transactions',"path === '/api/dipay/callback'","path === '/api/mous' && method === 'GET'"])assert.ok(guard.includes(route),'missing retired route '+route);
 assert.match(worker,/LEGACY_FEATURE_DISABLED/);
});

test('Member profile, account and password workflows stay available',()=>{
 const profile=ui.slice(ui.indexOf('function memberKoinProfileView(){'),ui.indexOf('function memberKoinAccountView(){'));
 const account=ui.slice(ui.indexOf('function memberKoinAccountView(){'),ui.indexOf('function memberKoinPasswordView(){'));
 const password=ui.slice(ui.indexOf('function memberKoinPasswordView(){'),ui.indexOf('function memberKoinVerificationView(){'));
 for(const item of ['Data Akun','Ubah Kata Sandi','Verifikasi Akun','Notifikasi','Pengaturan','Pusat Bantuan'])assert.ok(profile.includes(item));
 assert.ok(account.includes('<form id="profile-form"'));
 assert.ok(password.includes('<form id="password-form"'));
 assert.ok(worker.includes("path === '/api/profile' && method === 'PATCH'"));
 assert.ok(worker.includes("path === '/api/profile/password' && method === 'POST'"));
});

test('Admin and Owner portals keep separate control roles',()=>{
 assert.ok(ui.includes("state.portal==='admin'?'/api/admin/login':'/api/owner/login'"));
 assert.ok(ui.includes('async function adminView()'));
 assert.ok(ui.includes('async function ownerView()'));
 assert.ok(ui.includes('admin-koin-global-form'));
 assert.ok(ui.includes('owner-admin-create-form'));
});
