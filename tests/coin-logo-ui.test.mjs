import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { APP_HTML } from '../src/ui.js';

const symbols=['BTC','ETH','PAXG','USDT'];

test('Public Market Watch has safe local SVG assets for each displayed instrument',async()=>{
 for(const symbol of ['BNB','BTC','ETH','PAXG','SOL','XRP','USDT']){
  const svg=await readFile(new URL('../public/coins/'+symbol.toLowerCase()+'.svg',import.meta.url),'utf8');
  assert.match(svg,/<svg[\s>]/i,symbol+' SVG root');
  assert.match(svg,/viewBox=/i,symbol+' scalable viewBox');
  assert.doesNotMatch(svg,/<script|<foreignObject/i,symbol+' safe SVG markup');
 }
});

test('Public landing market cards use one shared local coin-logo renderer',()=>{
 assert.match(APP_HTML,/function coinLogo\(symbol,className=/);
 assert.ok(APP_HTML.includes("coinLogo(symbol,'nx-public-landing-coin')"));
 for(const symbol of symbols)assert.ok(APP_HTML.includes(symbol+':'), 'missing logo metadata '+symbol);
 assert.ok(APP_HTML.includes('src="/coins/'));
 assert.ok(APP_HTML.includes('function publicLandingMarketCard(symbol)'));
});

test('Public logo sizing remains contained and brand images remain responsive',()=>{
 assert.ok(APP_HTML.includes('.nx-coin-badge>img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain'));
 assert.ok(APP_HTML.includes('.nx-brand-lockup{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:center;border-radius:7px'));
 assert.ok(APP_HTML.includes('Final logo sizing guard'));
});

test('Legacy Member trade, exchange and history logo selectors are removed',()=>{
 for(const selector of ['.nx-trade-asset-logo','.nx-exchange-coin','.nx-tx-coin','.nx-history-coin'])assert.equal(APP_HTML.includes(selector),false,'retired logo selector remains: '+selector);
 for(const call of ["coinLogo(item[0],'nx-trade-asset-logo')","coinLogo(from,'nx-exchange-coin')","coinLogo(detail.symbol||asset,'nx-tx-coin')"])assert.equal(APP_HTML.includes(call),false,'retired logo call remains: '+call);
});
