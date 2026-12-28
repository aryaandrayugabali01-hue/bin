import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const [ui, market, koinEngine, index] = await Promise.all([
  readFile(new URL('../src/ui.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/market-data.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8'),
  readFile(new URL('../src/index.js', import.meta.url), 'utf8')
]);

function blockBetween(source, start, end) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first + start.length);
  assert.ok(first >= 0 && last > first, 'expected source block ' + start);
  return source.slice(first, last);
}

test('Gate 0: Member Koin data loader is not wired to the legacy market endpoint', () => {
  const loader = blockBetween(
    ui,
    'async function loadMemberKoinData(options={}){',
    'function memberKoinRoundCard(round){'
  );
  assert.doesNotMatch(loader, /\/api\/market/);
  assert.doesNotMatch(loader, /getLiveMarketSnapshot|getLiveTradeMarketData/);
  assert.match(index, /if \(path === '\/api\/market' && method === 'GET'\)/);
});

test('Gate 0: server-side Koin outcome engine has no market-data dependency', () => {
  assert.doesNotMatch(koinEngine, /from ['"][^'"]*market-data\.js['"]/);
  assert.doesNotMatch(koinEngine, /getLiveMarketSnapshot|getLiveTradeMarketData/);
});

test('Gate 0: all four Member symbols remain explicitly visual-only placeholders', () => {
  const home = blockBetween(ui, 'function memberKoinHomeView(){', 'function memberKoinArenaView(){');
  const arena = blockBetween(ui, 'function memberKoinArenaView(){', 'function memberKoinAllSymbolsView(){');
  const all = blockBetween(ui, 'function memberKoinAllSymbolsView(){', 'function memberKoinModalHtml(kind){');
  for (const symbol of ['BTC/USDT', 'ETH/USDT', 'XAU/USD', 'EUR/USD']) {
    assert.ok(home.includes(symbol), 'missing Home symbol ' + symbol);
    assert.ok(arena.includes(symbol), 'missing Arena symbol ' + symbol);
    assert.ok(all.includes(symbol), 'missing All Symbols entry ' + symbol);
  }
  assert.match(home, /Feed visual belum tersedia/);
  assert.match(arena, /Market Reference belum tersedia/);
  assert.match(arena, /harga tidak menentukan hasil ronde/);
});

test('Gate 0: legacy market provider does not satisfy the canonical four-symbol and five-timeframe contract', () => {
  const intervals = blockBetween(market, 'const TRADE_INTERVALS = Object.freeze({', '});');
  assert.doesNotMatch(intervals, /30m/);
  assert.match(market, /symbol === 'GOLD' \|\| symbol === 'PAXG' \? 'PAXGUSDT'/);
  assert.match(market, /GOLD: 'PAXGUSD'/);
  assert.match(market, /!\['PAXG', 'BTC', 'ETH', 'BNB', 'SOL', 'XRP', 'GOLD'\]/);
});
