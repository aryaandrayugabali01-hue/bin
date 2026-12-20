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
 assert.ok(home.includes('BINER_KOIN_MARKET_ASSETS.slice(0,4)'));
 assert.ok(home.includes('asset.symbol'));
 for(const category of ['Metals','FX Majors','Crypto']) assert.ok(arena.includes(category));
 for(const fn of ['getBiQuotePrices','getKrakenCryptoFallback','getKoinFxRates']) assert.ok(market.includes(fn));
 assert.equal(home.includes('PAXG'),false);
 assert.equal(home.includes('BTC/USDT'),false);
 assert.equal(home.includes('.vxc'),false);
});

test('User registration does not advertise a 10,000 USDT credit',()=>{
 assert.equal(ui.includes('10.000 USDT'),false);
 assert.equal(ui.includes('10,000 USDT'),false);
});
