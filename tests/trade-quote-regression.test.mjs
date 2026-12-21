import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const ui=await readFile(new URL('../src/ui.js',import.meta.url),'utf8');
const worker=await readFile(new URL('../src/index.js',import.meta.url),'utf8');

test('Legacy quote helper and trade confirmation contract stay retired from the Koin Member runtime',async()=>{
 await assert.rejects(readFile(new URL('../src/trade-quote.js',import.meta.url)),error=>error.code==='ENOENT');
 assert.doesNotMatch(worker,/trade-quote\.js|isTradeQuoteWithinTolerance|TRADE_QUOTE_MAX_DRIFT_RATIO/);
 assert.doesNotMatch(ui,/tradeQuote|tradeConfirm|data-trade-confirm/);
 assert.ok(ui.includes('function memberKoinConfirmHtml(direction)'));
 assert.ok(ui.includes('data-koin-round-confirm'));
});
