import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/index.js';

const routes=[
  ['POST','/api/withdrawals'],
  ['POST','/api/exchange'],
  ['POST','/api/admin/wallet/adjust']
];

test('retired money-movement mutations reject before D1 regardless of legacy flag',async()=>{
  const DB={prepare(){throw new Error('Retired APIs must reject before D1 access');}};
  for(const flag of [undefined,'disabled','enabled','true','unexpected']){
    const env={DB};
    if(flag!==undefined)env.BINER_LEGACY_FEATURES=flag;
    for(const [method,path] of routes){
      const response=await app.fetch(new Request('https://biner.my.id'+path,{
        method,
        headers:{'Content-Type':'application/json'},
        body:'{}'
      }),env,{});
      assert.equal(response.status,410,method+' '+path+' with flag '+String(flag));
      const body=await response.json();
      assert.equal(body.ok,false);
      assert.equal(body.error.code,'LEGACY_FEATURE_DISABLED');
    }
  }
});
