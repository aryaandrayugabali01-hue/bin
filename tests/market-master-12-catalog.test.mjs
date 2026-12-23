import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { KOIN_MARKET_MASTER } from '../src/market-master.js';

const ui = await readFile(new URL('../src/ui.js', import.meta.url), 'utf8');
const engine = await readFile(new URL('../src/koin-engine.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/0034_market_master_12_canonical_symbols.sql', import.meta.url), 'utf8');

test('Worker is the single source of truth for the Member 12-symbol catalog', () => {
  assert.equal(KOIN_MARKET_MASTER.length, 12);
  assert.match(engine,/path === '\/api\/koin\/symbols'/);
  assert.match(engine,/KOIN_MARKET_MASTER\.map/);
  assert.match(ui,/api\('\/api\/koin\/symbols'\)/);
  assert.match(ui,/function memberKoinSymbolCatalog\(\)/);
  assert.match(ui,/memberKoinSymbolCatalog\(\)\.map/);
  assert.match(ui,/const fetchSymbols=!state\.koinSymbolsLoaded/);
  assert.match(ui,/received\.length===12/);
  assert.doesNotMatch(ui,/const KOIN_MARKET_MASTER\s*=/);
  assert.match(engine,/availability: 'UNAVAILABLE'/);
  assert.match(engine,/freshnessStatus: 'UNAVAILABLE'/);
  assert.match(engine,/statusReason: 'FEED_RUNTIME_NOT_VERIFIED'/);
  assert.ok(ui.includes('Feed belum diverifikasi'));
  assert.ok(ui.includes('Market Reference'));
});

test('BTCEUR uses the exact Kraken XBT/EUR pair mapping', () => {
  const item = KOIN_MARKET_MASTER.find(entry => entry.symbol === 'BTCEUR');
  assert.equal(item.provider, 'Kraken');
  assert.equal(item.providerSymbol, 'XBT/EUR');
  assert.equal(item.quoteAsset, 'EUR');
});

test('Database rejects new round inserts outside the canonical market master', () => {
  assert.match(migration, /CREATE TRIGGER koin_round_validate_symbol_master/);
  assert.match(migration, /KOIN_SYMBOL_NOT_IN_MARKET_MASTER/);
  assert.match(migration, /NEW\.symbol NOT IN/);
});

test('Five-minute rounds stay unavailable until Resolution Feed runtime acceptance', () => {
  assert.ok(ui.includes('disabled aria-disabled="true"'));
  assert.ok(ui.includes('Resolution Feed belum lulus validasi runtime'));
});
