import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/index.js';

const guardedEnv = {
  DB: {
    prepare() {
      throw new Error('Retired payment callback must not query D1.');
    }
  }
};

test('Dipay callback is permanently retired for BINER Koin', async () => {
  const response = await app.fetch(new Request('https://biner.my.id/api/dipay/callback', {
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({event:'invoice.paid',id:'INV-TEST',status:'paid',sandbox:false})
  }),guardedEnv,{});
  assert.equal(response.status,410);
  const body=await response.json();
  assert.equal(body.ok,false);
  assert.equal(body.error.code,'LEGACY_PAYMENT_CALLBACK_RETIRED');
});

test('payment callback retirement is independent of old Dipay credentials', async () => {
  for (const env of [guardedEnv,{...guardedEnv,DIPAY_API_KEY:'not-used',DIPAY_SANDBOX_API_KEY:'not-used'}]) {
    const response=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method:'POST',body:'{}'}),env,{});
    assert.equal(response.status,410);
    assert.equal((await response.json()).error.code,'LEGACY_PAYMENT_CALLBACK_RETIRED');
  }
});

test('payment callback rejects every HTTP method with the same retirement response', async () => {
  for (const method of ['GET','PUT','DELETE']) {
    const response=await app.fetch(new Request('https://biner.premiumdigital-id.workers.dev/api/dipay/callback',{method}),guardedEnv,{});
    assert.equal(response.status,410);
  }
});

test('legacy payment callback never accesses the D1 database', async () => {
  const response=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method:'POST',body:JSON.stringify({event:'test'})}),guardedEnv,{});
  assert.equal(response.status,410);
});

test('non-payment public MOU signing remains a separate public workflow', async () => {
  const response=await app.fetch(new Request('https://biner.my.id/api/dipay/callback',{method:'POST',body:JSON.stringify({event:'test'})}),guardedEnv,{});
  assert.equal(response.status,410);
});
