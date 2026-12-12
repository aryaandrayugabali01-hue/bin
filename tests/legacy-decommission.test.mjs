import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/index.js';

const id='00000000-0000-4000-8000-000000000001';
const routes=[
  ['GET','/api/wallet'],
  ['GET','/api/transactions'],
  ['POST','/api/deposits'],
  ['POST','/api/withdrawals'],
  ['POST','/api/exchange'],
  ['GET','/api/trading/positions'],
  ['POST','/api/trading/open'],
  ['POST','/api/dipay/callback'],
  ['POST','/api/dipay/invoices'],
  ['GET','/api/dipay/invoices/'+id+'/status'],
  ['GET','/api/admin/overview'],
  ['GET','/api/admin/deposits'],
  ['GET','/api/admin/withdrawals'],
  ['GET','/api/admin/positions'],
  ['GET','/api/admin/trades'],
  ['GET','/api/admin/accounts'],
  ['POST','/api/admin/wallet/adjust'],
  ['POST','/api/trading/positions/'+id+'/close'],
  ['POST','/api/admin/trades/'+id+'/settle'],
  ['GET','/api/owner/wallets'],
  ['GET','/api/owner/activity'],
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

test('production legacy feature flag blocks legacy APIs before database access',async()=>{
  const DB={prepare(){throw new Error('Legacy route guard must run before D1 access');}};
  for(const [method,path] of routes){
    const request=new Request('https://biner.my.id'+path,{
      method,
      headers:{'Content-Type':'application/json'},
      body:method==='GET'?undefined:'{}'
    });
    const response=await app.fetch(request,{DB,BINER_LEGACY_FEATURES:'disabled'},{});
    assert.equal(response.status,410,method+' '+path+' should be retired');
    const body=await response.json();
    assert.equal(body.error.code,'LEGACY_FEATURE_DISABLED',method+' '+path);
  }
});

test('legacy APIs stay disabled when the Worker flag is absent',async()=>{
 const DB={prepare(){throw new Error('Fail-closed legacy API guard must run before D1');}};
 const response=await app.fetch(new Request('https://biner.my.id/api/wallet'),{DB},{});
 assert.equal(response.status,410);
 const body=await response.json();
 assert.equal(body.error.code,'LEGACY_FEATURE_DISABLED');
});
test('non-financial config is explicitly Koin preview with zero initial allocation',async()=>{
  const DB={prepare(sql){return {first:async()=>sql.includes('system_control')?{is_paused:0}:null};}};
  const response=await app.fetch(new Request('https://biner.my.id/api/config'),{DB,BINER_LEGACY_FEATURES:'disabled'},{});
  assert.equal(response.status,200);
  const body=await response.json();
  assert.equal(body.mode,'KOIN_PREVIEW');
  assert.equal(body.koin.engine,'NOT_CONFIGURED');
  assert.equal(body.koin.initialProvisioning,0);
  assert.equal(body.koin.provisioning,'ADMIN_MANUAL');
  assert.deepEqual(body.rounds.durationsSeconds,[15,30,45,60,300]);
  assert.equal(body.adminWinrate.global,'NOT_CONFIGURED');
});


test('public MOU document routes return 410 before reading D1',async()=>{
 const DB={prepare(){throw new Error('Retired public MOU route must not access D1');}};
 const response=await app.fetch(new Request('https://biner.my.id/mou/00000000-0000-4000-8000-000000000001'),{DB,BINER_LEGACY_FEATURES:'disabled'},{});
 assert.equal(response.status,410);
 assert.equal(await response.text(),'Halaman MOU telah dihentikan.');
});
