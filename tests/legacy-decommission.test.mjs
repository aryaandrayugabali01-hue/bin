import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import app from '../src/index.js';

const workerSource=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const uiSource=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');

const id='00000000-0000-4000-8000-000000000001';
const routes=[
  ['GET','/api/wallet'],
  ['GET','/api/transactions'],
  ['POST','/api/deposits'],
  ['POST','/api/withdrawals'],
  ['POST','/api/exchange'],
  ['GET','/api/trading/positions'],
  ['POST','/api/trading/open'],
  ['POST','/api/trade/open'],
  ['POST','/api/dipay/invoices'],
  ['GET','/api/dipay/invoices/'+id+'/status'],
  ['GET','/api/admin/overview'],
  ['GET','/api/admin/deposits'],
  ['GET','/api/admin/deposits/'+id+'/proof'],
  ['POST','/api/admin/deposits/'+id+'/approve'],
  ['GET','/api/admin/withdrawals'],
  ['GET','/api/admin/withdrawals/'+id+'/proof'],
  ['POST','/api/admin/withdrawals/'+id+'/proof'],
  ['POST','/api/admin/withdrawals/'+id+'/reject'],
  ['GET','/api/admin/positions'],
  ['GET','/api/admin/trades'],
  ['POST','/api/admin/trades/'+id+'/settle'],
  ['GET','/api/admin/accounts'],
  ['POST','/api/admin/wallet/adjust'],
  ['POST','/api/trading/positions/'+id+'/close'],
  ['GET','/api/owner/wallets'],
  ['GET','/api/owner/activity'],
  ['GET','/api/owner/deposits/'+id+'/proof'],
  ['GET','/api/owner/withdrawals/'+id+'/proof'],
  ['GET','/api/mous'],
  ['POST','/api/mous/'+id+'/sign'],
  ['GET','/api/admin/mous'],
  ['POST','/api/admin/mous'],
  ['GET','/api/admin/mous/'+id],
  ['POST','/api/admin/mous/'+id+'/acknowledge'],
  ['POST','/api/public/mous/'+id+'/sign'],
  ['GET','/api/market?rates=exchange'],
  ['GET','/api/market?symbol=XAUUSD']
];

test('legacy APIs cannot be reactivated by any runtime flag and reject before D1 access',async()=>{
  const DB={prepare(){throw new Error('Retired route must be rejected before D1 access');}};
  for(const flag of [undefined,'disabled','enabled','true','unexpected']){
    const env={DB};
    if(flag!==undefined)env.BINER_LEGACY_FEATURES=flag;
    for(const [method,path] of routes){
      const request=new Request('https://biner.my.id'+path,{
        method,
        headers:{'Content-Type':'application/json'},
        body:method==='GET'?undefined:'{}'
      });
      const response=await app.fetch(request,env,{});
      assert.equal(response.status,410,method+' '+path+' with flag '+String(flag));
      const body=await response.json();
      assert.equal(body.error.code,'LEGACY_FEATURE_DISABLED',method+' '+path);
    }
  }
});

test('health and public config always report legacy features as disabled',async()=>{
  const DB={prepare(sql){return{first:async()=>sql.includes('system_control')?{is_paused:0}:{ok:1}};}};
  for(const path of ['/api/health','/api/config']){
    const response=await app.fetch(new Request('https://biner.my.id'+path),{DB,BINER_LEGACY_FEATURES:'enabled'},{});
    assert.equal(response.status,200);
    const body=await response.json();
    assert.equal(body.legacyFeatures,'DISABLED');
  }
});

test('Koin configuration stays preview-only with zero initial allocation',async()=>{
  const DB={prepare(sql){return{first:async()=>sql.includes('system_control')?{is_paused:0}:{ok:1}};}};
  const response=await app.fetch(new Request('https://biner.my.id/api/config'),{DB},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.mode,'KOIN_PREVIEW');
  assert.equal(body.koin.engine,'NOT_CONFIGURED');
  assert.equal(body.koin.initialProvisioning,0);
  assert.equal(body.koin.provisioning,'ADMIN_MANUAL');
  assert.equal(body.koin.minimumPerRound,100);
  assert.equal(body.koin.maximumPerRound,50000);
  assert.deepEqual(body.rounds.durationsSeconds,[15,30,45,60,300]);
  assert.equal(body.rounds.enabled,false);
  assert.equal(body.adminWinrate.global,'NOT_CONFIGURED');
  assert.equal(body.adminWinrate.perUser,'NOT_CONFIGURED');
});

