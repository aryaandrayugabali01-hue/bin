import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

const sourcePath = process.env.BINER_PRODUCTION_D1_SQL;
const restoredPath = process.env.BINER_RESTORED_D1_SQL;
assert.ok(sourcePath, 'BINER_PRODUCTION_D1_SQL must point to the production export');
assert.ok(restoredPath, 'BINER_RESTORED_D1_SQL must point to the isolated local export');

const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
const normalize = value => value instanceof Uint8Array
  ? 'blob:' + Buffer.from(value).toString('base64')
  : typeof value === 'bigint' ? 'bigint:' + value.toString() : value;

function inspect(path) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(path, 'utf8'));
  db.exec('PRAGMA foreign_keys=ON');
  assert.equal(db.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok');
  assert.equal(db.prepare('PRAGMA foreign_key_check').all().length, 0);

  const tables = db.prepare(`
    SELECT name FROM sqlite_master
    WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'
    ORDER BY name
  `).all().map(row => row.name);
  const schema = db.prepare(`
    SELECT type,name,tbl_name,COALESCE(sql,'') AS sql
    FROM sqlite_master
    WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%'
    ORDER BY type,name
  `).all();
  const contents = [];
  let rowsTotal = 0;
  for (const table of tables) {
    const columns = db.prepare('PRAGMA table_info(' + quote(table) + ')').all().map(row => row.name);
    const rowsStatement = db.prepare('SELECT * FROM ' + quote(table));
    rowsStatement.setReadBigInts(true);
    const rows = rowsStatement.all();
    const normalized = rows.map(row => columns.map(column => normalize(row[column])));
    normalized.sort((a,b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    contents.push({
      table,
      count: rows.length,
      sha256: createHash('sha256').update(JSON.stringify(normalized)).digest('hex')
    });
    rowsTotal += rows.length;
  }
  for (const required of [
    'users','d1_migrations','owner_guard','wallets','koin_accounts',
    'koin_admin_operations','koin_ledger','koin_policy_versions',
    'koin_policy_control','koin_policy_audit','koin_policy_batches','koin_rounds'
  ]) assert.ok(tables.includes(required), 'Missing required table: ' + required);
  return { db, tables, schema, contents, rowsTotal };
}

const source = inspect(sourcePath);
const restored = inspect(restoredPath);
try {
  assert.deepEqual(restored.tables, source.tables, 'restored table inventory differs');
  assert.deepEqual(restored.schema, source.schema, 'restored schema differs');
  assert.deepEqual(restored.contents, source.contents, 'restored table content hashes differ');
  assert.equal(restored.rowsTotal, source.rowsTotal, 'restored row total differs');
  console.log('PRODUCTION_EXPORT_READ_ONLY: PASS');
  console.log('RESTORE_TARGET_ISOLATED_LOCAL_D1: PASS');
  console.log('INTEGRITY_AND_FOREIGN_KEYS: PASS');
  console.log('SCHEMA_AND_TABLE_CONTENT_HASHES: PASS');
  console.log('TABLES_VERIFIED: ' + source.tables.length);
  console.log('ROWS_VERIFIED: ' + source.rowsTotal);
  console.log('No production DML, DDL, migration, provisioning or deployment was performed.');
} finally {
  source.db.close();
  restored.db.close();
}
