import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import app from '../src/index.js';

const workerSource=readFileSync(new URL('../src/index.js',import.meta.url),'utf8');
const uiSource=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
const legalSource=readFileSync(new URL('../src/legal-pages.js',import.meta.url),'utf8');
const marketSource=readFileSync(new URL('../src/market-data.js',import.meta.url),'utf8');
const staticAssetSource=readFileSync(new URL('../src/static-assets-extra.js',import.meta.url),'utf8');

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
  ['POST','/api/dipay/callback'],
  ['GET','/api/dipay/callback'],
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
  const DB={prepare(sql){return{first:async()=>sql.includes('system_control')?{is_paused:0}:sql.includes('sqlite_master')?{koin_table_count:0}:sql.includes('FROM koin_policy_versions')?{active_global_policy:0}:{ok:1}};}};
  const secrets={
    ADMIN_USERNAME:'test-admin',ADMIN_PASSWORD:'test-admin-password',
    OWNER_USERNAME:'test-owner',OWNER_PASSWORD:'test-owner-password',
    GOOGLE_CLIENT_ID:'test-google-client-id',GOOGLE_CLIENT_SECRET:'test-google-client-secret'
  };
  const health=await app.fetch(new Request('https://biner.my.id/api/health'),{DB,...secrets,BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(health.status,503);
  assert.equal((await health.json()).legacyFeatures,'DISABLED');

  const config=await app.fetch(new Request('https://biner.my.id/api/config'),{DB,BINER_LEGACY_FEATURES:'enabled'},{});
  assert.equal(config.status,200);
  assert.equal((await config.json()).legacyFeatures,'DISABLED');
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


test('unreferenced legacy trade helpers, retired hero assets and obsolete idempotency code stay removed',()=>{
  assert.doesNotMatch(uiSource,/Quote Arena|XAUUSD\\.vxc|BTCUSD\\.vxc|EURUSD\\.vxc|XAGUSD\\.vxc|ETHUSD\\.vxc/,'legacy live Quote Arena UI must not return');
  assert.ok(uiSource.includes('function memberKoinHomeView()'));
  assert.ok(uiSource.includes('<h2>Market Reference</h2>'));

  assert.equal(uiSource.includes('const orderRows='),false,'unused legacy Trade orderRows variable remains');
  assert.equal(uiSource.includes('const moneyKoin='),false,'unused Admin moneyKoin variable remains');
  assert.equal(legalSource.includes('privacyActive'),false,'unused Privacy navigation flag remains');
  assert.equal(legalSource.includes('termsActive'),false,'unused Terms navigation flag remains');

  for(const symbol of ['beginIdempotency','completeIdempotency','releaseIdempotency','runIdempotentBatch','rateLimitAuth','authBlocked','DIPAY_BASE_URL','DIPAY_CALLBACK_URL']) {
    assert.equal(workerSource.includes(symbol),false,'unused legacy helper remains: '+symbol);
  }
  for(const symbol of ['getLiveTradeMarketData','TRADE_INTERVALS','validCandleRows','validOrderRows','getBinanceSnapshot','getKrakenSnapshot','marketCache']) {
    assert.equal(marketSource.includes(symbol),false,'unreferenced legacy market helper remains: '+symbol);
  }
  for(const symbol of ['HERO_SLIDES','heroCarouselView','heroGoTo','initHeroCarousel','assetPrice','walletValue','/hero/02-alternative-transactions.webp','/hero/03-expert-support.webp','/hero/1795070629700.webp','/hero/1795070738028.webp']) {
    assert.equal(uiSource.includes(symbol),false,'obsolete UI helper or asset remains: '+symbol);
    assert.equal(staticAssetSource.includes(symbol),false,'obsolete Worker static asset remains: '+symbol);
  }
});
