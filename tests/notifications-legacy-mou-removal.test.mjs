import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';

const worker = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const retirementMigration = await readFile(new URL('../migrations/0025_drop_legacy_mou_documents.sql', import.meta.url), 'utf8');

test('Notifications endpoint no longer references the retired MOU table', () => {
  const start = worker.indexOf("if (path === '/api/notifications' && method === 'GET')");
  const end = worker.indexOf("if (path === '/api/notifications' && method === 'POST')", start);
  assert.ok(start >= 0 && end > start, 'GET notifications route must remain present');
  const route = worker.slice(start, end);
  assert.doesNotMatch(route, /mou_documents/);
  assert.match(route, /0 AS requires_action/);
  assert.match(route, /COALESCE\(reference_type,'\'\)<>?'MOU'/);
  assert.match(retirementMigration, /DROP TABLE IF EXISTS mou_documents/);
});
