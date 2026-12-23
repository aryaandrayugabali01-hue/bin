import assert from 'node:assert/strict';
import test from 'node:test';
import { createTursoD1Adapter } from '../src/turso-d1-adapter.js';

function fakeClient() {
  const calls = [];
  return {
    calls,
    async execute(statement) {
      calls.push({ method: 'execute', statement });
      if (statement.sql.startsWith('SELECT')) {
        return {
          columns: ['id', 'email'],
          rows: [{ id: 7, email: 'member@example.test' }],
          rowsAffected: 0,
          lastInsertRowid: undefined
        };
      }
      return { columns: [], rows: [], rowsAffected: 1, lastInsertRowid: 42n };
    },
    async batch(statements, mode) {
      calls.push({ method: 'batch', statements, mode });
      return statements.map((statement, index) => ({
        columns: index === 0 ? ['id'] : [],
        rows: index === 0 ? [{ id: 99 }] : [],
        rowsAffected: index === 0 ? 1 : 2,
        lastInsertRowid: index === 0 ? 99n : undefined
      }));
    },
    async executeMultiple(sql) {
      calls.push({ method: 'executeMultiple', sql });
    }
  };
}

test('D1 prepare/bind/all maps libSQL rows and metadata', async () => {
  const client = fakeClient();
  const db = createTursoD1Adapter(client);
  const result = await db.prepare('SELECT id,email FROM users WHERE email=?')
    .bind('member@example.test').all();

  assert.deepEqual(client.calls[0], {
    method: 'execute',
    statement: {
      sql: 'SELECT id,email FROM users WHERE email=?',
      args: ['member@example.test']
    }
  });
  assert.deepEqual(result.results, [{ id: 7, email: 'member@example.test' }]);
  assert.equal(result.success, true);
  assert.equal(result.meta.changes, 0);
  assert.equal(result.meta.rows_read, 1);
});

test('D1 first returns one row or the requested scalar column', async () => {
  const db = createTursoD1Adapter(fakeClient());
  assert.deepEqual(
    await db.prepare('SELECT id,email FROM users').first(),
    { id: 7, email: 'member@example.test' }
  );
  assert.equal(
    await db.prepare('SELECT id,email FROM users').first('email'),
    'member@example.test'
  );
});

test('D1 run maps rowsAffected and bigint lastInsertRowid', async () => {
  const db = createTursoD1Adapter(fakeClient());
  const result = await db.prepare('INSERT INTO users(id,email) VALUES(?,?)')
    .bind('u-1', 'member@example.test').run();

  assert.deepEqual(result.results, []);
  assert.equal(result.meta.changes, 1);
  assert.equal(result.meta.last_row_id, 42);
  assert.equal(result.meta.changed_db, true);
});

test('D1 batch uses libSQL atomic write batch and preserves result order', async () => {
  const client = fakeClient();
  const db = createTursoD1Adapter(client);
  const results = await db.batch([
    db.prepare('INSERT INTO users(id,email) VALUES(?,?)').bind('u-1', 'a@example.test'),
    db.prepare('UPDATE users SET email=? WHERE id=?').bind('b@example.test', 'u-1')
  ]);

  assert.equal(client.calls[0].method, 'batch');
  assert.equal(client.calls[0].mode, 'write');
  assert.deepEqual(client.calls[0].statements, [
    { sql: 'INSERT INTO users(id,email) VALUES(?,?)', args: ['u-1', 'a@example.test'] },
    { sql: 'UPDATE users SET email=? WHERE id=?', args: ['b@example.test', 'u-1'] }
  ]);
  assert.equal(results.length, 2);
  assert.equal(results[0].meta.last_row_id, 99);
  assert.equal(results[1].meta.changes, 2);
});

test('D1 exec delegates migration SQL scripts to executeMultiple', async () => {
  const client = fakeClient();
  const db = createTursoD1Adapter(client);
  const sql = 'CREATE TABLE t(id TEXT); CREATE INDEX t_id ON t(id);';
  const result = await db.exec(sql);
  assert.deepEqual(client.calls[0], { method: 'executeMultiple', sql });
  assert.deepEqual(result, { count: 0, duration: 0, success: true });
});

test('D1 batch rejects statements created by another database client', async () => {
  const left = createTursoD1Adapter(fakeClient());
  const right = createTursoD1Adapter(fakeClient());
  await assert.rejects(() => left.batch([right.prepare('SELECT 1')]), /another database client/);
});
