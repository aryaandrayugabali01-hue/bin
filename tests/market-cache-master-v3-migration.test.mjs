import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';

const migration = await readFile(new URL('../migrations/0039_market_cache_master_v3_symbols.sql', import.meta.url), 'utf8');
const symbols = ['XAGUSD','XAUUSD','AUDUSD','EURUSD','GBPUSD','NZDUSD','BCHUSD','BTCEUR','BTCUSD','DOGEUSD','ETHUSD','LTCUSD'];

test('migration 0039 preserves legacy cache rows and restricts new cache writes to Revisi 6 Market Master symbols', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE koin_market_cache (
        symbol TEXT NOT NULL CHECK (symbol IN ('BTC/USDT','ETH/USDT','XAU/USD','EUR/USD')),
        interval TEXT NOT NULL CHECK (interval IN ('1min','5min','15min','30min','1h')),
        payload_json TEXT CHECK (payload_json IS NULL OR json_valid(payload_json)),
        fetched_at TEXT NOT NULL,
        source_updated_at TEXT,
        lock_token TEXT,
        lock_until TEXT,
        updated_at TEXT NOT NULL,
        PRIMARY KEY(symbol,interval)
      );
      CREATE INDEX idx_koin_market_cache_lock_until ON koin_market_cache(lock_until);
      CREATE TABLE koin_market_usage_daily(day_utc TEXT PRIMARY KEY,credits INTEGER NOT NULL,updated_at TEXT NOT NULL);
      INSERT INTO koin_market_cache(symbol,interval,payload_json,fetched_at,updated_at)
        VALUES('BTC/USDT','1min','{}','2026-12-20T00:00:00.000Z','2026-12-20T00:00:00.000Z');
      INSERT INTO koin_market_usage_daily(day_utc,credits,updated_at)
        VALUES('2026-12-20',7,'2026-12-20T00:00:00.000Z');
    `);
    db.exec(migration);

    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_market_cache_legacy_4_symbol').get().n), 1);
    assert.equal(db.prepare('SELECT symbol FROM koin_market_cache_legacy_4_symbol').get().symbol, 'BTC/USDT');
    assert.equal(Number(db.prepare('SELECT COUNT(*) AS n FROM koin_market_cache').get().n), 0);
    assert.equal(Number(db.prepare('SELECT credits FROM koin_market_usage_daily').get().credits), 7);

    const insert = db.prepare(`INSERT INTO koin_market_cache(symbol,interval,payload_json,fetched_at,updated_at)
      VALUES(?, '1min', '{}', '2026-12-20T00:00:00.000Z', '2026-12-20T00:00:00.000Z')`);
    for (const symbol of symbols) assert.doesNotThrow(() => insert.run(symbol), symbol);
    for (const legacy of ['BTC/USDT','ETH/USDT','XAU/USD','EUR/USD','XAUUSD.vxc']) {
      assert.throws(() => insert.run(legacy), /CHECK constraint failed/);
    }
    const schema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='koin_market_cache'").get().sql;
    for (const symbol of symbols) assert.ok(schema.includes("'" + symbol + "'"));
    assert.doesNotMatch(schema, /BTC\/USDT|ETH\/USDT|XAU\/USD|EUR\/USD|[.]vxc/);
  } finally {
    db.close();
  }
});
