import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const market=await readFile(new URL('../src/market-data.js',import.meta.url),'utf8');
const catalogue=await readFile(new URL('../src/market-assets.js',import.meta.url),'utf8');

test('Member Koin Home and Arena use the exact clean Market Reference catalogue',()=>{
 const home=ui.slice(ui.indexOf('function memberKoinHomeView()'),ui.indexOf('function memberKoinArenaView()'));
 const arena=ui.slice(ui.indexOf('function memberKoinArenaView()'),ui.indexOf('function memberKoinAllSymbolsView()'));
 const symbols=['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];
 for(const symbol of symbols) assert.ok(catalogue.includes("symbol: '"+symbol+"'"),'catalogue missing '+symbol);
 assert.match(home,/BINER_KOIN_MARKET_ASSETS\.slice\(0,4\)/);
 assert.match(home,/asset\.symbol/);
 assert.match(arena,/Metals/);
 assert.match(arena,/FX Majors/);
 assert.match(arena,/Crypto/);
 assert.match(market,/getBiQuotePrices/);
 assert.match(market,/getKrakenCryptoFallback/);
 assert.match(market,/getKoinFxRates/);
 assert.doesNotMatch(home,/PAXG|BTC\\/USDT|\\.vxc/);
});

test('User registration does not advertise a 10,000 USDT credit',()=>{
 assert.doesNotMatch(ui,/10\\.000 USDT/);
 assert.doesNotMatch(ui,/10,000 USDT/);
});
