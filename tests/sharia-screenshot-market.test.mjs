import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const market=await readFile(new URL('../src/market-data.js',import.meta.url),'utf8');

test('Home market is the seven screenshot assets in the exact order',()=>{
 assert.match(ui,/const order=\['BNB','ETH','PAXG','SOL','BTC','XRP','USDT'\]/);
 assert.match(ui,/Pasar Populer/);
 assert.match(market,/const REQUIRED_MARKET_BASES = \['PAXG', 'BTC', 'ETH', 'BNB', 'SOL', 'XRP'\]/);
 const home=ui.slice(ui.indexOf('function homeView()'),ui.indexOf('function transactionsView()'));
 assert.doesNotMatch(home,/TEST|HT|DOGE/);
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
