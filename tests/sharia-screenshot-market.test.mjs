import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const market=await readFile(new URL('../src/market-data.js',import.meta.url),'utf8');

test('Member Home lists simulator favorite instruments and keeps market reference in Trading',()=>{
 const home=ui.slice(ui.indexOf('function homeView()'),ui.indexOf('function transactionsView()'));
 for(const symbol of ['BTC','ETH','PAXG','BNB']) assert.ok(home.includes('data-symbol="'+symbol+'"'),symbol+' favorite instrument');
 assert.match(market,/REQUIRED_MARKET_BASES/);
 assert.doesNotMatch(home,/Pasar Populer|TEST|HT|DOGE/);
});
test('BTC and ETH use live ticker rates multiplied by live USDT/IDR',()=>{
 assert.match(worker,/async function getLiveAssetRateIdr\(asset\)/);
 assert.match(worker,/rate: priceUsdt \* usdtRate\.rate/);
 assert.match(worker,/const btcPrice = marketIsFresh \? marketPrice\(market, 'BTC'\) : 0/);
 assert.match(worker,/const ethPrice = marketIsFresh \? marketPrice\(market, 'ETH'\) : 0/);
 assert.doesNotMatch(worker,/BTC:\s*650000000/);
 assert.doesNotMatch(worker,/ETH:\s*30000000/);
});
test('TEST is not assigned an unsupported conversion value',()=>{
 assert.match(worker,/if \(symbol === 'TEST'\)/);
 assert.match(worker,/Kurs TEST tidak tersedia pada daftar pasar acuan/);
 assert.doesNotMatch(worker,/TEST:\s*18000/);
 assert.match(worker,/balance\('TEST'\) > 0/);
 assert.match(worker,/valuationComplete: !hasUnpricedAsset/);
});
test('User registration does not advertise a 10,000 USDT credit',()=>{
 assert.doesNotMatch(ui,/10\.000 USDT/);
 assert.doesNotMatch(ui,/10,000 USDT/);
});
