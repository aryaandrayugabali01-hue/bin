import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');

test('production deployment is never triggered by a main push or pull request', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /github\.event_name == 'workflow_dispatch'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'push'/);
  assert.doesNotMatch(deployJob, /github\.event_name == 'pull_request'/);
});

test('production release approvals default to NO and require explicit migration and deploy approval', () => {
  for (const name of ['release_authorized', 'approve_d1_migrations', 'approve_worker_deploy']) {
    const start = workflow.indexOf('      ' + name + ':');
    assert.notEqual(start, -1);
    const nextInput = workflow.slice(start + 8).match(/\\n      [a-z_]+:/);
    const end = nextInput ? start + 8 + nextInput.index : workflow.length;
    const block = workflow.slice(start, end);
    assert.match(block, /default: "NO"/);
    assert.match(block, /required: true/);
  }
  assert.match(workflow, /inputs\.release_authorized == 'YES'/);
  assert.match(workflow, /inputs\.approve_d1_migrations == 'YES'/);
  assert.match(workflow, /inputs\.approve_worker_deploy == 'YES'/);
});

test('production migrations require exact current Gate 0 GO plus backup and rollback evidence', () => {
  assert.match(workflow, /GATE0_DECISION: GO/);
  assert.match(workflow, /BACKUP_RESTORE_VERIFIED: PASS/);
  assert.match(workflow, /WORKER_ROLLBACK_VERIFIED: PASS/);
  assert.match(workflow, /git fetch --no-tags origin refs\/heads\/audit\/gate0-v11/);
  assert.match(workflow, /test "\$GATE0_AUDIT_COMMIT" = "\$audit_head"/);
});


test('main validation applies the full migration history only to isolated local D1 before tests', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  const validation = workflow.slice(0, deployStart);
  assert.match(validation, /run: npm run db:local/);
  assert.ok(validation.indexOf('npm run db:local') < validation.indexOf('npm run check && npm test'));
  assert.match(workflow, /run: npm run db:remote/);
  assert.match(workflow, /github\.event_name == 'workflow_dispatch'/);
});

test('production deployment uses the protected production environment and keeps the API token step-scoped', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /^\s+environment:\s+production\s*$/m);
  const jobEnv = deployJob.match(/^\s+env:\n([\s\S]*?)^\s+steps:/m)?.[1] || '';
  assert.doesNotMatch(jobEnv, /^\s+(?:CLOUDFLARE_API_TOKEN|CF_API_TOKEN|CLOUDFLARE_TOKEN):/m);
});

test('pull-request validation does not depend on production environment setup', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const validation = workflow.slice(0, deployStart);
  const deployJob = workflow.slice(deployStart);
  assert.doesNotMatch(validation, /environments\/production/);
  assert.doesNotMatch(workflow, /^  verify-production-environment:/m);
  assert.match(deployJob, /environment:\s+production/);
  assert.match(deployJob, /Verify production environment protection before any production access/);
  assert.match(deployJob, /prevent_self_review == true/);
});


test('production deployment rechecks environment protection inside the protected job before Cloudflare credentials or mutations', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  assert.match(deployJob, /^    environment:\s+production\s*$/m);
  assert.match(deployJob, /^    permissions:\n      actions:\s*read\n      contents:\s*read/m);
  const guardStart = deployJob.indexOf('name: Verify production environment protection before any production access');
  const firstCloudflareSecret = deployJob.indexOf('CLOUDFLARE_API_TOKEN:');
  const deployCommand = deployJob.indexOf('run: npm run deploy');
  const migrationCommand = deployJob.indexOf('run: npm run db:remote');
  assert.ok(guardStart >= 0, 'production environment guard must exist in deploy job');
  assert.ok(firstCloudflareSecret > guardStart, 'environment guard must run before Cloudflare credentials are exposed');
  assert.ok(deployCommand > guardStart, 'environment guard must run before Worker deployment');
  assert.ok(migrationCommand > guardStart, 'environment guard must run before production D1 migration');
  assert.match(deployJob.slice(guardStart, firstCloudflareSecret), /prevent_self_review == true/);
});

test('production release evidence markers are checked as exact newline-terminated lines', () => {
  const deployStart = workflow.indexOf('  deploy-production:');
  assert.notEqual(deployStart, -1);
  const deployJob = workflow.slice(deployStart);
  for (const name of ['decision', 'backup', 'rollback']) {
    const correct = `printf '%s\\n' "$${name}"`;
    const broken = `printf '%s\\\\n' "$${name}"`;
    assert.ok(deployJob.includes(correct), name + ' evidence must be emitted as a real newline-terminated line');
    assert.ok(!deployJob.includes(broken), name + ' evidence must not append a literal backslash-n');
  }
});
