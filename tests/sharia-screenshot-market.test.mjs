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
test('User registration does not advertise a 10,000 USDT credit',()=>{
 assert.doesNotMatch(ui,/10\.000 USDT/);
 assert.doesNotMatch(ui,/10,000 USDT/);
});
