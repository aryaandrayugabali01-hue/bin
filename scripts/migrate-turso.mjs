import { createClient } from '@libsql/client';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = resolve(root, 'migrations');
const url = String(process.env.TURSO_DATABASE_URL || '').trim();
const authToken = String(process.env.TURSO_AUTH_TOKEN || '').trim();

if (!url || !authToken) {
  throw new Error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set in the migration environment.');
}

const client = createClient({ url, authToken });

try {
  // Match D1's enforced foreign-key behavior before any migration transaction starts.
  await client.execute('PRAGMA foreign_keys = ON');
  const foreignKeys = await client.execute('PRAGMA foreign_keys');
  const foreignKeyEnabled = Number(foreignKeys.rows?.[0]?.foreign_keys ?? Object.values(foreignKeys.rows?.[0] || {})[0]);
  if (foreignKeyEnabled !== 1) {
    throw new Error('Turso/libSQL foreign-key enforcement is unavailable or disabled.');
  }

  await client.execute(
    'CREATE TABLE IF NOT EXISTS d1_migrations (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'name TEXT UNIQUE, ' +
    'applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)'
  );

  const files = (await readdir(migrationsDir))
    .filter(name => /^\d+.*\.sql$/i.test(name))
    .sort((a, b) => a.localeCompare(b, 'en'));

  for (const name of files) {
    const applied = await client.execute({
      sql: 'SELECT name FROM d1_migrations WHERE name=? LIMIT 1',
      args: [name]
    });
    if (applied.rows.length) {
      process.stdout.write('SKIP ' + name + '\n');
      continue;
    }

    const sql = await readFile(resolve(migrationsDir, name), 'utf8');
    const transaction = await client.transaction('write');
    try {
      await transaction.executeMultiple(sql);
      await transaction.execute({
        sql: 'INSERT INTO d1_migrations(name) VALUES (?)',
        args: [name]
      });
      await transaction.commit();
      process.stdout.write('APPLIED ' + name + '\n');
    } catch (error) {
      try { await transaction.rollback(); } catch {}
      throw new Error('Migration ' + name + ' failed: ' + (error?.message || error), { cause: error });
    }
  }

  process.stdout.write('Turso schema ready. Migrations checked: ' + files.length + '.\n');
} finally {
  client.close();
}
