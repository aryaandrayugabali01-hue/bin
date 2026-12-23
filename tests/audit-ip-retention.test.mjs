import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/0042_audit_request_context_retention.sql', import.meta.url), 'utf8');
const wrangler = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
const policyMigration = await readFile(new URL('../migrations/0023_koin_engine.sql', import.meta.url), 'utf8');

test('audit_logs remains a physical append-only table while request context is detached', () => {
  assert.match(migration, /CREATE TABLE audit_log_request_context[\\s\\S]*?REFERENCES audit_logs\\(id\\)/);
  assert.match(migration, /CREATE TRIGGER audit_logs_capture_request_context[\\s\\S]*?AFTER INSERT ON audit_logs/);
  assert.match(migration, /CREATE TRIGGER audit_logs_no_update[\\s\\S]*?BEFORE UPDATE ON audit_logs/);
  assert.match(migration, /CREATE TRIGGER audit_logs_no_delete[\\s\\S]*?BEFORE DELETE ON audit_logs/);
  assert.match(migration, /json_remove\\(metadata_json,'\\$\\.request'\\)/);
  assert.doesNotMatch(migration, /CREATE VIEW audit_logs|ALTER TABLE audit_logs RENAME TO/i);
  assert.doesNotMatch(migration, /DELETE\\s+FROM\\s+(?:audit_logs|koin_policy_audit)/i);
});

test('request context migration retains only the recent 90-day window', () => {
  assert.match(migration, /created_at\s*>=\s*strftime\('%Y-%m-%dT%H:%M:%fZ','now','-90 days'\)/);
  assert.match(migration, /audit_log_request_context_delete_expired_only/);
  assert.match(migration, /OLD\.recorded_at\s*>=\s*strftime\('%Y-%m-%dT%H:%M:%fZ','now','-90 days'\)/);
  assert.match(source, /AUDIT_REQUEST_CONTEXT_RETENTION_DAYS\s*=\s*90/);
  assert.match(source, /DELETE FROM audit_log_request_context[\s\S]*?recorded_at\s*<\s*\?/);
  assert.match(source, /AUDIT_REQUEST_CONTEXT_PURGED/);
});

test('hourly audit cleanup is separate from minute Koin settlement', () => {
  const config = JSON.parse(wrangler);
  assert.deepEqual(config.triggers.crons, ['* * * * *', '0 * * * *']);
  assert.match(source, /controller\?\.cron === '0 \* \* \* \*'/);
  const scheduled = source.slice(source.indexOf('async scheduled('), source.indexOf('async fetch(', source.indexOf('async scheduled(')));
  assert.match(scheduled, /purgeExpiredAuditRequestContext/);
  assert.match(scheduled, /settleDueRounds/);
});

test('only Owner audit response can reconstruct request context', () => {
  const adminStart = source.indexOf("if(path==='/api/admin/audit'&&method==='GET')");
  const ownerStart = source.indexOf("if (path === '/api/owner/audit' && method === 'GET')");
  assert.ok(adminStart >= 0 && ownerStart > adminStart);
  const adminRoute = source.slice(adminStart, ownerStart);
  const ownerRoute = source.slice(ownerStart, source.indexOf("return fail('Endpoint admin tidak ditemukan.'", ownerStart));
  assert.doesNotMatch(adminRoute, /audit_log_request_context|json_set\(/);
  assert.match(ownerRoute, /LEFT JOIN audit_log_request_context/);
  assert.match(ownerRoute, /json_set\(a\.metadata_json,'\$\.request',json\(rc\.request_context_json\)\)/);
  assert.match(ownerRoute, /OWNER_AUDIT_IP_CONTEXT_VIEWED/);
  assert.match(ownerRoute, /LIMIT 300/);
});

test('Koin policy audit remains append-only and untouched by IP retention', () => {
  assert.match(policyMigration, /CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_update/);
  assert.match(policyMigration, /CREATE TRIGGER IF NOT EXISTS koin_policy_audit_no_delete/);
  assert.doesNotMatch(source, /DELETE\s+FROM\s+koin_policy_audit/i);
  assert.doesNotMatch(migration, /koin_policy_audit/i);
});
