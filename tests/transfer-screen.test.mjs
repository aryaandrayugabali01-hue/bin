import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

test('Transfer page matches the ShariaEarn IDR to USDT exchange screenshot',()=>{
 const start=ui.indexOf('function exchangeView()'),end=ui.indexOf('function withdrawView()',start),view=ui.slice(start,end);
 assert.match(view,/Penukaran Mata Uang/);
 assert.match(view,/state.exchangeFrom\|\|'IDR'/);
 assert.match(view,/from\+' TO '\+to/);
 assert.match(view,/Tukar Semua Saldo/);
 assert.match(view,/data-exchange-all/);
 assert.doesNotMatch(view,/Semua \(gunakan seluruh saldo IDR\)/);
 assert.match(view,/data-exchange-switch/);
 assert.match(view,/id="exchange-received"/);
 assert.match(view,/Sumber: /);
});
test('Tukar Semua Saldo fills the entire available balance for the currently selected source asset',()=>{
 assert.match(ui,/data-exchange-all/);
 assert.match(ui,/state\.exchangeFrom\|\|'IDR'/);
 assert.match(ui,/state\.exchangeAmount=from==='IDR'\?String\(Math\.floor\(available\)\):available\.toFixed\(8\)/);
 assert.match(ui,/step="'\+\(from==='IDR'\?'1':'any'\)\+'/);
 assert.match(ui,/updateExchangePreview\(\);return;/);
});
test('Transfer previews and submits via the existing exchange API with live rate',()=>{
 assert.match(ui,/function updateExchangePreview\(\)/);
 assert.match(ui,/id="exchange-form"/);
 assert.match(ui,/api\('\/api\/exchange'/);
 assert.match(ui,/api\('\/api\/market\?rates=exchange'/);
 assert.match(worker,/if \(path === '\/api\/exchange' && method === 'POST'\)/);
 assert.match(worker,/https:\/\/open\.er-api\.com\/v6\/latest\/USD/);
});