test('public MOU document routes stay retired before D1 access',async()=>{
  const DB={prepare(){throw new Error('Retired public MOU route must not access D1');}};
  const response=await app.fetch(new Request('https://biner.my.id/mou/'+id),{DB,BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(response.status,410);
  assert.equal(await response.text(),'Halaman MOU telah dihentikan.');
});

test('retired backend implementations are physically removed while active routes remain',()=>{
  for(const symbol of [
    'function dipayCallback(',
    'function dipayCreateInvoice(',
    'function dipayInvoiceStatus(',
    'function dipaySettleInvoice(',
    'function walletRows(',
    'function consumeTradeOpenRateLimit(',
    'function getLiveAssetRateIdr(',
    'function mouPrepareSigningBody(',
    'function mouFinalizeBody(',
    'function isValidDepositProof(',
    'if (path === \'/api/wallet\' && method === \'GET\')',
    'if (path === \'/api/deposits\' && method === \'POST\')',
    'if (path === \'/api/trading/open\' && method === \'POST\')',
    'if (path === \'/api/admin/overview\' && method === \'GET\')'
  ]) assert.equal(workerSource.includes(symbol),false,'retired implementation remains: '+symbol);
  assert.match(workerSource,/if \(isLegacyFinancialApiRoute\(path, method, url\)\)/);
  for(const route of [
    "path === '/api/auth/register'",
    "path === '/api/auth/login'",
    "path === '/api/auth/me'",
    "path === '/api/admin/users'",
    "path==='/api/owner/system'",
    "path === '/api/owner/audit'",
    "path === '/api/market' && method === 'GET'"
  ]) assert.ok(workerSource.includes(route),'active route missing: '+route);
  assert.doesNotMatch(workerSource,/from '\.\/mou-template\.js'/);
  assert.doesNotMatch(workerSource,/from '\.\/trade-quote\.js'/);
});

test('retired MOU and payment integrations are absent from the Member UI bundle',()=>{
  for(const symbol of [
    'MOU_TEMPLATE_HTML_B64',
    'MOU_TEMPLATE_CLIENT_SCRIPT_B64',
    'mouDocumentHtml(',
    'mouView()',
    'pollDipayInvoice',
    'pollAdminTransactionNotifications',
    'pollOwnerTransactionNotifications',
    '/api/dipay/',
    '/api/admin/mous/',
    'data-mouAck'
  ]) assert.equal(uiSource.includes(symbol),false,'retired UI integration remains: '+symbol);
  assert.ok(uiSource.includes("boot();window.setInterval(()=>{if(state.user&&state.user.role==='user'&&state.portal==='user')pollUserNotifications().catch(()=>{})},30000);"));
  assert.match(uiSource,/function adminView\(\)/);
  assert.match(uiSource,/function ownerView\(\)/);
  assert.match(uiSource,/function memberKoinArenaView\(\)/);
});

test('Dipayuk callback accepts only the signed sandbox test event and rejects unsigned callbacks',async()=>{
  const DB={prepare(){throw new Error('Signed test event must not read D1.');}};
  const unsigned=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:'test',sandbox:true})
  }),{DB,DIPAY_SANDBOX_API_KEY:'dps_testkey123'}, {});
  assert.equal(unsigned.status,401);
  const payload=JSON.stringify({event:'test',sandbox:true});
  const key='dps_testkey123';
  const cryptoModule=await import('node:crypto');
  const signature=cryptoModule.createHmac('sha256',key).update(payload).digest('hex');
  const signed=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',headers:{'Content-Type':'application/json','X-Dipay-Signature':signature},body:payload
  }),{DB,DIPAY_SANDBOX_API_KEY:key},{});
  assert.equal(signed.status,200);
  assert.deepEqual(await signed.json(),{ok:true,received:true,event:'test'});
  for(const method of ['GET','PUT']){
    const invalid=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method}),{DB},{});
    assert.equal(invalid.status,405);
  }
});

test('Dipayuk live paid callback requires credentials and verifies signature before D1 access',async()=>{
  const DB={prepare(){throw new Error('A callback with an invalid signature must not query D1.');}};
  const payload=JSON.stringify({event:'invoice.paid',id:'INV123456',ref:'BNR-K-123',amount:15000,total:15123,status:'paid',sandbox:false});
  const missing=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',headers:{'Content-Type':'application/json'},body:payload
  }),{DB},{});
  assert.equal(missing.status,503);
  assert.equal((await missing.json()).error.code,'DIPAY_CREDENTIALS_MISSING');
  const invalid=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{
    method:'POST',headers:{'Content-Type':'application/json','X-Dipay-Signature':'0'.repeat(64)},body:payload
  }),{DB,DIPAY_API_KEY:'dp_testkey123'},{});
  assert.equal(invalid.status,401);
  assert.equal((await invalid.json()).error.code,'DIPAY_SIGNATURE_INVALID');
});
