import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const market=await readFile(new URL('../src/market-data.js',import.meta.url),'utf8');

test('Member Home shows the Koin account summary and Arena exposes the four canonical visual references',()=>{
 const home=ui.slice(ui.indexOf('function memberKoinHomeView(){'),ui.indexOf('function memberKoinArenaView(){'));
 const arena=ui.slice(ui.indexOf('function memberKoinArenaView(){'),ui.indexOf('function memberKoinAllSymbolsView(){'));
 assert.ok(home.includes('TOTAL KOIN GAME'));
 assert.ok(home.includes('Saldo dihitung dari ledger akun'));
 for(const symbol of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD'])assert.ok(arena.includes(symbol),'missing visual reference '+symbol);
 assert.match(arena,/Market Reference/);
 assert.match(arena,/hasil ronde ditentukan server melalui policy Winrate/i);
 assert.match(market,/REQUIRED_MARKET_BASES/);
 assert.doesNotMatch(arena,/data-open-trade-side|data-trade-period|OHLC live/i);
});
test('User registration does not advertise a 10,000 USDT credit',()=>{
 assert.doesNotMatch(ui,/10\.000 USDT/);
 assert.doesNotMatch(ui,/10,000 USDT/);
});
